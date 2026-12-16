import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import apiClient from '../utils/apiClient';
import { qk } from './keys';

/** Map redux/guest line items into the backend sync payload. */
export const toSyncItems = (items = []) =>
  items.map((item) => ({
    product: item.product,
    quantity: item.quantity,
    selectedColor: item.selectedColor || undefined,
    selectedSize: item.selectedSize || undefined,
    variantId: item.variantId || undefined,
  }));

export const useServerCart = (enabled = true) =>
  useQuery({
    queryKey: qk.cart,
    enabled,
    queryFn: async () => {
      const { data } = await apiClient.get('/cart/me');
      return data.data;
    },
  });

export const useSyncCart = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ items, shippingInfo, promoCode }) => {
      const { data } = await apiClient.put('/cart/me', {
        items: toSyncItems(items),
        shippingInfo,
        promoCode: promoCode || undefined,
      });
      return data.data;
    },
    onSuccess: (data) => qc.setQueryData(qk.cart, data),
  });
};

export const useMergeCart = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ items, promoCode }) => {
      const { data } = await apiClient.post('/cart/me/merge', {
        items: toSyncItems(items),
        promoCode: promoCode || undefined,
      });
      return data.data;
    },
    onSuccess: (data) => qc.setQueryData(qk.cart, data),
  });
};
