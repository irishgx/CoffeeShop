// src/pages/ResetPasswordPage.tsx
import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import TextInput from '../components/ui/forms/TextInput';
import PasswordInput from '../components/ui/forms/PasswordInput';

const resetPasswordSchema = z.object({
  email: z.string().email({ message: "Invalid email address" }),
  token: z.string().min(1, { message: "Token is required" }),
  newPassword: z.string()
    .min(8, { message: "Password must be at least 8 characters" })
    .regex(/[A-Z]/, { message: "Password must contain at least one uppercase letter" })
    .regex(/[a-z]/, { message: "Password must contain at least one lowercase letter" })
    .regex(/[0-9]/, { message: "Password must contain at least one number" })
    .regex(/[^a-zA-Z0-9]/, { message: "Password must contain at least one special character" }),
  confirmNewPassword: z.string().min(1, { message: "Confirm new password is required" }),
}).refine((data) => data.newPassword === data.confirmNewPassword, {
  message: "Passwords don't match",
  path: ["confirmNewPassword"],
});

type ResetPasswordFormInputs = z.infer<typeof resetPasswordSchema>;

const ResetPasswordPage: React.FC = () => {
  const { resetPassword, state } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [message, setMessage] = useState<string | null>(null);

  const { register, handleSubmit, formState: { errors }, setValue } = useForm<ResetPasswordFormInputs>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      email: searchParams.get('email') || '',
      token: searchParams.get('token') || '',
    }
  });

  // Pre-fill email and token from URL params
  useEffect(() => {
    setValue('email', searchParams.get('email') || '');
    setValue('token', searchParams.get('token') || '');
  }, [searchParams, setValue]);

  const onSubmit = async (data: ResetPasswordFormInputs) => {
    setMessage(null);
    try {
      const responseMessage = await resetPassword(data.email, data.token, data.newPassword);
      setMessage(responseMessage + ' Redirecting to login...');
      setTimeout(() => navigate('/login'), 3000);
    } catch {
      // Error message is already set in authState.error by useAuth
    }
  };

  if (state.isLoading) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-background p-4">
      <div className="w-full max-w-md">
        <div className="bg-card p-8 rounded-2xl shadow-lg">
          <h2 className="text-center text-2xl font-bold text-card-foreground mb-2">Reset your password</h2>
          <p className="text-center text-muted-foreground mb-6">
            Enter your new password below.
          </p>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <TextInput<ResetPasswordFormInputs>
              label="Email address"
              name="email"
              type="email"
              autoComplete="email"
              register={register}
              error={errors.email}
              readOnly
              placeholder="Email address"
            />
            <TextInput<ResetPasswordFormInputs>
              label="Reset Token"
              name="token"
              type="text"
              autoComplete="off"
              register={register}
              error={errors.token}
              readOnly
              placeholder="Reset Token"
            />
            <PasswordInput<ResetPasswordFormInputs>
              label="New Password"
              name="newPassword"
              autoComplete="new-password"
              register={register}
              error={errors.newPassword}
              placeholder="Enter your new password"
            />
            <PasswordInput<ResetPasswordFormInputs>
              label="Confirm New Password"
              name="confirmNewPassword"
              autoComplete="new-password"
              register={register}
              error={errors.confirmNewPassword}
              placeholder="Confirm your new password"
            />

            {message && (
              <div className="bg-green-500/10 text-green-500 text-sm font-medium p-3 rounded-md">
                {message}
              </div>
            )}

            {state.error && (
              <div className="bg-red-500/10 text-red-500 text-sm font-medium p-3 rounded-md">
                {state.error}
              </div>
            )}

            <button type="submit" className="w-full bg-primary text-primary-foreground font-semibold py-2.5 rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50" disabled={state.isLoading}>
              {state.isLoading ? (
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  <span className="ml-2">Resetting...</span>
                </div>
              ) : 'Reset Password'}
            </button>
          </form>
          <div className="text-center mt-4">
            <Link to="/login" className="text-sm font-medium text-primary hover:underline">
              Back to Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResetPasswordPage;
