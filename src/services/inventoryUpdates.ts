import { io, type Socket } from 'socket.io-client';
import { apiFetch, parseJson, API_BASE_URL } from './apiClient';

export interface InventoryUpdatePayload {
  productId: string;
  variantId: string;
  stock: number;
  updatedAt: string;
  deleted?: boolean;
}

type InventoryListener = (update: InventoryUpdatePayload) => void;

const SOCKET_ENDPOINT = API_BASE_URL.replace('/api', '') + '/inventory';
const FALLBACK_INTERVAL_MS = 15000;

const listeners = new Set<InventoryListener>();
const cache = new Map<string, number>();

let socket: Socket | null = null;
let fallbackTimer: ReturnType<typeof setInterval> | null = null;
let isPollingActive = false;
let isConnecting = false;

const getCacheKey = (payload: InventoryUpdatePayload) => payload.variantId ?? payload.productId;

const shouldNotify = (payload: InventoryUpdatePayload) => {
  const key = getCacheKey(payload);
  const previous = cache.get(key);

  if (payload.deleted) {
    cache.delete(key);
    return true;
  }

  if (previous === undefined || previous !== payload.stock) {
    cache.set(key, payload.stock);
    return true;
  }

  return false;
};

const dispatch = (payload: InventoryUpdatePayload) => {
  if (!listeners.size) {
    return;
  }

  if (!shouldNotify(payload)) {
    return;
  }

  listeners.forEach(listener => listener(payload));
};

const dispatchMany = (payloads: InventoryUpdatePayload[]) => {
  payloads.forEach(payload => dispatch(payload));
};

const stopFallbackPolling = () => {
  if (fallbackTimer) {
    clearInterval(fallbackTimer);
    fallbackTimer = null;
  }
  isPollingActive = false;
};

const fetchInventorySnapshot = async () => {
  try {
    const response = await apiFetch('/products/inventory/snapshot');
    const snapshot = await parseJson<InventoryUpdatePayload[]>(response);
    dispatchMany(snapshot);
  } catch (error) {
    console.error('Gagal mengambil snapshot stok:', error);
  }
};

const startFallbackPolling = () => {
  if (isPollingActive) {
    return;
  }

  isPollingActive = true;
  void fetchInventorySnapshot();
  fallbackTimer = setInterval(fetchInventorySnapshot, FALLBACK_INTERVAL_MS);
};

const teardownSocket = () => {
  if (socket) {
    socket.disconnect();
    socket.removeAllListeners();
    socket = null;
  }
  isConnecting = false;
};

const ensureSocket = () => {
  const token = localStorage.getItem('token');
  if (!token) {
    startFallbackPolling();
    return;
  }

  if (socket || isConnecting) {
    if (socket && !socket.connected && socket.disconnected) {
      socket.connect();
    }
    return;
  }

  isConnecting = true;

  socket = io(SOCKET_ENDPOINT, {
    auth: { token },
    transports: ['websocket', 'polling'],
    autoConnect: true,
  });

  socket.on('connect', () => {
    isConnecting = false;
    stopFallbackPolling();
  });

  socket.on('disconnect', () => {
    isConnecting = false;
    startFallbackPolling();
  });

  socket.io.on('reconnect_attempt', attempt => {
    if (attempt === 1) {
      startFallbackPolling();
    }
  });

  socket.on('connect_error', () => {
    isConnecting = false;
    startFallbackPolling();
  });

  socket.on('inventory:update', payload => {
    if (payload) {
      dispatch(payload);
    }
  });

  socket.on('inventory:bulk', payloads => {
    if (Array.isArray(payloads) && payloads.length) {
      dispatchMany(payloads);
    }
  });

  socket.on('inventory:connected', () => {
    // No-op, but ensures listeners stop polling once realtime ready
    stopFallbackPolling();
  });
};

const cleanup = () => {
  if (!listeners.size) {
    setTimeout(() => {
      if (!listeners.size) {
        teardownSocket();
        stopFallbackPolling();
        cache.clear();
      }
    }, 5000); // 5-second delay before full cleanup
  }
};

export const subscribeToInventoryUpdates = (listener: InventoryListener) => {
  listeners.add(listener);

  if (listeners.size === 1) {
    ensureSocket();
    if (!socket) {
      startFallbackPolling();
    }
  }

  return () => {
    listeners.delete(listener);
    cleanup();
  };
};

export const refreshInventoryRealtime = () => {
  teardownSocket();
  if (listeners.size) {
    ensureSocket();
  }
};
