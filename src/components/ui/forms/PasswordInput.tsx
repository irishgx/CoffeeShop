// src/components/ui/forms/PasswordInput.tsx
import { useState } from 'react';
import type { UseFormRegister, FieldValues, FieldError, FieldPath } from 'react-hook-form';
import { Eye, EyeOff } from 'lucide-react';
import { Form, InputGroup, Button } from 'react-bootstrap';

interface PasswordInputProps<TFieldValues extends FieldValues> {
  label: string;
  name: FieldPath<TFieldValues>;
  register: UseFormRegister<TFieldValues>;
  error?: FieldError;
  placeholder?: string;
  className?: string;
  autoComplete?: string;
}

const PasswordInput = <TFieldValues extends FieldValues>({
  label,
  name,
  register,
  error,
  placeholder,
  className,
  autoComplete,
}: PasswordInputProps<TFieldValues>) => {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <Form.Group controlId={name} className="mb-3">
      <Form.Label className="sr-only">{label}</Form.Label>
      <InputGroup>
        <Form.Control
          type={showPassword ? 'text' : 'password'}
          placeholder={placeholder || label}
          {...register(name)}
          isInvalid={!!error}
          className={className}
          autoComplete={autoComplete}
        />
        <Button
          variant="outline-secondary"
          onClick={() => setShowPassword(!showPassword)}
          aria-label={showPassword ? 'Hide password' : 'Show password'}
        >
          {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
        </Button>
        <Form.Control.Feedback type="invalid">
          {error?.message}
        </Form.Control.Feedback>
      </InputGroup>
    </Form.Group>
  );
};

export default PasswordInput;