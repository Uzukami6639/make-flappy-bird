import { DurableObject } from "cloudflare:workers";
import { Hono } from "hono";

export class App extends DurableObject {
  private app = new Hono()
    .get("/api/health", (c) => c.json({ status: "ok" }))
    .get("/api/high-score", (c) => {
      const score = this.ctx.storage.kv.get<number>("high_score") ?? 0;
      return c.json({ score });
    })
    .post("/api/high-score", async (c) => {
      const { score } = await c.req.json<{ score: number }>();
      const current = this.ctx.storage.kv.get<number>("high_score") ?? 0;
      if (score > current) {
        this.ctx.storage.kv.put("high_score", score);
        return c.json({ updated: true, score });
      }
      return c.json({ updated: false, score: current });
    });

  async fetch(request: Request) {
    return this.app.fetch(request);
  }
}
