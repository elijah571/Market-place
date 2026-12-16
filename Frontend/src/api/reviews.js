import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import apiClient from '../utils/apiClient';
import { qk } from './keys';

export const useReviews = (productId) =>
  useQuery({
    queryKey: qk.reviews(productId),
    enabled: Boolean(productId),
    queryFn: async () => {
      const { data } = await apiClient.get('/product/reviews', { params: { id: productId } });
      return data.data;
    },
  });

export const useUpsertReview = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ productId, rating, comment }) => {
      const { data } = await apiClient.put('/product/reviews', { productId, rating, comment });
      return data.data;
    },
    onSuccess: (_d, { productId }) => {
      qc.invalidateQueries({ queryKey: qk.reviews(productId) });
      qc.invalidateQueries({ queryKey: qk.product(productId) });
    },
  });
};

export const useDeleteReview = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ productId, reviewId }) => {
      await apiClient.delete('/product/reviews', { params: { productId, reviewId } });
    },
    onSuccess: (_d, { productId }) => {
      qc.invalidateQueries({ queryKey: qk.reviews(productId) });
      qc.invalidateQueries({ queryKey: qk.product(productId) });
    },
  });
};
