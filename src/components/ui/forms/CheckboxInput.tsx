// src/components/ui/forms/CheckboxInput.tsx
import type { UseFormRegister, FieldValues, FieldError, FieldPath } from 'react-hook-form';
import { Form } from 'react-bootstrap';

interface CheckboxInputProps<TFieldValues extends FieldValues> {
  label: string;
  name: FieldPath<TFieldValues>;
  register: UseFormRegister<TFieldValues>;
  error?: FieldError;
  className?: string;
}

const CheckboxInput = <TFieldValues extends FieldValues>({
  label,
  name,
  register,
  error,
  className,
}: CheckboxInputProps<TFieldValues>) => {
  return (
    <Form.Group controlId={name} className="mb-3">
      <Form.Check
        type="checkbox"
        label={label}
        {...register(name)}
        isInvalid={!!error}
        className={className}
      />
      <Form.Control.Feedback type="invalid">
        {error?.message}
      </Form.Control.Feedback>
    </Form.Group>
  );
};

export default CheckboxInput;