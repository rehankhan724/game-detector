import { useId } from 'react';
import { Listbox, ListboxButton, ListboxOption, ListboxOptions } from '@headlessui/react';
import { Check, ChevronDown } from 'lucide-react';

export default function GamerListbox({ label, options, value, onChange, placeholder, error, disabled }) {
  const id = useId();
  const btnId = `${id}-listbox-btn`;
  const selectedLabel = options.find((o) => o.value === value)?.label;

  return (
    <div className="flex flex-col gap-2 w-full min-w-0">
      <label htmlFor={btnId} className="text-sm text-gray-400 font-medium ml-1">
        {label}
      </label>
      <Listbox value={value === '' ? undefined : value} onChange={onChange} disabled={disabled}>
        <div className="relative">
          <ListboxButton
            id={btnId}
            className={[
              'gamer-select-trigger group w-full flex items-center justify-between gap-2 text-left',
              error ? 'border-red-500/80 ring-1 ring-red-500/40' : '',
            ]
              .filter(Boolean)
              .join(' ')}
          >
            <span className={`truncate ${!selectedLabel ? 'text-gray-500' : ''}`}>
              {selectedLabel ?? placeholder}
            </span>
            <ChevronDown
              className="h-5 w-5 shrink-0 text-gray-400 transition-transform duration-200 group-aria-[expanded=true]:rotate-180"
              aria-hidden
            />
          </ListboxButton>

          <ListboxOptions
            modal={false}
            anchor="bottom start"
            transition
            className={[
              'gamer-dropdown-panel z-50 w-[var(--button-width)] max-h-60 overflow-auto p-1',
              'origin-top transition duration-200 ease-out',
              'data-[closed]:scale-95 data-[closed]:opacity-0',
            ].join(' ')}
          >
            {options.map((opt) => (
              <ListboxOption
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
              </ListboxOption>
            ))}
          </ListboxOptions>
        </div>
      </Listbox>
      {error ? <span className="text-red-400 text-xs ml-1 font-medium">{error}</span> : null}
    </div>
  );
}
