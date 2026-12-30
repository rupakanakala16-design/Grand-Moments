import { subscribeRealtime } from "@/lib/server/realtime";

export async function GET(request: Request) {
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    start(controller) {
      const send = (data: string) => {
        try {
          controller.enqueue(encoder.encode(data));
        } catch {
          // stream closed
        }
      };

      // Initial connected heartbeat
      send(`data: ${JSON.stringify({ type: "connected", timestamp: new Date().toISOString() })}\n\n`);

      const unsubscribe = subscribeRealtime((payload) => {
        send(`data: ${JSON.stringify(payload)}\n\n`);
      });

      const keepAlive = setInterval(() => {
        send(`: heartbeat\n\n`);
      }, 20000);

      request.signal.addEventListener("abort", () => {
        clearInterval(keepAlive);
        unsubscribe();
        try {
          controller.close();
        } catch {
          // already closed
        }
      });
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
