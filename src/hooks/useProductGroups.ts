import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { message } from 'antd';
import { productGroupsApi } from '@/api/productGroups';
import type {
  CreateProductGroupRequest,
  UpdateProductGroupRequest,
  UpdateGroupCriteriaRequest,
} from '@/types/productGroup';

export function useProductGroups() {
  return useQuery({
    queryKey: ['product-groups'],
    queryFn: productGroupsApi.list,
  });
}

export function useProductGroup(id: string) {
  return useQuery({
    queryKey: ['product-groups', id],
    queryFn: () => productGroupsApi.get(id),
    enabled: !!id,
  });
}

export function useCreateProductGroup() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateProductGroupRequest) => productGroupsApi.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['product-groups'] });
      message.success('Product group created');
    },
    onError: () => message.error('Failed to create product group'),
  });
}

export function useUpdateProductGroup() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateProductGroupRequest }) =>
      productGroupsApi.update(id, data),
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ['product-groups'] });
      qc.invalidateQueries({ queryKey: ['product-groups', vars.id] });
      message.success('Product group updated');
    },
    onError: () => message.error('Failed to update product group'),
  });
}

export function useDeleteProductGroup() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => productGroupsApi.delete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['product-groups'] });
      message.success('Product group deleted');
    },
    onError: () => message.error('Failed to delete product group'),
  });
}

export function useUpdateGroupCriteria(groupId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: UpdateGroupCriteriaRequest) =>
      productGroupsApi.updateCriteria(groupId, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['product-groups', groupId] });
      message.success('Criteria updated');
    },
    onError: () => message.error('Failed to update criteria'),
  });
}
