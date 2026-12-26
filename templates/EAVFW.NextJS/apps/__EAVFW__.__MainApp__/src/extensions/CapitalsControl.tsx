import { useEav } from '@eavfw/core';
import type { CustomControlProps } from '@eavfw/core';

/** A text field that writes in capitals, e.g. for a registration number. */
export function CapitalsControl({ value, onChange, ...props }: CustomControlProps) {
  const { kit } = useEav();
  return (
    <kit.TextField
      {...props}
      value={typeof value === 'string' ? value : null}
      onChange={(text) => onChange(text?.toUpperCase() ?? null)}
    />
  );
}
