import { z } from 'zod';

// Slug regex per the storefront contract: lowercase letters, digits, hyphens.
export const slugSchema = z
  .string()
  .min(2, 'Min 2 characters')
  .max(60, 'Max 60 characters')
  .regex(/^[a-z0-9-]+$/, 'Lowercase letters, digits, and dashes only');

// --- Category form ---
export const categoryFormSchema = z.object({
  name: z.string().min(2, 'Min 2 characters').max(60, 'Max 60 characters'),
  slug: slugSchema,
  parentId: z.string().nullable().optional(),
  sortOrder: z.number().int().min(0, 'Must be ≥ 0'),
});
export type CategoryFormValues = z.infer<typeof categoryFormSchema>;

// --- Criterion form ---
export const valueTypeSchema = z.enum(['string', 'number', 'color', 'boolean']);

export const colorValueRowSchema = z.object({
  hex: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Use 6-digit hex (e.g. #ed1d25)'),
  label: z.string().min(1, 'Required').max(40, 'Max 40 characters'),
});

export const criterionFormSchema = z
  .object({
    name: z.string().min(2, 'Min 2 characters').max(40, 'Max 40 characters'),
    slug: slugSchema,
    valueType: valueTypeSchema,
    sortOrder: z.number().int().min(0),
    // Per-type config — all optional in the schema; we cross-validate in superRefine.
    colorValues: z.array(colorValueRowSchema).optional(),
    stringOptions: z.array(z.string().min(1)).optional(),
    stringAllowFreeform: z.boolean().optional(),
    numberUnit: z.string().max(8, 'Max 8 characters').optional(),
    numberPresets: z.array(z.number()).optional(),
    numberMin: z.number().optional(),
    numberMax: z.number().optional(),
    numberStep: z.number().optional(),
  })
  .superRefine((v, ctx) => {
    if (v.valueType === 'color' && (!v.colorValues || v.colorValues.length === 0)) {
      ctx.addIssue({
        code: 'custom',
        path: ['colorValues'],
        message: 'Add at least one colour',
      });
    }
    if (v.valueType === 'string' && !v.stringAllowFreeform && (!v.stringOptions || v.stringOptions.length === 0)) {
      ctx.addIssue({
        code: 'custom',
        path: ['stringOptions'],
        message: 'Add at least one value or enable free-form',
      });
    }
  });
export type CriterionFormValues = z.infer<typeof criterionFormSchema>;

// Admin-supplied "Code" (SKU-shaped): uppercase letters, digits, dashes, 3–60 chars.
export const productGroupCodeSchema = z
  .string()
  .min(3, 'Min 3 characters')
  .max(60, 'Max 60 characters')
  .regex(/^[A-Z0-9][A-Z0-9-]{2,59}$/, 'Uppercase letters, digits, and dashes; start with letter or digit');

// --- Product Group form (for create modal + edit page) ---
export const productGroupFormSchema = z.object({
  name: z.string().min(2).max(120),
  slug: slugSchema,
  code: productGroupCodeSchema,
  categoryId: z.string().uuid('Pick a category'),
  description: z.string().max(2000).nullable().optional(),
  showOnHome: z.boolean(),
  isActive: z.boolean(),
  criteriaIds: z.array(z.string().uuid()).optional(),
});
export type ProductGroupFormValues = z.infer<typeof productGroupFormSchema>;

// --- Variant form ---
export const skuSchema = z
  .string()
  .min(3, 'Min 3 characters')
  .max(30, 'Max 30 characters')
  .regex(/^[A-Z0-9][A-Z0-9-]{2,29}$/, 'Uppercase letters, digits, and dashes; start with letter or digit');

export const variantFormSchema = z.object({
  sku: skuSchema,
  name: z.string().min(1, 'Required').max(255),
  stockQty: z.number().int().min(0, 'Must be ≥ 0'),
  isActive: z.boolean(),
  // criteria: keyed by criterion slug → criterion value (validated separately at submit).
  criteria: z.record(z.string(), z.unknown()),
});
export type VariantFormValues = z.infer<typeof variantFormSchema>;

// --- Translation forms ---
export const ADMIN_SUPPORTED_LOCALES = ['hy'] as const;
export type AdminSupportedLocale = (typeof ADMIN_SUPPORTED_LOCALES)[number];

export const LOCALE_LABELS: Record<AdminSupportedLocale, string> = {
  hy: 'Armenian',
};

export const categoryTranslationFormSchema = z.object({
  name: z.string().min(1, 'Required').max(255, 'Max 255 characters'),
});
export type CategoryTranslationFormValues = z.infer<typeof categoryTranslationFormSchema>;

export const productGroupTranslationFormSchema = z.object({
  name: z.string().min(1, 'Required').max(255, 'Max 255 characters'),
  description: z.string().max(2000, 'Max 2000 characters').nullable().optional(),
});
export type ProductGroupTranslationFormValues = z.infer<typeof productGroupTranslationFormSchema>;

// --- Admin user form ---
export const adminUserFormSchema = z.object({
  username: z.string().min(3).max(100),
  // Password is required on create, optional on update — handled at the form level.
  password: z.string().min(8).max(128).optional().or(z.literal('')),
  displayName: z.string().min(1).max(255),
  isActive: z.boolean(),
});
export type AdminUserFormValues = z.infer<typeof adminUserFormSchema>;

// --- Contacts form ---
//
// One row per contact kind. A row may be blank only while it is hidden — a
// visible contact with no value would render as a dead link in the footer.
// Social rows take a handle, not a URL: the storefront builds the href.

const HANDLE_RE = /^@?[A-Za-z0-9._-]{1,60}$/;
const PHONE_RE = /^\+?[\d\s()-]{5,24}$/;

function contactRow(check: (value: string) => string | null) {
  return z
    .object({
      value: z.string().max(255, 'Max 255 characters'),
      isVisible: z.boolean(),
    })
    .superRefine((row, ctx) => {
      const trimmed = row.value.trim();
      if (!trimmed) {
        if (row.isVisible) {
          ctx.addIssue({
            code: 'custom',
            path: ['value'],
            message: 'Add a value, or hide this item',
          });
        }
        return;
      }
      const message = check(trimmed);
      if (message) ctx.addIssue({ code: 'custom', path: ['value'], message });
    });
}

const handleCheck = (v: string) =>
  HANDLE_RE.test(v) ? null : 'Use a handle like @nukarmenia, not a full URL';

export const contactsFormSchema = z.object({
  phone: contactRow((v) =>
    PHONE_RE.test(v) ? null : 'Use digits, spaces and + - ( ) only',
  ),
  email: contactRow((v) =>
    z.email().safeParse(v).success ? null : 'Enter a valid email address',
  ),
  instagram: contactRow(handleCheck),
  facebook: contactRow(handleCheck),
});
export type ContactsFormValues = z.infer<typeof contactsFormSchema>;
