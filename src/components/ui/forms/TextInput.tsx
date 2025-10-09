// src/components/ui/forms/TextInput.tsx
import type { UseFormRegister, FieldValues, FieldError, FieldPath } from 'react-hook-form';
import { Form } from 'react-bootstrap';

interface TextInputProps<TFieldValues extends FieldValues> {
  label: string;
  name: FieldPath<TFieldValues>;
  register: UseFormRegister<TFieldValues>;
  error?: FieldError;
  placeholder?: string;
  type?: string;
  className?: string;
  autoComplete?: string;
  readOnly?: boolean;
}

const TextInput = <TFieldValues extends FieldValues>({
  label,
  name,
  register,
  error,
  placeholder,
  type = 'text',
  className,
  autoComplete,
  readOnly,
}: TextInputProps<TFieldValues>) => {
  return (
    <Form.Group controlId={name} className="mb-3">
      <Form.Label className="sr-only">{label}</Form.Label>
      <Form.Control
        type={type}
        placeholder={placeholder || label}
        {...register(name)}
        isInvalid={!!error}
        className={className}
        autoComplete={autoComplete}
        readOnly={readOnly}
      />
      <Form.Control.Feedback type="invalid">
        {error?.message}
      </Form.Control.Feedback>
    </Form.Group>
  );
};

export default TextInput;