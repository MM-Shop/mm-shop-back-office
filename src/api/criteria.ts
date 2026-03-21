import client from './client';
import type { CriteriaDefinition, CreateCriteriaRequest, UpdateCriteriaRequest } from '@/types/criteria';

export const criteriaApi = {
  list: () =>
    client.get<CriteriaDefinition[]>('/api/admin/criteria').then((r) => r.data),

  create: (data: CreateCriteriaRequest) =>
    client.post<CriteriaDefinition>('/api/admin/criteria', data).then((r) => r.data),

  update: (id: string, data: UpdateCriteriaRequest) =>
    client.put<CriteriaDefinition>(`/api/admin/criteria/${id}`, data).then((r) => r.data),

  delete: (id: string) =>
    client.delete(`/api/admin/criteria/${id}`),
};
