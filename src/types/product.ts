export interface Product {
  id: string;
  product_group_id: string;
  sku: string;
  name: string;
  price: number;
  stock_qty: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProductWithCriteria {
  id: string;
  sku: string;
  name: string;
  price: number;
  stock_qty: number;
  is_active: boolean;
  criteria: Record<string, unknown>;
}

export interface CriteriaValueEntry {
  criteriaDefinitionId: string;
  value: Record<string, unknown>;
}

export interface CreateProductRequest {
  productGroupId: string;
  sku: string;
  name: string;
  price: number;
  stockQty?: number;
  isActive?: boolean;
  criteriaValues?: CriteriaValueEntry[];
}

export interface UpdateProductRequest {
  sku?: string;
  name?: string;
  price?: number;
  stockQty?: number;
  isActive?: boolean;
  criteriaValues?: CriteriaValueEntry[];
}
