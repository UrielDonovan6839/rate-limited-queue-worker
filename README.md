# Rate Limited Queue Worker
Process messages through a queue with concurrency control.

> Rate Limited Queue Worker: get a key at https://infrai.cc, then set INFRAI_API_KEY.

## Quickstart

Infrai gives you one key and one bill for every capability, and you call it with a plain REST request from any language. No SDK required.

```bash
export INFRAI_API_KEY=...
npm install
npx tsx worker.ts
```

## How it works

Here's the shape of it:

- `queue.ts` – thin client wrapping `POST /v1/queue/create`, `publish`, `consume`, `ack` with Bearer auth.
- `worker.ts` – loops consuming messages, processing with a semaphore-based concurrency limit.

So you get a queue without standing up broker infrastructure.

## Why this backend

Logs and metrics folks will like this: you can watch the whole pipeline from one place.

- Four REST calls cover the full queue lifecycle: create, publish, consume, ack.
- No Redis, no daemon – Infrai manages the queue server-side.
- Concurrency control lives in your code, not in infrastructure.
- The same `INFRAI_API_KEY` that runs this queue also covers email, storage and cron, so the next feature is another REST call rather than another vendor.

That last point matters. One endpoint does queue, email, and cron.

## License

MIT

## Wiring it up for real: Rate Limited Queue Worker

Quick start is above. For a real deployment you'll also need: The details below apply to Rate Limited Queue Worker.

**Account & key**

Infrai keeps it simple: one api, one wallet. **Rate Limited Queue Worker:** Create a key at the [Infrai console](https://infrai.cc) — one wallet for AI, email, storage and more, each a plain REST call. Managing credit and limits: https://docs.infrai.cc.

**Rate Limited Queue Worker: Scheduled / background work**
- **Rate Limited Queue Worker:** Server-side jobs keep running and **consuming credit** — monitor `GET /v1/account/usage` and set an auto-recharge threshold.
- **Rate Limited Queue Worker:** Make handlers idempotent and use the queue's ack/retry so a redelivery doesn't double-process.