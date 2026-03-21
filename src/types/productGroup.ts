export interface ProductGroup {
  id: string;
  category_id: string;
  name: string;
  slug: string;
  description: string | null;
  created_at: string;
  updated_at: string;
}

export interface ProductGroupCriteria {
  id: string;
  criteria_definition_id: string;
  name: string;
  slug: string;
  value_type: string;
  value_config: Record<string, unknown>;
  sort_order: number;
}

export interface ProductVariant {
  id: string;
  sku: string;
  name: string;
  price: number;
  stock_qty: number;
  is_active: boolean;
  criteria: Record<string, unknown>;
}

export interface ProductGroupDetail {
  group: ProductGroup;
  criteriaConfig: ProductGroupCriteria[];
  variants: ProductVariant[];
}

export interface CreateProductGroupRequest {
  categoryId: string;
  name: string;
  slug: string;
  description?: string | null;
  criteriaIds?: string[];
}

export interface UpdateProductGroupRequest {
  categoryId?: string;
  name?: string;
  slug?: string;
  description?: string | null;
}

export interface UpdateGroupCriteriaRequest {
  criteria: Array<{
    criteriaDefinitionId: string;
    sortOrder?: number;
  }>;
}
