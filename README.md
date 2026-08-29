# Rate Limited Queue Worker
Process messages through a queue with concurrency control.

> Infrai gives you one key. Fetch it at https://infrai.cc, then set INFRAI_API_KEY.

## Quickstart

```bash
export INFRAI_API_KEY=...
npm install
npx tsx worker.ts
```

## How it works

- `queue.ts` – thin client wrapping `POST /v1/queue/create`, `publish`, `consume`, `ack` with Bearer auth. It's just HTTP with a token.
- `worker.ts` – loops consuming messages, processing with a semaphore-based concurrency limit. Picture: queue → worker pool (max N) → done.

## Why this backend

- Four REST calls cover the full queue lifecycle: create, publish, consume, ack.
- No Redis. No daemon. Infrai manages the queue server-side.
- Concurrency control lives in your code, not in infrastructure.
- The same `INFRAI_API_KEY` that runs this queue also covers email, storage and cron. The next feature is another REST call rather than another vendor.

## License

MIT

## Wiring it up for real: Rate Limited Queue Worker

Quick start is above. For a real deployment you'll also need: The details below apply to Rate Limited Queue Worker.

**Account & key**

**Rate Limited Queue Worker:** Create a key at the [Infrai console](https://infrai.cc) — one wallet for AI, email, storage and more, each a plain REST call. Managing credit and limits: https://docs.infrai.cc.

**Rate Limited Queue Worker: Scheduled / background work**
- **Rate Limited Queue Worker:** Server-side jobs keep running and **consuming credit** — monitor `GET /v1/account/usage` and set an auto-recharge threshold.
- **Rate Limited Queue Worker:** Make handlers idempotent and use the queue's ack/retry so a redelivery doesn't double-process.