import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { message } from 'antd';
import { productsApi } from '@/api/products';
import type { CreateProductRequest, UpdateProductRequest } from '@/types/product';

export function useProducts(groupId: string) {
  return useQuery({
    queryKey: ['products', groupId],
    queryFn: () => productsApi.list(groupId),
    enabled: !!groupId,
  });
}

export function useCreateProduct(groupId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateProductRequest) => productsApi.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['products', groupId] });
      qc.invalidateQueries({ queryKey: ['product-groups', groupId] });
      message.success('Product created');
    },
    onError: () => message.error('Failed to create product'),
  });
}

export function useUpdateProduct(groupId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateProductRequest }) =>
      productsApi.update(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['products', groupId] });
      qc.invalidateQueries({ queryKey: ['product-groups', groupId] });
      message.success('Product updated');
    },
    onError: () => message.error('Failed to update product'),
  });
}

export function useDeleteProduct(groupId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => productsApi.delete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['products', groupId] });
      qc.invalidateQueries({ queryKey: ['product-groups', groupId] });
      message.success('Product deleted');
    },
    onError: () => message.error('Failed to delete product'),
  });
}
