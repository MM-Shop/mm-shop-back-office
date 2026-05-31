export type ValueType = 'string' | 'number' | 'color' | 'boolean';

export interface CriteriaDefinition {
  id: string;
  name: string;
  slug: string;
  value_type: ValueType;
  value_config: Record<string, unknown>;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface CreateCriteriaRequest {
  name: string;
  slug: string;
  valueType: ValueType;
  valueConfig?: Record<string, unknown>;
  sortOrder?: number;
}

export interface UpdateCriteriaRequest {
  name?: string;
  slug?: string;
  valueType?: ValueType;
  valueConfig?: Record<string, unknown>;
  sortOrder?: number;
}

export interface CriteriaTranslation {
  id: string;
  criteria_definition_id: string;
  locale: string;
  name: string;
  created_at: string;
  updated_at: string;
}

export interface UpsertCriteriaTranslationRequest {
  name: string;
}
