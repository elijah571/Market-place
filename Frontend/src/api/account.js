import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import apiClient from '../utils/apiClient';
import { qk } from './keys';

export const useMe = (options = {}) =>
  useQuery({
    queryKey: qk.me,
    queryFn: async () => {
      const { data } = await apiClient.get('/users/me');
      return data.user;
    },
    ...options,
  });

export const useUpdateProfile = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (formData) => {
      const { data } = await apiClient.put('/users/me', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return data.user;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.me });
      qc.invalidateQueries({ queryKey: qk.session });
    },
  });
};

export const useChangePassword = () =>
  useMutation({
    mutationFn: async ({ currentPassword, newPassword, confirmPassword }) => {
      const { data } = await apiClient.put('/users/change-password', {
        currentPassword,
        newPassword,
        confirmPassword,
      });
      return data;
    },
  });

/* --- Addresses --------------------------------------------------- */
export const useAddresses = () =>
  useQuery({
    queryKey: qk.addresses,
    queryFn: async () => {
      const { data } = await apiClient.get('/users/me');
      return data.user?.addresses || [];
    },
  });

export const useAddAddress = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload) => {
      const { data } = await apiClient.post('/users/me/addresses', payload);
      return data.addresses;
    },
    onSuccess: (addresses) => qc.setQueryData(qk.addresses, addresses),
  });
};

export const useUpdateAddress = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...payload }) => {
      const { data } = await apiClient.put(`/users/me/addresses/${id}`, payload);
      return data.addresses;
    },
    onSuccess: (addresses) => qc.setQueryData(qk.addresses, addresses),
  });
};

export const useRemoveAddress = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id) => {
      const { data } = await apiClient.delete(`/users/me/addresses/${id}`);
      return data.addresses;
    },
    onSuccess: (addresses) => qc.setQueryData(qk.addresses, addresses),
  });
};

/* --- Wishlist ---------------------------------------------------- */
export const useWishlist = (options = {}) =>
  useQuery({
    queryKey: qk.wishlist,
    queryFn: async () => {
      const { data } = await apiClient.get('/users/me/wishlist');
      return data.wishlist || [];
    },
    ...options,
  });

export const useToggleWishlist = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (productId) => {
      const { data } = await apiClient.post('/users/me/wishlist', { productId });
      return data; // { message, wishlist }
    },
    onSuccess: (data) => qc.setQueryData(qk.wishlist, data.wishlist || []),
  });
};

/* --- Recently viewed --------------------------------------------- */
export const useRecentlyViewed = () =>
  useQuery({
    queryKey: qk.recentlyViewed,
    queryFn: async () => {
      const { data } = await apiClient.get('/users/me/recently-viewed');
      return data.recentlyViewed || [];
    },
  });

export const useTrackRecentlyViewed = () =>
  useMutation({
    mutationFn: async (productId) => {
      await apiClient.post('/users/me/recently-viewed', { productId });
    },
  });
