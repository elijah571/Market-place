import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import apiClient from '../utils/apiClient';
import { qk } from './keys';

export const useDashboard = () =>
  useQuery({
    queryKey: qk.adminDashboard,
    queryFn: async () => {
      const { data } = await apiClient.get('/admin/dashboard');
      return data.data;
    },
  });

/* --- Users ------------------------------------------------------- */
export const useAdminUsers = (params = {}) =>
  useQuery({
    queryKey: qk.adminUsers(params),
    queryFn: async () => {
      const { data } = await apiClient.get('/users', { params });
      return { items: data.users, meta: data.meta };
    },
    placeholderData: (prev) => prev,
  });

export const useAdminUser = (userId) =>
  useQuery({
    queryKey: qk.adminUser(userId),
    enabled: Boolean(userId),
    queryFn: async () => {
      const { data } = await apiClient.get(`/users/${userId}`);
      return data.user;
    },
  });

export const useUpdateUserProfile = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ userId, ...payload }) => {
      const { data } = await apiClient.put(`/users/update/profile/${userId}`, payload);
      return data.user;
    },
    onSuccess: (_d, { userId }) => {
      qc.invalidateQueries({ queryKey: qk.adminUser(userId) });
      qc.invalidateQueries({ queryKey: ['admin', 'users'] });
    },
  });
};

export const useDeleteUser = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (userId) => {
      await apiClient.delete(`/users/delete/${userId}`);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin', 'users'] }),
  });
};

/* --- Orders ------------------------------------------------------ */
export const useAdminOrders = (params = {}) =>
  useQuery({
    queryKey: qk.adminOrders(params),
    queryFn: async () => {
      const { data } = await apiClient.get('/admin/order', { params });
      return { items: data.data, meta: data.meta };
    },
    placeholderData: (prev) => prev,
  });

export const useAdminOrder = (id) =>
  useQuery({
    queryKey: qk.adminOrder(id),
    enabled: Boolean(id),
    queryFn: async () => {
      const { data } = await apiClient.get(`/admin/order/${id}`);
      return data.data;
    },
  });

export const useUpdateOrderStatus = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }) => {
      const { data } = await apiClient.put(`/admin/order/${id}`, { status });
      return data.data;
    },
    onSuccess: (_d, { id }) => {
      qc.invalidateQueries({ queryKey: qk.adminOrder(id) });
      qc.invalidateQueries({ queryKey: ['admin', 'orders'] });
    },
  });
};

export const useDeleteOrder = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id) => {
      await apiClient.delete(`/admin/order/${id}`);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin', 'orders'] }),
  });
};

/* --- Abandoned carts --------------------------------------------- */
export const useAbandonedCarts = () =>
  useQuery({
    queryKey: qk.abandonedCarts,
    queryFn: async () => {
      const { data } = await apiClient.get('/admin/carts/abandoned');
      return { items: data.data, meta: data.meta };
    },
  });
