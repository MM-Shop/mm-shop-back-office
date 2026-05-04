// Types specific to the admin's CriteriaValueInput.

import type { ValueType } from '@/types/criteria';

/**
 * The shape stored on a variant for a given criterion. Discriminated by `valueType`.
 * Use this in admin forms; the API stores raw JSONB and we serialize/deserialize at the edges.
 */
export type CriteriaValue =
  | { valueType: 'color'; criteriaName: string; hex: string; label: string }
  | { valueType: 'string'; criteriaName: string; value: string }
  | { valueType: 'number'; criteriaName: string; value: number; unit?: string }
  | { valueType: 'boolean'; criteriaName: string; value: boolean };

/**
 * Per-criterion configuration the input needs at render time. Mirrors what the
 * API stores in `criteria_definitions.value_config` plus the canonical name/slug.
 */
export interface ColorCriterionConfig {
  slug: string;
  name: string;
  valueType: 'color';
  values: { hex: string; label: string }[];
  allowFreeform?: boolean;
}

export interface StringCriterionConfig {
  slug: string;
  name: string;
  valueType: 'string';
  values: string[];
  allowFreeform?: boolean;
}

export interface NumberCriterionConfig {
  slug: string;
  name: string;
  valueType: 'number';
  unit?: string;
  presets?: number[];
  min?: number;
  max?: number;
  step?: number;
}

export interface BooleanCriterionConfig {
  slug: string;
  name: string;
  valueType: 'boolean';
}

export type CriterionConfig =
  | ColorCriterionConfig
  | StringCriterionConfig
  | NumberCriterionConfig
  | BooleanCriterionConfig;

/**
 * Adapt the raw shape coming back from /api/admin/criteria into the strongly-typed
 * CriterionConfig the input understands. The API stores `valueConfig` as `unknown`
 * JSONB (whatever the admin wrote on save), so we extract per-type fields defensively.
 */
export function configFromApi(raw: {
  slug: string;
  name: string;
  value_type: ValueType;
  value_config: unknown;
}): CriterionConfig {
  const cfg = (raw.value_config && typeof raw.value_config === 'object'
    ? (raw.value_config as Record<string, unknown>)
    : {}) as Record<string, unknown>;
  switch (raw.value_type) {
    case 'color': {
      const list = Array.isArray(cfg.values) ? (cfg.values as unknown[]) : [];
      const values = list
        .map((v) => {
          if (v && typeof v === 'object') {
            const obj = v as Record<string, unknown>;
            const hex = typeof obj.hex === 'string' ? obj.hex : null;
            const label = typeof obj.label === 'string' ? obj.label : (hex ?? '');
            if (hex) return { hex, label };
          }
          return null;
        })
        .filter((v): v is { hex: string; label: string } => v !== null);
      return {
        slug: raw.slug,
        name: raw.name,
        valueType: 'color',
        values,
        allowFreeform: cfg.allowFreeform === true,
      };
    }
    case 'string': {
      const optsRaw = Array.isArray(cfg.options) ? cfg.options : Array.isArray(cfg.values) ? cfg.values : [];
      const values = optsRaw.filter((v): v is string => typeof v === 'string');
      return {
        slug: raw.slug,
        name: raw.name,
        valueType: 'string',
        values,
        allowFreeform: values.length === 0 || cfg.allowFreeform === true,
      };
    }
    case 'number': {
      const unit = typeof cfg.unit === 'string' ? cfg.unit : undefined;
      const presetsRaw = Array.isArray(cfg.presets) ? cfg.presets : [];
      const presets = presetsRaw.filter((v): v is number => typeof v === 'number');
      return {
        slug: raw.slug,
        name: raw.name,
        valueType: 'number',
        unit,
        presets: presets.length ? presets : undefined,
        min: typeof cfg.min === 'number' ? cfg.min : undefined,
        max: typeof cfg.max === 'number' ? cfg.max : undefined,
        step: typeof cfg.step === 'number' ? cfg.step : undefined,
      };
    }
    case 'boolean':
    default:
      return { slug: raw.slug, name: raw.name, valueType: 'boolean' };
  }
}

/** Serialize a CriteriaValue to the JSONB shape the API expects in product_criteria_values.value. */
export function valueToApi(cv: CriteriaValue): Record<string, unknown> {
  switch (cv.valueType) {
    case 'color':
      return { hex: cv.hex, label: cv.label };
    case 'string':
      return { value: cv.value };
    case 'number':
      return { value: cv.value };
    case 'boolean':
      return { value: cv.value };
  }
}

/** Inverse of valueToApi — read raw JSONB back into the discriminated union. */
export function valueFromApi(
  raw: Record<string, unknown> | null | undefined,
  cfg: CriterionConfig,
): CriteriaValue | null {
  if (!raw) return null;
  switch (cfg.valueType) {
    case 'color': {
      const hex = typeof raw.hex === 'string' ? raw.hex : null;
      const label = typeof raw.label === 'string' ? raw.label : (hex ?? '');
      if (!hex) return null;
      return { valueType: 'color', criteriaName: cfg.name, hex, label };
    }
    case 'boolean':
      if (typeof raw.value !== 'boolean') return null;
      return { valueType: 'boolean', criteriaName: cfg.name, value: raw.value };
    case 'number': {
      const v = raw.value;
      const num = typeof v === 'number' ? v : typeof v === 'string' ? parseFloat(v) : NaN;
      if (Number.isNaN(num)) return null;
      return { valueType: 'number', criteriaName: cfg.name, value: num, unit: cfg.unit };
    }
    case 'string':
      return typeof raw.value === 'string'
        ? { valueType: 'string', criteriaName: cfg.name, value: raw.value }
        : null;
  }
}

export function criteriaValueKey(cv: CriteriaValue): string {
  switch (cv.valueType) {
    case 'color':
      return `c:${cv.hex.toLowerCase()}`;
    case 'boolean':
      return `b:${cv.value}`;
    case 'number':
      return `n:${cv.value}`;
    case 'string':
      return `s:${cv.value}`;
  }
}

export function criteriaValuesEqual(a: CriteriaValue, b: CriteriaValue): boolean {
  return criteriaValueKey(a) === criteriaValueKey(b);
}
