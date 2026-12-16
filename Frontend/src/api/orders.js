import { useMutation, useQuery } from '@tanstack/react-query';
import apiClient from '../utils/apiClient';
import { qk } from './keys';

export const useMyOrders = (params = {}) =>
  useQuery({
    queryKey: qk.orders(params),
    queryFn: async () => {
      const { data } = await apiClient.get('/orders', { params });
      return { items: data.data, meta: data.meta };
    },
    placeholderData: (prev) => prev,
  });

export const useOrder = (id, options = {}) =>
  useQuery({
    queryKey: qk.order(id),
    enabled: Boolean(id),
    queryFn: async () => {
      const { data } = await apiClient.get(`/order/${id}`);
      return data.data;
    },
    ...options,
  });

export const useCreateOrder = () =>
  useMutation({
    mutationFn: async (payload) => {
      const { data } = await apiClient.post('/new/order', payload);
      return data.data;
    },
  });
