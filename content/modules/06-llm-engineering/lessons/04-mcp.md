---
title: "Model Context Protocol (MCP)"
order: 4
summary: "Araç ve veri kaynaklarını standart protokolle modele bağlamak."
resources:
  - title: "MCP Documentation"
    url: "https://modelcontextprotocol.io/"
  - title: "MCP Python SDK"
    url: "https://github.com/modelcontextprotocol/python-sdk"
---

# Model Context Protocol (MCP)

Geçen ders araçlarını tek uygulamaya bağladın. Peki aynı araçları Claude Code'da, Claude.ai'da, şirketteki başka bir agent'ta da kullanmak istersen? Her istemci için entegrasyonu yeniden mi yazacaksın? **MCP** bu soruna endüstrinin verdiği cevap: araçlar için standart bir protokol — "AI'ın USB-C'si".

## Problem: N × M entegrasyon patlaması

```
MCP'siz:  3 uygulama × 4 araç kaynağı = 12 özel entegrasyon
MCP'li:   4 MCP server + 3 MCP istemcisi = 7 parça, hepsi tek dili konuşur
```

Her araç kaynağını (DB, GitHub, dosya sistemi, şirket API'si) **bir kez** MCP server olarak yazarsın; MCP konuşan **her** istemci (Claude Code, Claude.ai, kendi uygulaman) onu anında kullanır. Quiz'de gördüğün bu tabloyu şimdi kod olarak yaşayacaksın.

## Mimari ve üç yapı taşı

```
MCP İstemcisi (host uygulama: Claude Code, kendi agent'ın...)
      ⇅  JSON-RPC (stdio veya HTTP üzerinden)
MCP Server (senin yazdığın: araçları/verileri sunar)
      ⇅
Gerçek kaynak (PostgreSQL, dosyalar, API'ler)
```

Bir MCP server üç şey sunabilir:

| Yapı | Ne | Analoji |
|------|----|---------|
| **Tool** | modelin çağırabileceği fonksiyon | geçen dersin araçları — POST endpoint |
| **Resource** | modelin okuyabileceği veri (dosya, kayıt) | GET endpoint |
| **Prompt** | hazır prompt şablonu | kayıtlı sorgu/komut |

Pratikte işin %90'ı tool'lardır — resource ve prompt'u bil, ihtiyaçta kullan.

## İlk MCP server'ın

```bash
uv add "mcp[cli]"
```

```python
# task_server.py
from mcp.server.fastmcp import FastMCP

mcp = FastMCP("task-manager")

@mcp.tool()
def list_pending_tasks(user_email: str) -> str:
    """Kullanıcının bekleyen görevlerini listeler.
    Görevler, yapılacaklar veya iş yükü sorulduğunda çağır."""
    tasks = storage.pending(user_email)               # Modül 02'deki PostgresStorage!
    return json.dumps(tasks, ensure_ascii=False, default=str)

@mcp.tool()
def add_task(user_email: str, title: str) -> str:
    """Kullanıcıya yeni görev ekler."""
    task_id = storage.add(user_email, title)
    return f"Görev eklendi (id={task_id})"

if __name__ == "__main__":
    mcp.run()                                          # varsayılan: stdio transport
```

Tanıdık geldi mi? **FastAPI'nin decorator deseni** (Modül 03) — `@app.get` yerine `@mcp.tool()`. Tip işaretlerin ve docstring'in otomatik olarak şemaya + description'a dönüşür: Modül 01'deki typing yatırımı bir kez daha kâr payı dağıtıyor. Geçen dersin dersi burada da geçerli — docstring, modelin "çağırmalı mıyım" kararıdır.

## Test ve bağlama

```bash
uv run mcp dev task_server.py     # MCP Inspector: araçlarını tarayıcıda elle test et
```

Claude Code'a bağlamak (gerçek istemciyle test):

```bash
claude mcp add task-manager -- uv run python task_server.py
```

Artık Claude Code oturumunda "bekleyen görevlerim neler?" dediğinde senin server'ının çağrıldığını göreceksin. Kendi yazdığın aracın, hiç kod değişikliği olmadan başka bir uygulamada çalışması — MCP'nin bütün vaadi bu an.

## Transport ve güvenlik notları

- **stdio** — istemci server'ı alt süreç olarak başlatır; lokal kullanım için basit ve yaygın.
- **HTTP (streamable)** — server ağda yaşar; uzak/paylaşımlı senaryolar. Bu durumda auth gerekir (OAuth) — Modül 03'teki bilgin devreye girer.
- Güvenlik çerçeven geçen dersle aynı ama çarpanı büyük: MCP server'ını bağlayan **her istemci** o yetkileri alır. Az yetkili DB kullanıcısı, parametreli sorgular (Modül 02!), yıkıcı işlemleri dışarıda bırakmak — hepsi katmerli önemli. Üçüncü parti MCP server'ı bağlamak, bilgisayarına o yazarın kodunu kurmaktır: kaynağına bak.

## Ne zaman MCP, ne zaman düz tool calling?

| Durum | Seçim |
|-------|-------|
| Araç tek uygulamaya özel, başka yerde kullanılmayacak | düz tool calling (geçen ders) — katman ekleme |
| Araç birden çok istemcide kullanılacak / ekiple paylaşılacak | MCP server |
| Hazır entegrasyon lazım (GitHub, Slack, DB...) | mevcut MCP server'ları ara — muhtemelen yazılmış |

Mühendislik olgunluğu yine aynı desen: standardın değerini bil, gereksiz yerde katman kurma.

## Alıştırmalar

1. `task-manager` MCP server'ını kur, Inspector'la elle test et, sonra Claude Code'a bağlayıp doğal dille görev ekle/listele.
2. Server'a bir **resource** ekle (`@mcp.resource("stats://summary")` — haftalık istatistik özeti dönsün) ve Inspector'da görüntüle.
3. Hazır ekosistemi keşfet: modelcontextprotocol.io'daki örnek server listesinden birini (örn. filesystem) Claude Code'a bağla; kendi server'ınla yan yana çalıştıklarını gör.
4. Journal'a mimari karşılaştırma yaz: dünkü tool calling döngüsünde araçlar nerede yaşıyordu, MCP'de nerede yaşıyor? Hangi problemi hangi katman çözdü? (Modül projesindeki research assistant'ı MCP server olarak da sunacaksın — bu cevap onun tasarımı.)
