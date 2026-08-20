import { createClient } from './queue';

const QUEUE_NAME = process.env.QUEUE_NAME || 'rate-limited-queue';
const CONCURRENCY = 3;

async function processMessage(message: any): Promise<void> {
  // Simulate work (e.g., API call, data processing)
  console.log(`Processing message: ${message.message_id}`, message.payload);
  await new Promise(resolve => setTimeout(resolve, 2000)); // pretend work
  console.log(`Done: ${message.message_id}`);
}

async function workerLoop() {
  const queue = createClient(QUEUE_NAME);
  let created = false;

  try {
    await queue.create();
    created = true;
    await queue.publish({ task: 'example-job', createdAt: new Date().toISOString() });

    const data = await queue.consume(CONCURRENCY, 60);
    const messages = data?.items || [];
    if (messages.length === 0) throw new Error('Published message was not available to consume');

    const semaphore = new Semaphore(CONCURRENCY);
    await Promise.all(messages.map(async (msg: any) => {
      const release = await semaphore.acquire();
      try {
        await processMessage(msg);
        await queue.ack(msg.message_id);
      } catch (err) {
        console.error(`Failed processing ${msg.message_id}:`, err);
        throw err;
      } finally {
        release();
      }
    }));
  } finally {
    if (created) await queue.delete();
  }
}

// Simple semaphore for concurrency control
class Semaphore {
  private current = 0;
  private queue: Array<() => void> = [];
  private readonly max: number;

  constructor(max: number) {
    this.max = max;
  }

  async acquire(): Promise<() => void> {
    if (this.current >= this.max) {
      await new Promise<void>(resolve => this.queue.push(resolve));
    }
    this.current++;
    let released = false;
    return () => {
      if (released) return;
      released = true;
      this.current--;
      this.queue.shift()?.();
    };
  }
}

workerLoop().catch(console.error);
