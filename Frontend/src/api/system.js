import { useQuery } from '@tanstack/react-query';
import apiClient from '../utils/apiClient';
import { qk } from './keys';

export const useHealth = () =>
  useQuery({
    queryKey: qk.health,
    refetchInterval: 15_000,
    queryFn: async () => {
      const { data } = await apiClient.get('/health');
      return data;
    },
  });

export const useReady = () =>
  useQuery({
    queryKey: qk.ready,
    refetchInterval: 15_000,
    retry: false,
    queryFn: async () => {
      try {
        const { data } = await apiClient.get('/ready');
        return { ok: true, ...data };
      } catch (error) {
        return { ok: false, ...(error.response?.data || {}) };
      }
    },
  });
