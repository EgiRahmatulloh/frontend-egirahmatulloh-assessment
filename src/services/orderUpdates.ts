import { io, type Socket } from 'socket.io-client';
import type { Order } from '../types';
import { API_BASE_URL } from './apiClient';

export type OrderEventType =
  | 'ORDER_CREATED'
  | 'ORDER_UPDATED'
  | 'ORDER_STATUS_UPDATED'
  | 'ORDER_PAYMENT_UPDATED'
  | 'ORDER_DELETED';

export interface OrderRealtimeEvent {
  type: OrderEventType;
  order: (Partial<Order> & { id: string; buyerId?: string });
}

type OrderListener = (event: OrderRealtimeEvent) => void;
type FallbackHandler = () => void | Promise<void>;

const ORDER_SOCKET_ENDPOINT = API_BASE_URL.replace('/api', '') + '/orders';
const FALLBACK_INTERVAL_MS = 15000;

const listeners = new Set<OrderListener>();
const fallbackHandlers = new Set<FallbackHandler>();

let socket: Socket | null = null;
let fallbackTimer: ReturnType<typeof setInterval> | null = null;
let isConnecting = false;

const invokeFallbackHandler = (handler: FallbackHandler) => {
  try {
    const result = handler();
    if (result instanceof Promise) {
      result.catch(error => console.error('Fallback order fetch failed:', error));
    }
  } catch (error) {
    console.error('Fallback order fetch failed:', error);
  }
};

const startFallbackPolling = () => {
  if (fallbackTimer || fallbackHandlers.size === 0) {
    return;
  }

  fallbackHandlers.forEach(handler => invokeFallbackHandler(handler));

  fallbackTimer = setInterval(() => {
    fallbackHandlers.forEach(handler => invokeFallbackHandler(handler));
  }, FALLBACK_INTERVAL_MS);
};

const stopFallbackPolling = () => {
  if (!fallbackTimer) {
    return;
  }

  clearInterval(fallbackTimer);
  fallbackTimer = null;
};

const teardownSocket = () => {
  if (!socket) {
    return;
  }

  socket.removeAllListeners();
  socket.disconnect();
  socket = null;
  isConnecting = false;
};

const ensureSocket = () => {
  const token = localStorage.getItem('token');

  if (!token) {
    startFallbackPolling();
    return;
  }

  if (socket || isConnecting) {
    if (socket && socket.disconnected) {
      socket.connect();
    }
    return;
  }

  isConnecting = true;

  socket = io(API_BASE_URL.replace('/api', ''), {
    path: '/orders',
    transports: ['websocket', 'polling'],
    auth: { token },
  });

  socket.on('connect', () => {
    isConnecting = false;
    stopFallbackPolling();
  });

  socket.on('disconnect', () => {
    isConnecting = false;
    startFallbackPolling();
  });

  socket.on('connect_error', () => {
    isConnecting = false;
    startFallbackPolling();
  });

  socket.io.on('reconnect_attempt', attempt => {
    if (attempt === 1) {
      startFallbackPolling();
    }
  });

  socket.on('orders:connected', () => {
    stopFallbackPolling();
  });

  socket.on('orders:event', (event: OrderRealtimeEvent) => {
    if (!event || !event.order) {
      return;
    }

    listeners.forEach(listener => {
      try {
        listener(event);
      } catch (error) {
        console.error('Order listener failed:', error);
      }
    });
  });
};

export interface OrderSubscriptionOptions {
  onFallbackPoll?: () => void | Promise<void>;
}

export const subscribeToOrderUpdates = (
  listener: OrderListener,
  options: OrderSubscriptionOptions = {},
) => {
  listeners.add(listener);

  if (options.onFallbackPoll) {
    fallbackHandlers.add(options.onFallbackPoll);
  }

  ensureSocket();

  if (!socket) {
    startFallbackPolling();
  }

  return () => {
    listeners.delete(listener);

    if (options.onFallbackPoll) {
      fallbackHandlers.delete(options.onFallbackPoll);
    }

    if (listeners.size === 0) {
      teardownSocket();
      stopFallbackPolling();
    }
  };
};

export const refreshOrderRealtime = () => {
  teardownSocket();

  if (listeners.size) {
    ensureSocket();
  }
};
