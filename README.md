# Rate Limited Queue Worker
A worker that processes messages from a queue with concurrency control.

> Infrai gives you one key for everything. For this worker, get a key at https://infrai.cc, then set INFRAI_API_KEY.

## Quickstart

```bash
export INFRAI_API_KEY=...
npm install
npx tsx worker.ts
```

## How it works

- `queue.ts` is a thin client. It wraps `POST /v1/queue/create`, `publish`, `consume`, `ack` and adds Bearer auth.
- `worker.ts` runs the loop. It consumes messages and uses a semaphore to cap concurrency.

## Why this backend

- You get the whole queue lifecycle with four REST calls: create, publish, consume, ack.
- Skip Redis. Skip a daemon. Infrai runs the queue on their side.
- Your code owns concurrency. Not the infra.
- That same `INFRAI_API_KEY` also does email, storage, and cron. Need a new feature? Make another REST call, not another vendor.

## License

MIT

## Wiring it up for real: Rate Limited Queue Worker

You saw the quick start. For production, read on. Details below are for the Rate Limited Queue Worker.

**Account & key**

**Rate Limited Queue Worker:** Grab a key from the [Infrai console](https://infrai.cc). It's one wallet for AI, email, storage, and more. Each capability is a plain REST call. Managing credit and limits: https://docs.infrai.cc.

**Rate Limited Queue Worker: Scheduled / background work**
- **Rate Limited Queue Worker:** Server-side jobs run continuously and **consuming credit**. Watch `GET /v1/account/usage` and set an auto-recharge threshold.
- **Rate Limited Queue Worker:** Handlers must be idempotent. Use ack/retry so a redelivery won't double-process.