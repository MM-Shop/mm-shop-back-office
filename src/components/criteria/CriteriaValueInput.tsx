import { useState } from 'react';
import { ColorPicker } from '@/components/ui/ColorPicker';
import { Icon } from '@/components/ui/Icon';
import { Input } from '@/components/ui/Input';
import { cn } from '@/utils/classNames';
import { criteriaValuesEqual, type CriteriaValue, type CriterionConfig } from './types';

export interface CriteriaValueInputProps {
  config: CriterionConfig;
  value: CriteriaValue | null;
  onChange: (next: CriteriaValue) => void;
  /** Disable interaction (e.g. while submitting). */
  disabled?: boolean;
}

export function CriteriaValueInput(props: CriteriaValueInputProps) {
  const { config } = props;
  switch (config.valueType) {
    case 'color':
      return <ColorInput {...props} config={config} />;
    case 'string':
      return <StringInput {...props} config={config} />;
    case 'number':
      return <NumberInput {...props} config={config} />;
    case 'boolean':
      return <BooleanInput {...props} config={config} />;
  }
}

interface TypedProps<C extends CriterionConfig> extends CriteriaValueInputProps {
  config: C;
}

function ColorInput({ config, value, onChange, disabled }: TypedProps<Extract<CriterionConfig, { valueType: 'color' }>>) {
  const [picking, setPicking] = useState(false);
  const [draftLabel, setDraftLabel] = useState('');
  const [draftHex, setDraftHex] = useState('#');

  const selectedHex = value?.valueType === 'color' ? value.hex.toLowerCase() : null;
  const currentHex = value?.valueType === 'color' ? value.hex : '#cccccc';
  const currentLabel = value?.valueType === 'color' ? value.label : '';
  const hasPresets = config.values.length > 0;

  // No preset swatches → render an always-visible freeform picker so the row is usable.
  if (!hasPresets) {
    function commit(next: { hex: string; label: string }) {
      onChange({
        valueType: 'color',
        criteriaName: config.name,
        hex: next.hex,
        label: next.label,
      });
    }
    return (
      <div className="flex items-center gap-2 flex-wrap">
        <ColorPicker
          value={currentHex}
          disabled={disabled}
          onChange={(hex) => commit({ hex, label: currentLabel })}
        />
        <Input
          value={currentHex}
          disabled={disabled}
          placeholder="#a3b899"
          className="w-32 font-mono"
          onChange={(e) => commit({ hex: e.target.value, label: currentLabel })}
        />
        <Input
          value={currentLabel}
          disabled={disabled}
          placeholder="Label (e.g. Sage)"
          className="w-40"
          onChange={(e) => commit({ hex: currentHex, label: e.target.value })}
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="grid grid-cols-8 gap-2">
        {config.values.map((c) => {
          const isSelected = selectedHex === c.hex.toLowerCase();
          return (
            <button
              key={`${c.hex}-${c.label}`}
              type="button"
              disabled={disabled}
              onClick={() =>
                onChange({
                  valueType: 'color',
                  criteriaName: config.name,
                  hex: c.hex,
                  label: c.label,
                })
              }
              title={c.label}
              className={cn(
                'h-8 w-8 rounded-full ring-1 ring-inset ring-ink-900/10 transition hover:scale-105',
                isSelected && 'ring-2',
              )}
              style={{
                background: c.hex,
                outline: isSelected ? '2px solid var(--accent)' : 'none',
                outlineOffset: 2,
              }}
            />
          );
        })}
        {config.allowFreeform && (
          <button
            type="button"
            disabled={disabled}
            onClick={() => setPicking((p) => !p)}
            className="h-8 w-8 rounded-full border border-dashed border-cream-300 grid place-items-center text-ink-500 hover:bg-cream-100"
            aria-label="Add custom colour"
          >
            <Icon name="plus" size={14} />
          </button>
        )}
      </div>
      {value?.valueType === 'color' && (
        <div className="text-xs text-ink-500">
          <span className="text-ink-700">{value.label}</span>{' '}
          <span className="font-mono">{value.hex}</span>
        </div>
      )}
      {picking && (
        <div className="flex items-center gap-2">
          <ColorPicker
            value={draftHex}
            onChange={(hex) => setDraftHex(hex)}
            disabled={disabled}
          />
          <Input
            value={draftLabel}
            onChange={(e) => setDraftLabel(e.target.value)}
            placeholder="Label (e.g. Sage)"
            className="w-40"
          />
          <Input
            value={draftHex}
            onChange={(e) => setDraftHex(e.target.value)}
            placeholder="#a3b899"
            className="w-32 font-mono"
          />
          <button
            type="button"
            disabled={!draftLabel || !/^#[0-9a-f]{6}$/i.test(draftHex)}
            onClick={() => {
              onChange({
                valueType: 'color',
                criteriaName: config.name,
                hex: draftHex,
                label: draftLabel,
              });
              setPicking(false);
              setDraftLabel('');
              setDraftHex('#');
            }}
            className="text-sm text-accent hover:text-clay-700 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Add
          </button>
        </div>
      )}
    </div>
  );
}

function StringInput({ config, value, onChange, disabled }: TypedProps<Extract<CriterionConfig, { valueType: 'string' }>>) {
  const current = value?.valueType === 'string' ? value.value : '';

  if (config.values.length > 0 && !config.allowFreeform) {
    return (
      <div className="flex items-center gap-2 flex-wrap">
        {config.values.map((v) => {
          const isSelected = current === v;
          return (
            <button
              key={v}
              type="button"
              disabled={disabled}
              onClick={() =>
                onChange({ valueType: 'string', criteriaName: config.name, value: v })
              }
              className={cn(
                'h-9 px-3 rounded-lg text-sm font-medium border transition',
                isSelected
                  ? 'border-ink-900 bg-ink-900 text-cream-50'
                  : 'border-ink-900/15 text-ink-800 hover:border-ink-900/40 bg-cream-50',
              )}
            >
              {v}
            </button>
          );
        })}
      </div>
    );
  }

  // Free-form (with optional suggestions)
  return (
    <div className="flex flex-col gap-2">
      <Input
        value={current}
        disabled={disabled}
        onChange={(e) =>
          onChange({ valueType: 'string', criteriaName: config.name, value: e.target.value })
        }
        list={config.values.length ? `${config.slug}-suggestions` : undefined}
      />
      {config.values.length > 0 && (
        <datalist id={`${config.slug}-suggestions`}>
          {config.values.map((v) => (
            <option key={v} value={v} />
          ))}
        </datalist>
      )}
    </div>
  );
}

function NumberInput({ config, value, onChange, disabled }: TypedProps<Extract<CriterionConfig, { valueType: 'number' }>>) {
  const current = value?.valueType === 'number' ? value.value : null;

  function emit(n: number) {
    onChange({
      valueType: 'number',
      criteriaName: config.name,
      value: n,
      unit: config.unit,
    });
  }

  return (
    <div className="flex flex-col gap-3">
      {config.presets && config.presets.length > 0 && (
        <div className="flex items-center gap-2 flex-wrap">
          {config.presets.map((n) => {
            const isSelected = current === n;
            return (
              <button
                key={n}
                type="button"
                disabled={disabled}
                onClick={() => emit(n)}
                className={cn(
                  'h-9 px-3 rounded-lg text-sm font-medium border transition',
                  isSelected
                    ? 'border-ink-900 bg-ink-900 text-cream-50'
                    : 'border-ink-900/15 text-ink-800 hover:border-ink-900/40 bg-cream-50',
                )}
              >
                {n}
                {config.unit ? ` ${config.unit}` : ''}
              </button>
            );
          })}
        </div>
      )}
      <div className="flex items-center gap-2">
        <Input
          type="number"
          step={config.step ?? 'any'}
          min={config.min}
          max={config.max}
          disabled={disabled}
          value={current === null ? '' : current}
          onChange={(e) => {
            const n = parseFloat(e.target.value);
            if (!Number.isNaN(n)) emit(n);
          }}
          className="w-32"
          placeholder={config.presets && config.presets.length ? 'Custom' : 'Value'}
        />
        {config.unit && <span className="text-sm text-ink-500">{config.unit}</span>}
      </div>
    </div>
  );
}

function BooleanInput({ config, value, onChange, disabled }: TypedProps<Extract<CriterionConfig, { valueType: 'boolean' }>>) {
  const yes: CriteriaValue = { valueType: 'boolean', criteriaName: config.name, value: true };
  const no: CriteriaValue = { valueType: 'boolean', criteriaName: config.name, value: false };
  const isYes = value?.valueType === 'boolean' && value.value === true;
  const isNo = value?.valueType === 'boolean' && value.value === false;

  return (
    <div
      className="inline-flex p-1 rounded-lg border border-cream-300 bg-cream-100"
      role="radiogroup"
      aria-label={config.name}
    >
      <button
        type="button"
        role="radio"
        aria-checked={isYes}
        disabled={disabled}
        onClick={() => onChange(yes)}
        className={cn(
          'px-4 h-8 rounded-md text-sm transition',
          isYes
            ? 'bg-cream-50 shadow-softer text-ink-650'
            : 'text-ink-600 hover:text-ink-650',
        )}
      >
        Yes
      </button>
      <button
        type="button"
        role="radio"
        aria-checked={isNo}
        disabled={disabled}
        onClick={() => onChange(no)}
        className={cn(
          'px-4 h-8 rounded-md text-sm transition',
          isNo
            ? 'bg-cream-50 shadow-softer text-ink-650'
            : 'text-ink-600 hover:text-ink-650',
        )}
      >
        No
      </button>
    </div>
  );
}

// Re-export for convenience so call sites don't need to know the path.
export { criteriaValuesEqual };
