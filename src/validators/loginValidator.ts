// src/validators/loginValidator.ts
import * as yup from 'yup';

export const loginSchema = yup.object({
  emailOrUsername: yup.string().required('Email or Username is required'),
  password: yup.string().min(8, 'Password must be at least 8 characters').required('Password is required'),
  rememberMe: yup.boolean().default(false),
}).required();

export type LoginFormInputs = yup.InferType<typeof loginSchema>;
