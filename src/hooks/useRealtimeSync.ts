"use client";

import { useEffect, useRef } from "react";
import type { RealtimeEventPayload } from "@/lib/types";

/**
 * Subscribes to live Server-Sent Events (/api/realtime) for instant
 * synchronization across Customer Calendar and Owner Portal tabs.
 */
export function useRealtimeSync(
  onEvent: (event: RealtimeEventPayload) => void,
  filterTypes?: RealtimeEventPayload["type"][]
) {
  const handlerRef = useRef(onEvent);

  useEffect(() => {
    handlerRef.current = onEvent;
  }, [onEvent]);

  const filterKey = filterTypes ? filterTypes.join(",") : "*";

  useEffect(() => {
    if (typeof window === "undefined" || typeof EventSource === "undefined") {
      return;
    }

    let source: EventSource | null = null;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
    let disposed = false;

    const connect = () => {
      if (disposed) return;
      source = new EventSource("/api/realtime");

      source.onmessage = (msg) => {
        try {
          const payload = JSON.parse(msg.data) as RealtimeEventPayload;
          if (
            filterKey === "*" ||
            filterKey.split(",").includes(payload.type)
          ) {
            handlerRef.current(payload);
          }
        } catch {
          // ignore heartbeat/non-JSON messages
        }
      };

      source.onerror = () => {
        source?.close();
        if (!disposed) {
          reconnectTimer = setTimeout(connect, 3000);
        }
      };
    };

    connect();

    return () => {
      disposed = true;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      source?.close();
    };
  }, [filterKey]);
}
