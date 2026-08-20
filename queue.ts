import https from 'https';

const BASE = 'https://api.infrai.cc/v1';
const API_KEY = process.env.INFRAI_API_KEY;

if (!API_KEY) throw new Error('Set INFRAI_API_KEY env var');

function post(path: string, body: any): Promise<any> {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(body);
    const req = https.request(`${BASE}${path}`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${API_KEY}`,
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(data),
      },
    }, (res) => {
      let chunks = '';
      res.on('data', (chunk: string) => chunks += chunk);
      res.on('end', () => {
        const parsed = JSON.parse(chunks);
        if (!parsed.ok) throw new Error(parsed.error?.hint || 'API error');
        resolve(parsed.data);
      });
    });
    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

function del(path: string): Promise<any> {
  return new Promise((resolve, reject) => {
    const req = https.request(`${BASE}${path}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${API_KEY}`,
      },
    }, (res) => {
      let chunks = '';
      res.on('data', (chunk: string) => chunks += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(chunks);
          if (!parsed.ok) {
            reject(new Error(parsed.error?.hint || 'API error'));
            return;
          }
          resolve(parsed.data);
        } catch (err) {
          reject(err);
        }
      });
    });
    req.on('error', reject);
    req.end();
  });
}

export function createClient(queueName: string) {
  return {
    create: () => post('/queue/create', { name: queueName }),
    publish: (payload: any) => post('/queue/publish', { queue: queueName, payload }),
    consume: (maxMessages: number = 1, visibilityTimeout: number = 30) =>
      post('/queue/consume', { queue: queueName, max_messages: maxMessages, visibility_timeout: visibilityTimeout }),
    ack: (messageId: string) => post('/queue/ack', { queue: queueName, message_id: messageId }),
    delete: () => del(`/queue/delete/${encodeURIComponent(queueName)}`),
  };
}
