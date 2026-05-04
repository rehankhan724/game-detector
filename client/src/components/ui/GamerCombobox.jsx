import { useEffect, useId, useMemo, useState } from 'react';
import {
  Combobox,
  ComboboxButton,
  ComboboxInput,
  ComboboxOption,
  ComboboxOptions,
} from '@headlessui/react';
import { Check, ChevronsUpDown } from 'lucide-react';

export default function GamerCombobox({ label, options, value, onChange, placeholder, error, disabled }) {
  const id = useId();
  const inputId = `${id}-combo`;
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (value) setQuery('');
  }, [value]);

  const filtered = useMemo(() => {
    if (query === '') return options;
    const q = query.toLowerCase();
    return options.filter((o) => o.label.toLowerCase().includes(q));
  }, [options, query]);

  return (
    <div className="flex flex-col gap-2 w-full min-w-0">
      <label htmlFor={inputId} className="text-sm text-gray-400 font-medium ml-1">
        {label}
      </label>
      <Combobox
        value={value === '' ? null : value}
        onChange={(v) => {
          onChange(v ?? '');
          setQuery('');
        }}
        disabled={disabled}
        nullable
      >
        <div className="relative">
          <div
            className={[
              'gamer-combo-wrap flex items-stretch rounded-xl border border-white/10 bg-black/40',
              'focus-within:ring-2 focus-within:ring-primary focus-within:border-primary/60',
              'focus-within:shadow-[0_0_20px_rgba(59,130,246,0.25)]',
              error ? 'ring-2 ring-red-500/50 border-red-500/50' : '',
            ]
              .filter(Boolean)
              .join(' ')}
          >
            <ComboboxInput
              id={inputId}
              className="gamer-combo-input min-w-0 flex-1 border-0 bg-transparent py-3 pl-4 pr-2 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:ring-0 rounded-xl"
              displayValue={(item) => {
                if (item != null && item !== '') {
                  return options.find((o) => o.value === item)?.label ?? String(item);
                }
                return query;
              }}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={placeholder}
              autoComplete="off"
            />
            <ComboboxButton type="button" className="flex items-center px-2 text-gray-400 hover:text-cyan-300 transition-colors">
              <ChevronsUpDown className="h-5 w-5 shrink-0" aria-hidden />
            </ComboboxButton>
          </div>

          <ComboboxOptions
            modal={false}
            anchor="bottom start"
            transition
            className={[
              'gamer-dropdown-panel z-50 mt-1 max-h-60 w-full min-w-0 overflow-auto p-1',
              'origin-top transition duration-200 ease-out',
              'data-[closed]:scale-95 data-[closed]:opacity-0',
            ].join(' ')}
          >
            {filtered.length === 0 ? (
              <div className="gamer-dropdown-option cursor-default rounded-lg px-3 py-2.5 text-sm text-gray-500">
                No matches. Try another search.
              </div>
            ) : (
              filtered.map((opt) => (
                <ComboboxOption
                  key={opt.value}
                  value={opt.value}
                  className={({ focus, selected }) =>
                    [
                      'gamer-dropdown-option cursor-pointer rounded-lg px-3 py-2.5 text-sm text-gray-100',
                      focus ? 'gamer-dropdown-option-active' : '',
                      selected ? 'text-cyan-300 font-semibold' : '',
                    ].join(' ')
                  }
                >
                  {({ selected }) => (
                    <span className="flex items-center justify-between gap-2">
                      <span>{opt.label}</span>
                      {selected ? <Check className="h-4 w-4 text-accent shrink-0" aria-hidden /> : null}
                    </span>
                  )}
                </ComboboxOption>
              ))
            )}
          </ComboboxOptions>
        </div>
      </Combobox>
      {error ? <span className="text-red-400 text-xs ml-1 font-medium">{error}</span> : null}
    </div>
  );
}
