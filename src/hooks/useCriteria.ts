import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { message } from 'antd';
import { criteriaApi } from '@/api/criteria';
import type { CreateCriteriaRequest, UpdateCriteriaRequest } from '@/types/criteria';

export function useCriteria() {
  return useQuery({
    queryKey: ['criteria'],
    queryFn: criteriaApi.list,
  });
}

export function useCreateCriteria() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateCriteriaRequest) => criteriaApi.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['criteria'] });
      message.success('Criteria created');
    },
    onError: () => message.error('Failed to create criteria'),
  });
}

export function useUpdateCriteria() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateCriteriaRequest }) =>
      criteriaApi.update(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['criteria'] });
      message.success('Criteria updated');
    },
    onError: () => message.error('Failed to update criteria'),
  });
}

export function useDeleteCriteria() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => criteriaApi.delete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['criteria'] });
      message.success('Criteria deleted');
    },
    onError: () => message.error('Failed to delete criteria'),
  });
}
