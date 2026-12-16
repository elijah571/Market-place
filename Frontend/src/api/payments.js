import { useMutation, useQuery } from '@tanstack/react-query';
import apiClient from '../utils/apiClient';
import { qk } from './keys';

export const useInitializePayment = () =>
  useMutation({
    mutationFn: async ({ gateway, cartId, currency }) => {
      const { data } = await apiClient.post('/payments/initialize', {
        gateway,
        cartId,
        currency,
      });
      return data.data; // { transaction, payment }
    },
  });

export const useVerifyPayment = () =>
  useMutation({
    mutationFn: async ({ gateway, reference, cartId }) => {
      const { data } = await apiClient.post('/payments/verify', { gateway, reference, cartId });
      return data.data;
    },
  });

export const useMyTransactions = () =>
  useQuery({
    queryKey: qk.transactions,
    queryFn: async () => {
      const { data } = await apiClient.get('/payments/transactions/me');
      return { items: data.data, meta: data.meta };
    },
  });
