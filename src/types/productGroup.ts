export interface ProductGroup {
  id: string;
  category_id: string;
  name: string;
  slug: string;
  /** Admin-supplied identifier shown as "Code" in the back-office. Distinct from `id` (UUID). */
  code: string;
  description: string | null;
  show_on_home: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  /** Present on listing responses; first variant's first image URL or null. */
  cover_image_url?: string | null;
}

export interface VariantImageSummary {
  id: string;
  url: string;
  sort_order: number;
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
  stock_qty: number;
  is_active: boolean;
  criteria: Record<string, unknown>;
  images: VariantImageSummary[];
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
  code: string;
  description?: string | null;
  showOnHome?: boolean;
  isActive?: boolean;
  criteriaIds?: string[];
}

export interface UpdateProductGroupRequest {
  categoryId?: string;
  name?: string;
  slug?: string;
  code?: string;
  description?: string | null;
  showOnHome?: boolean;
  isActive?: boolean;
}

export interface UpdateGroupCriteriaRequest {
  criteria: Array<{
    criteriaDefinitionId: string;
    sortOrder?: number;
  }>;
}

export interface ProductGroupTranslation {
  id: string;
  product_group_id: string;
  locale: string;
  name: string;
  description: string | null;
  created_at: string;
  updated_at: string;
}

export interface UpsertProductGroupTranslationRequest {
  name: string;
  description?: string | null;
}
