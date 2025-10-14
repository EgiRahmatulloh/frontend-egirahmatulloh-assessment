import type { Order } from '../types';
import { apiFetchWithAuth, parseJson } from './apiClient';

export interface CreateOrderPayload {
  selectedAddressId: string;
  selectedDeliveryId: string;
}

export interface OrderPaymentSession {
  order: Order;
  paymentIntentClientSecret: string;
  paymentIntentId: string;
  stripePublishableKey: string | null;
}

export const createOrderWithPaymentIntent = async (
  payload: CreateOrderPayload,
): Promise<OrderPaymentSession> => {
  const response = await apiFetchWithAuth('/orders', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  return parseJson<OrderPaymentSession>(response);
};

export const requestOrderPaymentIntent = async (
  orderId: string,
): Promise<OrderPaymentSession> => {
  const response = await apiFetchWithAuth(`/orders/${orderId}/payment-intent`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  return parseJson<OrderPaymentSession>(response);
};

export const fetchOrderById = async (orderId: string): Promise<Order> => {
  const response = await apiFetchWithAuth(`/orders/${orderId}`);
  return parseJson<Order>(response);
};
