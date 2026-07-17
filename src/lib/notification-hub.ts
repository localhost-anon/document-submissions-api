import type { Response } from "express";

class NotificationHub {
  private clients = new Set<Response>();

  subscribe(res: Response): () => void {
    this.clients.add(res);
    return () => {
      this.clients.delete(res);
    };
  }

  broadcast(event: string, data: unknown): void {
    const payload = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
    for (const client of this.clients) {
      client.write(payload);
    }
  }

  closeAll(): void {
    for (const client of this.clients) {
      client.end();
    }
    this.clients.clear();
  }

  get size(): number {
    return this.clients.size;
  }
}

export const notificationHub = new NotificationHub();
