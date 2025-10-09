// src/pages/RegisterPage.tsx
import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import TextInput from '../components/ui/forms/TextInput';
import PasswordInput from '../components/ui/forms/PasswordInput';

const registerSchema = z.object({
  username: z.string().min(1, { message: "Username is required" }),
  email: z.string().email({ message: "Invalid email address" }),
  password: z.string()
    .min(8, { message: "Password must be at least 8 characters" })
    .regex(/[A-Z]/, { message: "Password must contain at least one uppercase letter" })
    .regex(/[a-z]/, { message: "Password must contain at least one lowercase letter" })
    .regex(/[0-9]/, { message: "Password must contain at least one number" })
    .regex(/[^a-zA-Z0-9]/, { message: "Password must contain at least one special character" }),
  confirmPassword: z.string().min(1, { message: "Confirm password is required" }),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

type RegisterFormInputs = z.infer<typeof registerSchema>;

const RegisterPage: React.FC = () => {
  const { register: authRegister, state } = useAuth();
  const navigate = useNavigate();

  const { register, handleSubmit, formState: { errors } } = useForm<RegisterFormInputs>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterFormInputs) => {
    await authRegister(data.username, data.email, data.password);
    if (state.isAuthenticated) {
      navigate('/'); // Redirect to home or dashboard on successful registration
    }
  };

  if (state.isLoading) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-background p-4">
      <div className="w-full max-w-md">
        <div className="bg-card p-8 rounded-2xl shadow-lg">
          <h2 className="text-center text-2xl font-bold text-card-foreground mb-2">Create a new account</h2>
          <p className="text-center text-muted-foreground mb-6">
            Or <Link to="/login" className="text-primary hover:underline">sign in to your account</Link>
          </p>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <TextInput<RegisterFormInputs>
              label="Username"
              name="username"
              type="text"
              autoComplete="username"
              register={register}
              error={errors.username}
              placeholder="Enter your username"
            />
            <TextInput<RegisterFormInputs>
              label="Email address"
              name="email"
              type="email"
              autoComplete="email"
              register={register}
              error={errors.email}
              placeholder="Enter your email"
            />
            <PasswordInput<RegisterFormInputs>
              label="Password"
              name="password"
              autoComplete="new-password"
              register={register}
              error={errors.password}
              placeholder="Enter your password"
            />
            <PasswordInput<RegisterFormInputs>
              label="Confirm password"
              name="confirmPassword"
              autoComplete="new-password"
              register={register}
              error={errors.confirmPassword}
              placeholder="Confirm your password"
            />

            {state.error && (
              <div className="bg-red-500/10 text-red-500 text-sm font-medium p-3 rounded-md">
                {state.error}
              </div>
            )}

            <button type="submit" className="w-full bg-primary text-primary-foreground font-semibold py-2.5 rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50" disabled={state.isLoading}>
              {state.isLoading ? (
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  <span className="ml-2">Registering...</span>
                </div>
              ) : 'Register'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;