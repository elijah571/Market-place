import { useMutation, useQuery } from '@tanstack/react-query';
import apiClient, { setAccessToken, clearAccessToken } from '../utils/apiClient';
import { qk } from './keys';

export const fetchSession = async () => {
  const { data } = await apiClient.get('/users/session');
  if (data?.accessToken) setAccessToken(data.accessToken);
  return data; // { authenticated, user, accessToken }
};

export const useSession = () =>
  useQuery({ queryKey: qk.session, queryFn: fetchSession, staleTime: 60_000 });

export const useLogin = () =>
  useMutation({
    mutationFn: async ({ email, password }) => {
      const { data } = await apiClient.post('/users/login', { email, password });
      if (data?.accessToken) setAccessToken(data.accessToken);
      return data; // { user, accessToken }
    },
  });

export const useSignup = () =>
  useMutation({
    mutationFn: async (formData) => {
      const { data } = await apiClient.post('/users/signup', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return data;
    },
  });

export const useVerifyAccount = () =>
  useMutation({
    mutationFn: async ({ verificationToken }) => {
      const { data } = await apiClient.post('/users/verify-account', { verificationToken });
      return data;
    },
  });

export const useResetTokenRequest = () =>
  useMutation({
    mutationFn: async ({ email }) => {
      const { data } = await apiClient.post('/users/resetToken', { email });
      return data;
    },
  });

export const useResetPassword = () =>
  useMutation({
    mutationFn: async ({ userId, resetToken, newPassword }) => {
      const { data } = await apiClient.put(`/users/reset-password/${userId}`, {
        resetToken,
        newPassword,
      });
      return data;
    },
  });

export const useLogout = () =>
  useMutation({
    mutationFn: async () => {
      try {
        await apiClient.post('/users/logout');
      } finally {
        clearAccessToken();
      }
    },
  });
