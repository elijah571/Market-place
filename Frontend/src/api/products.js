import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import apiClient from '../utils/apiClient';
import { qk } from './keys';

/** Convert the UI filter object into the backend's query params. */
export const buildProductParams = (filters = {}) => {
  const params = {};
  if (filters.keyword) params.keyword = filters.keyword;
  if (filters.category) params.category = filters.category;
  if (filters.subcategory) params.subcategory = filters.subcategory;
  if (filters.brand) params.brand = filters.brand;
  if (filters.sort) params.sort = filters.sort;
  // Always send page/limit — the API applies a non-1 default page when omitted,
  // which would return an empty slice of the catalog.
  params.page = filters.page || 1;
  params.limit = filters.limit || 12;
  if (filters.priceMin != null && filters.priceMin !== '') params['price[gte]'] = filters.priceMin;
  if (filters.priceMax != null && filters.priceMax !== '') params['price[lte]'] = filters.priceMax;
  if (filters.ratingMin != null && filters.ratingMin !== '')
    params['rating[gte]'] = filters.ratingMin;
  if (filters.inStock) params['stock[gte]'] = 1;
  return params;
};

export const useHomeProducts = () =>
  useQuery({
    queryKey: qk.productsHome,
    queryFn: async () => {
      const { data } = await apiClient.get('/products/home');
      return data.data; // { mostViewed, topRated, meta }
    },
  });

export const useProductMeta = (filters) =>
  useQuery({
    queryKey: qk.productsMeta(filters),
    queryFn: async () => {
      const { data } = await apiClient.get('/products/meta', {
        params: buildProductParams(filters),
      });
      return data.data; // { categories, priceRange }
    },
    staleTime: 5 * 60_000,
  });

export const useProducts = (filters) =>
  useQuery({
    queryKey: qk.products(filters),
    queryFn: async () => {
      const { data } = await apiClient.get('/products', {
        params: buildProductParams(filters),
      });
      return { items: data.data, meta: data.meta };
    },
    placeholderData: (prev) => prev,
  });

export const useProduct = (id) =>
  useQuery({
    queryKey: qk.product(id),
    enabled: Boolean(id),
    queryFn: async () => {
      const { data } = await apiClient.get(`/product/${id}`);
      return data.data;
    },
  });

export const useRecommendations = (id) =>
  useQuery({
    queryKey: qk.recommendations(id),
    enabled: Boolean(id),
    queryFn: async () => {
      const { data } = await apiClient.get(`/product/${id}/recommendations`);
      return data.data;
    },
  });

/* --- Admin ------------------------------------------------------- */
export const useAdminProducts = (filters) =>
  useQuery({
    queryKey: qk.adminProducts(filters),
    queryFn: async () => {
      const { data } = await apiClient.get('/admin/products', {
        params: buildProductParams(filters),
      });
      return { items: data.data, meta: data.meta };
    },
    placeholderData: (prev) => prev,
  });

export const useCreateProduct = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (formData) => {
      const { data } = await apiClient.post('/products', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return data.data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin', 'products'] }),
  });
};

export const useUpdateProduct = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, formData }) => {
      const { data } = await apiClient.put(`/product/${id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return data.data;
    },
    onSuccess: (_d, { id }) => {
      qc.invalidateQueries({ queryKey: ['admin', 'products'] });
      qc.invalidateQueries({ queryKey: qk.product(id) });
    },
  });
};

export const useDeleteProduct = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id) => {
      await apiClient.delete(`/product/${id}`);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin', 'products'] }),
  });
};
