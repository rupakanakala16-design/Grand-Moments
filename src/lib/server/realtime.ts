import { EventEmitter } from "events";
import type { RealtimeEventPayload } from "@/lib/types";

declare global {
  var __gmRealtimeBus: EventEmitter | undefined;
}

const bus: EventEmitter =
  globalThis.__gmRealtimeBus ??
  (() => {
    const em = new EventEmitter();
    em.setMaxListeners(200);
    return em;
  })();

globalThis.__gmRealtimeBus = bus;

export const REALTIME_EVENT_NAME = "gm_event";

export function publishRealtimeEvent(
  event: Omit<RealtimeEventPayload, "timestamp">
): void {
  const payload: RealtimeEventPayload = {
    ...event,
    timestamp: new Date().toISOString(),
  };
  bus.emit(REALTIME_EVENT_NAME, payload);
}

export function subscribeRealtime(
  handler: (payload: RealtimeEventPayload) => void
): () => void {
  bus.on(REALTIME_EVENT_NAME, handler);
  return () => {
    bus.off(REALTIME_EVENT_NAME, handler);
  };
}
