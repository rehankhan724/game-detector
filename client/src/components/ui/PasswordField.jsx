import { useId, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { getPasswordStrength } from '../../utils/passwordRules';

const strengthClass = {
  weak: 'text-red-400 bg-red-500/20',
  medium: 'text-amber-300 bg-amber-500/20',
  strong: 'text-emerald-400 bg-emerald-500/20',
};

const strengthLabel = {
  weak: 'Weak',
  medium: 'Medium',
  strong: 'Strong',
};

export default function PasswordField({
  label,
  value,
  onChange,
  placeholder = 'â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢',
  id: idProp,
  name,
  autoComplete,
  showStrength = false,
  showValidationHints = false,
  className = '',
}) {
  const rid = useId();
  const id = idProp ?? `pw-${rid}`;
  const [visible, setVisible] = useState(false);
  const strength = showStrength ? getPasswordStrength(value) : null;
  const showErrors = showValidationHints && value.length > 0 && (value.length < 6 || !/\d/.test(value));

  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      <label htmlFor={id} className="text-sm text-gray-400 font-medium ml-1">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          name={name}
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          className={`glass-input w-full rounded-xl pr-12 ${showErrors ? 'border-red-500/80 ring-1 ring-red-500/30' : ''}`}
          placeholder={placeholder}
          autoComplete={
            autoComplete ?? (showValidationHints ? 'new-password' : 'current-password')
          }
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-gray-400 hover:text-cyan-400 transition-colors rounded-lg"
          aria-label={visible ? 'Hide password' : 'Show password'}
        >
          {visible ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
        </button>
      </div>
      {showStrength && strength ? (
        <div className="flex items-center gap-2 ml-1">
          <span className="text-xs text-gray-500">Strength:</span>
          <span
            className={`text-xs font-semibold px-2 py-0.5 rounded-md capitalize ${strengthClass[strength]}`}
          >
            {strengthLabel[strength]}
          </span>
        </div>
      ) : null}
      {showValidationHints && showErrors ? (
        <ul className="text-xs text-red-400/90 ml-1 space-y-0.5 list-disc list-inside">
          {value.length < 6 ? <li>Use at least 6 characters</li> : null}
          {!/\d/.test(value) ? <li>Include at least one number</li> : null}
        </ul>
      ) : null}
    </div>
  );
}
