// src/pages/ForgotPasswordPage.tsx
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import TextInput from '../components/ui/forms/TextInput';

const forgotPasswordSchema = z.object({
  email: z.string().email({ message: "Invalid email address" }),
});

type ForgotPasswordFormInputs = z.infer<typeof forgotPasswordSchema>;

const ForgotPasswordPage: React.FC = () => {
  const { requestPasswordReset, state } = useAuth();
  const [message, setMessage] = useState<string | null>(null);

  const { register, handleSubmit, formState: { errors } } = useForm<ForgotPasswordFormInputs>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const onSubmit = async (data: ForgotPasswordFormInputs) => {
    setMessage(null);
    try {
      const responseMessage = await requestPasswordReset(data.email);
      setMessage(responseMessage);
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
          <h2 className="text-center text-2xl font-bold text-card-foreground mb-2">Forgot your password?</h2>
          <p className="text-center text-muted-foreground mb-6">
            Enter your email address and we'll send you a link to reset your password.
          </p>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <TextInput<ForgotPasswordFormInputs>
              label="Email address"
              name="email"
              type="email"
              autoComplete="email"
              register={register}
              error={errors.email}
              placeholder="Enter your email"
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
                  <span className="ml-2">Sending...</span>
                </div>
              ) : 'Send Reset Link'}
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

export default ForgotPasswordPage;
