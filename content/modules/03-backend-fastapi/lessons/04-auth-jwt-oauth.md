---
title: "Authentication: JWT ve OAuth"
order: 4
summary: "Şifre hash'leme, JWT token akışı ve OAuth 2.0 kavramları."
resources:
  - title: "FastAPI — Security"
    url: "https://fastapi.tiangolo.com/tutorial/security/"
  - title: "jwt.io — JWT Introduction"
    url: "https://jwt.io/introduction"
---

# Authentication: JWT ve OAuth

"Bu isteği atan kim?" — her production API'nin cevaplamak zorunda olduğu soru. Bu derste tam bir auth sistemi kuruyorsun: kayıt, login, token, korumalı endpoint. Kavramları anlamadan kopyalanan auth kodu, en tehlikeli kod türüdür — burada her adımın *neden*ini öğreneceksin.

## Katman 1: Şifreler — bcrypt ile hash

Kural: şifrenin kendisi **hiçbir yerde** durmaz. Saklanan şey, geri döndürülemez bir parmak izidir:

```bash
uv add "passlib[bcrypt]" pyjwt
```

```python
from passlib.context import CryptContext

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

hashed = pwd_context.hash("gizli-sifre")
# "$2b$12$KIX..." — her çağrıda FARKLI çıkar (rastgele salt içerir)

pwd_context.verify("gizli-sifre", hashed)    # True
pwd_context.verify("yanlis", hashed)         # False
```

Neden bcrypt de SHA-256 değil? bcrypt **kasıtlı yavaştır** (~100ms). Sana giriş başına 100ms hiçbir şey; DB'yi çalan saldırgana milyarlarca deneme gerektiren brute-force'ta ise yıllar demek. **Salt** (her hash'e karışan rastgele değer) sayesinde aynı şifreyi kullanan iki kullanıcının hash'i bile farklıdır — hazır tablo (rainbow table) saldırılarını öldürür.

## Katman 2: JWT — imzalı kimlik kartı

Login başarılı; peki sonraki isteklerde kullanıcı kim olduğunu nasıl kanıtlar? Her istekte şifre göndermek olmaz. Çözüm: sunucu, login'de imzalı bir **token** verir.

JWT üç parçadır (`header.payload.signature`):

```python
import jwt
from datetime import datetime, timedelta, timezone

SECRET_KEY = os.environ["JWT_SECRET"]        # asla koda gömme! (Modül 00 kuralı)

def create_access_token(user_id: int) -> str:
    payload = {
        "sub": str(user_id),                                          # kimin token'ı
        "exp": datetime.now(timezone.utc) + timedelta(minutes=30),    # son kullanma
    }
    return jwt.encode(payload, SECRET_KEY, algorithm="HS256")

def decode_token(token: str) -> dict:
    return jwt.decode(token, SECRET_KEY, algorithms=["HS256"])
    # imza tutmuyorsa veya süresi geçmişse exception fırlatır
```

Kritik kavrayış ikilisi:

1. **Payload şifreli DEĞİLDİR** — sadece base64. Token'ı ele geçiren herkes içini okur. İçine asla hassas veri koyma; sadece kimlik (`sub`) ve süre.
2. **İmza değiştirilemezlik garantisidir** — payload'ın tek bitini değiştirsen imza tutmaz. Secret'ı bilmeyen kimse geçerli token üretemez. Bu yüzden sunucu, DB'ye bakmadan token'a güvenebilir (stateless).

Stateless'ın bedeli: verilmiş token'ı geri alamazsın — süresi dolana kadar geçerli. Bu yüzden access token **kısa ömürlü** tutulur (15-30 dk) ve yenilemek için ayrıca uzun ömürlü **refresh token** kullanılır.

## Katman 3: FastAPI'ye bağlamak

```python
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")

@app.post("/auth/register", status_code=201)
def register(body: UserCreate, db = Depends(get_db)):
    if repo.find_by_email(db, body.email):
        raise HTTPException(409, "Email already registered")
    repo.create_user(db, body.email, pwd_context.hash(body.password))
    return {"message": "created"}

@app.post("/auth/login")
def login(form: OAuth2PasswordRequestForm = Depends(), db = Depends(get_db)):
    user = repo.find_by_email(db, form.username)
    if not user or not pwd_context.verify(form.password, user.password_hash):
        raise HTTPException(401, "Incorrect email or password")   # hangisi yanlış, SÖYLEME
    return {"access_token": create_access_token(user.id), "token_type": "bearer"}

def get_current_user(token: str = Depends(oauth2_scheme), db = Depends(get_db)) -> User:
    try:
        payload = decode_token(token)
    except jwt.PyJWTError:
        raise HTTPException(401, "Invalid or expired token")
    user = repo.find_by_id(db, int(payload["sub"]))
    if user is None:
        raise HTTPException(401, "User not found")
    return user
```

İncelikler:

- Login hatasında "email yanlış" / "şifre yanlış" **ayrımı yapılmaz** — saldırgana hangi email'lerin kayıtlı olduğunu söylemiş olursun (user enumeration).
- `get_current_user` bir dependency (önceki ders!) — korumalı her endpoint sadece `user: User = Depends(get_current_user)` yazar.
- İstemci token'ı her istekte header'la taşır: `Authorization: Bearer <token>`.

## Authentication ≠ Authorization

Kimlik doğrulandı; peki bu kullanıcı **bu** dokümana dokunabilir mi?

```python
@router.delete("/documents/{doc_id}", status_code=204)
def delete_document(doc_id: int, user: User = Depends(get_current_user), svc = Depends(get_doc_service)):
    doc = svc.get(doc_id)
    if doc is None:
        raise HTTPException(404, "Document not found")
    if doc.owner_id != user.id:
        raise HTTPException(403, "Not your document")     # 401 değil, 403!
    svc.delete(doc_id)
```

Bu kontrolü unutmak, OWASP'ın bir numaralı web zafiyetidir (Broken Access Control): "giriş yapmış herhangi biri, URL'deki id'yi değiştirerek herkesin verisine erişir." Modül projesindeki authz maddesi tam bunu test ettiriyor.

## OAuth 2.0 — kavramsal harita

"Google ile giriş yap" akışı: kullanıcı şifresini **sana değil Google'a** verir; Google sana "bu kişi gerçekten X, şu bilgilerine erişebilirsin" diyen bir token verir. Roller: resource owner (kullanıcı), client (senin uygulaman), authorization server (Google). Şimdilik bu kavramsal seviye yeterli — Modül 06'da MCP server'ların auth'unda ve kurumsal entegrasyonlarda tekrar karşılaşacaksın.

## Alıştırmalar

1. Doc-api'ye register + login + `get_current_user` akışını kur; `/docs` sayfasının "Authorize" butonuyla token alıp korumalı endpoint'i çağır.
2. Ownership kontrolünü tüm doküman endpoint'lerine ekle. İki kullanıcı yarat, birinin token'ıyla diğerinin dokümanını silmeyi dene → 403 doğrula. **Bu testi pytest'e yaz.**
3. Token'ı jwt.io sitesine yapıştır, payload'ını gözünle oku — "şifreli değil" dersini içselleştir. Sonra payload'daki sub'ı elle değiştirip API'ye gönder → 401 doğrula.
4. `exp`'i 5 saniyeye ayarla, token al, 6 saniye bekle, istek at — süresi dolmuş token davranışını gör ve testini yaz.
