---
title: "WebSockets ve Streaming"
order: 6
summary: "Gerçek zamanlı çift yönlü iletişim — AI chat arayüzlerinin altyapısı."
resources:
  - title: "FastAPI — WebSockets"
    url: "https://fastapi.tiangolo.com/advanced/websockets/"
  - title: "MDN — Server-Sent Events"
    url: "https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events"
---

# WebSockets ve Streaming

HTTP'nin modeli: istemci sorar, sunucu cevaplar, bağlantı biter. Peki sunucu **kendiliğinden** bir şey söylemek isterse? "Doküman işlendi", "yeni mesaj geldi", LLM'in token token akan cevabı... Bu derste iki aracı öğreniyorsun: **SSE** (tek yönlü akış) ve **WebSocket** (çift yönlü kanal) — ve hangisinin ne zaman doğru olduğunu.

## Server-Sent Events: tek yönlü akış

ChatGPT/Claude arayüzündeki "cevabın kelime kelime yazılması" çoğunlukla SSE'dir. Sunucu, tek HTTP cevabını kapatmayıp parça parça gönderir:

```python
from fastapi.responses import StreamingResponse
import asyncio, json

async def token_stream(prompt: str):
    # LLM SDK'sının stream'ini temsil ediyor (gerçeğini Modül 06'da bağlayacaksın)
    for word in ["Merhaba", " dünya", ",", " bu", " bir", " stream."]:
        await asyncio.sleep(0.2)
        yield f"data: {json.dumps({'token': word})}\n\n"     # SSE formatı
    yield "data: [DONE]\n\n"

@router.post("/chat/stream")
async def chat_stream(body: ChatRequest):
    return StreamingResponse(token_stream(body.prompt), media_type="text/event-stream")
```

- `yield` eden async generator (Modül 01'in async bilgisi) her parçayı anında gönderir.
- Format sözleşmesi: her mesaj `data: ...\n\n`. Tarayıcıdaki `EventSource` API'si bunu doğal okur.
- Neden önemli: LLM cevabının tamamı 15 saniye sürebilir ama ilk token 0.5 saniyede gelir. Stream, **algılanan hızı** dramatik iyileştirir — Modül 11'de "time-to-first-token" metriği olarak ölçeceksin.

## WebSocket: çift yönlü kanal

SSE tek yön (sunucu → istemci). İki yön de gerekiyorsa — chat'te kullanıcı mesaj gönderirken sunucu da her an bildirim itebilsin — **WebSocket**: tek el sıkışmayla açılan, iki tarafın da istediği an mesaj atabildiği kalıcı bağlantı.

```python
from fastapi import WebSocket, WebSocketDisconnect

@app.websocket("/ws/chat")
async def chat_ws(ws: WebSocket):
    await ws.accept()
    try:
        while True:
            msg = await ws.receive_json()              # istemciden bekle
            async for token in llm_stream(msg["text"]):
                await ws.send_json({"token": token})   # parça parça gönder
            await ws.send_json({"done": True})
    except WebSocketDisconnect:
        pass                                            # istemci ayrıldı — temizlik yap
```

Test etmek için küçük bir istemci (`uv add websockets`):

```python
import asyncio, json, websockets

async def main():
    async with websockets.connect("ws://localhost:8000/ws/chat") as ws:
        await ws.send(json.dumps({"text": "merhaba"}))
        while True:
            data = json.loads(await ws.recv())
            if data.get("done"): break
            print(data["token"], end="", flush=True)

asyncio.run(main())
```

## WebSocket'te auth

`Authorization` header'ı WebSocket el sıkışmasında her istemciden güvenilir gönderilemez; yaygın çözüm token'ı query'de taşımak ve **accept etmeden önce** doğrulamak:

```python
@app.websocket("/ws/chat")
async def chat_ws(ws: WebSocket, token: str):          # /ws/chat?token=...
    user = verify_ws_token(token)
    if user is None:
        await ws.close(code=4401)                      # kabul etme
        return
    await ws.accept()
    ...
```

## Doğru aracı seçmek

| İhtiyaç | Araç | Neden |
|---------|------|-------|
| LLM cevabını akıtmak | **SSE** | tek yön yeter; HTTP altyapısıyla (proxy, load balancer) sorunsuz |
| İş bitti bildirimi | **Polling** (status endpoint) | birkaç saniyelik gecikme kabulse en basiti kazanır |
| Chat + eşzamanlı bildirimler | **WebSocket** | gerçek çift yön |
| Çok kullanıcılı canlı işbirliği | **WebSocket** | düşük gecikme, iki yön |

Mühendislik olgunluğu sıralaması: önce polling yeterli mi diye sor, sonra SSE, en son WebSocket. WebSocket güçlüdür ama bedeli vardır: bağlantı durumu yönetimi, yeniden bağlanma mantığı ve yatay ölçeklemede yapışkanlık problemi (bir kullanıcının bağlantısı tek sunucuda yaşar — Modül 13'te bu problemi tasarım seviyesinde ele alacağız).

## Alıştırmalar

1. SSE endpoint'ini kur ve `curl -N localhost:8000/...` ile akışı terminalde izle (`-N` buffer'ı kapatır).
2. WebSocket echo-chat'i kur, Python istemcisiyle konuş; sunucuyu kapatıp istemcinin davranışını gözle.
3. WebSocket'e token auth ekle: geçersiz token'ın 4401 ile reddedildiğini, geçerliyle sohbetin çalıştığını doğrula.
4. Doc-api entegrasyonu: önceki dersin arq worker'ı iş bitirince Redis pub/sub'a mesaj bassın; `/ws/notifications` endpoint'i bunu dinleyip kullanıcıya "dokümanın hazır" itsin. (Zorlayıcı — parça parça kur: önce pub/sub'ı redis-cli ile dene.)
