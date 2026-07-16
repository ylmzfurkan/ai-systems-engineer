---
title: "Git İleri: Rebase, Conflict, Workflow"
order: 7
summary: "Merge conflict çözümü, rebase, stash ve temiz geçmiş tutma."
resources:
  - title: "Pro Git — Branching"
    url: "https://git-scm.com/book/en/v2/Git-Branching-Basic-Branching-and-Merging"
  - title: "Learn Git Branching (interaktif)"
    url: "https://learngitbranching.js.org/"
---

# Git İleri: Rebase, Conflict, Workflow

Modül 00'da temel akışı kurdun. Bu ders, seni gerçek takım ortamında panik yapmayacak seviyeye çıkarıyor: conflict çözmek, rebase etmek ve batırdığın işi kurtarmak.

## Merge conflict: korkma, oku

Conflict, iki branch **aynı dosyanın aynı satırlarını** farklı değiştirdiğinde çıkar. Git karar veremez, sana sorar:

```bash
git checkout main
git merge feature/pricing
# CONFLICT (content): Merge conflict in pricing.py
```

Dosyayı açtığında:

```python
<<<<<<< HEAD
RATE = 0.000015          # main'deki hali
=======
RATE = 0.000020          # feature branch'teki hali
>>>>>>> feature/pricing
```

Çözüm süreci mekaniktir:

1. `git status` — hangi dosyalar conflict'te?
2. Dosyayı aç, işaretleri (`<<<<<<<`, `=======`, `>>>>>>>`) bul.
3. Doğru hali **sen yaz** (birini seç, ikisini birleştir veya bambaşka bir şey) ve işaretleri sil.
4. `git add pricing.py` → `git commit` (merge commit'i tamamlar).

Vazgeçmek istersen: `git merge --abort` seni merge öncesine döndürür. **Conflict veri kaybettirmez** — iki taraf da geçmişte güvende; sadece karar bekleniyor.

## Rebase: geçmişi yeniden dizmek

`main` ilerledi, senin branch geride kaldı. İki güncelleme yolu:

```bash
# Yol 1 — merge: main'i branch'ine al (geçmişte merge commit izi kalır)
git checkout feature/auth
git merge main

# Yol 2 — rebase: commit'lerini main'in UCUNA yeniden uygula (düz çizgi geçmiş)
git checkout feature/auth
git rebase main
```

Rebase'in zihinsel modeli: commit'lerin geçici olarak kaldırılır, branch `main`'in ucuna taşınır, commit'lerin **tek tek yeniden uygulanır**. Sonuç dallanmasız, okunaklı bir geçmiş — ama commit'ler artık **yeni commit'lerdir** (hash'ler değişti).

Bundan altın kural doğar: **push'lanmış ve başkalarının çektiği branch'i rebase etme.** Kendi lokal feature branch'ini main üstüne rebase etmek güvenli ve yaygındır; paylaşılan geçmişi yeniden yazmak ekibin repo'sunu çorbaya çevirir.

Rebase sırasında conflict çıkarsa aynı çözüm süreci geçerli; devam etmek için `git rebase --continue`, kaçış için `git rebase --abort`.

## Stash: işi cebe at

Yarım işin var, acil başka branch'e geçmen gerekiyor, commit atmak istemiyorsun:

```bash
git stash                # değişiklikleri cebe at, working directory temizlenir
git checkout main        # işini gör...
git checkout feature/x
git stash pop            # cebindekini geri çıkar
```

## Kurtarma araçları

```bash
git log --oneline --graph --all   # tüm geçmişi ağaç olarak gör
git restore pricing.py            # dosyadaki commit'lenmemiş değişikliği geri al
git reset --soft HEAD~1           # son commit'i geri aç (değişiklikler staged kalır)
git revert abc1234                # bir commit'in TERSİNİ yeni commit olarak uygula
git reflog                        # HEAD'in TÜM hareket geçmişi — son çare kurtarıcı
git cherry-pick abc1234           # başka branch'ten tek commit'i al
```

İkisini karıştırma:

- `reset` geçmişi **siler gibi** yapar → sadece push'lanmamış lokal commit'lerde kullan.
- `revert` geçmişi **korur**, hatayı yeni bir commit'le geri alır → push'lanmış commit'lerde her zaman bunu kullan.

`reflog` bilen kişi Git'te neredeyse hiçbir şeyi kaybedemez: yanlış reset attıysan bile `git reflog` ile eski HEAD'i bul, `git reset --hard <hash>` ile dön.

## Profesyonel günlük akış (bundan sonra standart)

```bash
git checkout main && git pull            # güncel başla
git checkout -b feature/report-command   # işe branch aç
# küçük, odaklı commit'ler at...
git rebase main                          # PR'dan önce güncelle (temiz geçmiş)
git push -u origin feature/report-command
# GitHub'da PR aç → kendi kodunu incele → merge → branch'i sil
```

## Alıştırmalar

1. Learn Git Branching'in "Main" bölümünü bitir (interaktif — rebase'i görselleştirmek için birebir).
2. **Bilinçli conflict:** İki branch'te aynı satırı farklı değiştir, merge et, conflict'i çöz. Sonra aynısını rebase ile yaşa. İki geçmişi `git log --graph` ile karşılaştır, journal'a yapıştır.
3. **Kurtarma tatbikatı:** Bir commit at, `git reset --hard HEAD~1` ile "kaybet", `reflog` ile geri getir. Bunu yapabildiğin gün Git korkun biter.
4. Task manager projende bugünden itibaren yukarıdaki günlük akışı uygula — Modül 02 projesinin git-flow maddesi bunu istiyor.
