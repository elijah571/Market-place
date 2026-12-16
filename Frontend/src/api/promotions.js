import { useMutation, useQuery } from '@tanstack/react-query';
import apiClient from '../utils/apiClient';
import { qk } from './keys';

export const usePromotions = () =>
  useQuery({
    queryKey: qk.promotions,
    queryFn: async () => {
      const { data } = await apiClient.get('/promotions');
      return data.data;
    },
    staleTime: 5 * 60_000,
  });

export const useValidatePromo = () =>
  useMutation({
    mutationFn: async ({ promoCode, subtotal, shippingPrice }) => {
      const { data } = await apiClient.post('/promotions/validate', {
        promoCode,
        subtotal,
        shippingPrice,
      });
      return data.data; // { valid, code, type, value, discountAmount, ... }
    },
  });
