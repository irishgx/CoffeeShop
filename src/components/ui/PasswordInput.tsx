import { useState } from 'react';
import type { FieldError } from 'react-hook-form';
import { Eye, EyeOff } from 'lucide-react';

type PasswordInputProps = {
  label: string;
  name: string;
  placeholder?: string;
  error?: FieldError;
  className?: string;
  [key: string]: unknown;
};

export function PasswordInput({
  label,
  name,
  placeholder,
  error,
  className = '',
  ...props
}: PasswordInputProps) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className={`mb-4 ${className}`}>
      {label && (
        <label htmlFor={name} className="block text-sm font-medium text-muted-foreground mb-1">
          {label}
        </label>
      )}
      <div className="relative">
        <input
          id={name}
          name={name}
          type={showPassword ? 'text' : 'password'}
          placeholder={placeholder}
          className={`w-full px-3 py-2 pr-10 border bg-background text-foreground ${
            error ? 'border-red-500' : 'border-input'
          } rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-ring focus:border-ring ${
            props.disabled ? 'opacity-50 cursor-not-allowed' : ''
          }`}
          {...props}
        />
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="absolute inset-y-0 right-0 pr-3 flex items-center text-muted-foreground hover:text-foreground"
          aria-label={showPassword ? 'Hide password' : 'Show password'}
        >
          {showPassword ? (
            <EyeOff className="h-5 w-5" />
          ) : (
            <Eye className="h-5 w-5" />
          )}
        </button>
      </div>
      {error && (
        <p className="mt-1 text-sm text-red-600 dark:text-red-400">{error.message}</p>
      )}
    </div>
  );
}
