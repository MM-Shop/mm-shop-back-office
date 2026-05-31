export interface CategoryTreeNode {
  id: string;
  parentId: string | null;
  name: string;
  slug: string;
  sortOrder: number;
  imageUrl: string | null;
  children: CategoryTreeNode[];
}

export interface CreateCategoryRequest {
  name: string;
  slug: string;
  parentId?: string | null;
  sortOrder?: number;
}

export interface UpdateCategoryRequest {
  name?: string;
  slug?: string;
  parentId?: string | null;
  sortOrder?: number;
}

export interface CategoryRow {
  id: string;
  parent_id: string | null;
  name: string;
  slug: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface CategoryTranslation {
  id: string;
  category_id: string;
  locale: string;
  name: string;
  created_at: string;
  updated_at: string;
}

export interface UpsertCategoryTranslationRequest {
  name: string;
}
