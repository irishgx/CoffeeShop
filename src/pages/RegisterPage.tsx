// src/pages/RegisterPage.tsx
import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { UserPlus, Facebook, Twitter, Globe } from 'lucide-react';
import { FloatingInput } from '../components/ui/FloatingInput';
import { CheckboxInput } from '../components/ui/CheckboxInput';

const registerSchema = z.object({
  firstName: z.string().min(1, { message: "First name is required" }),
  lastName: z.string().min(1, { message: "Last name is required" }),
  email: z.string().email({ message: "Invalid email address" }),
  phoneNumber: z.string().min(10, { message: "Phone number must be at least 10 digits" }).optional().or(z.literal("")),
  password: z.string()
    .min(8, { message: "Password must be at least 8 characters" })
    .regex(/[A-Z]/, { message: "Password must contain at least one uppercase letter" })
    .regex(/[a-z]/, { message: "Password must contain at least one lowercase letter" })
    .regex(/[0-9]/, { message: "Password must contain at least one number" })
    .regex(/[^a-zA-Z0-9]/, { message: "Password must contain at least one special character" }),
  confirmPassword: z.string().min(1, { message: "Confirm password is required" }),
  agreeToTerms: z.boolean().refine(val => val === true, { message: "You must agree to the terms and conditions" }),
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

  // Handle redirect after successful registration
  useEffect(() => {
    if (state.isAuthenticated && state.user) {
      // Redirect based on user role
      if (state.user.role === 'customer') {
        navigate('/menu', { replace: true }); // Redirect customers to order page
      } else if (state.user.role === 'owner') {
        navigate('/company-dashboard', { replace: true }); // Redirect owners to dashboard
      } else if (state.user.role === 'employee' || state.user.role === 'barista' || state.user.role === 'roaster' || state.user.role === 'manager') {
        navigate('/employee-dashboard', { replace: true }); // Redirect employees to dashboard
      } else {
        navigate('/', { replace: true }); // Default redirect to home
      }
    }
  }, [state.isAuthenticated, state.user, navigate]);

  const onSubmit = async (data: RegisterFormInputs) => {
    try {
      await authRegister(data.email, data.password, data.firstName, data.lastName, data.phoneNumber || undefined);
      // The redirect will be handled by the useEffect above
    } catch (error) {
      console.error('Registration error:', error);
    }
  };

  return (
    <div className="relative min-h-screen flex items-start justify-center bg-background pt-24 pb-12 px-4 sm:px-6 lg:px-8">
      <div className="absolute inset-0 z-0">
        <img 
          src="/src/assets/images/coffeetrailer.jpg" 
          alt="Artisan coffee trailer background" 
          className="w-full h-full object-cover opacity-20" 
        />
        <div className="absolute inset-0 bg-background/80"></div>
      </div>
      <div className="relative z-10 max-w-md w-full space-y-8 p-10 bg-card rounded-2xl shadow-2xl">
        <div className="text-center">
          <h2 className="text-3xl font-extrabold text-card-foreground">
            Create your account
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Join us and start your coffee journey!
          </p>
        </div>

        <div className="flex gap-4">
          <button type="button" aria-label="Sign up with Facebook" className="group flex items-center justify-center w-full py-2.5 rounded-lg border border-input hover:bg-muted hover:border-muted-foreground/20 transition-all duration-200 shadow-sm">
            <Facebook className="w-5 h-5 mr-2 text-blue-600 transition-transform duration-300 ease-in-out group-hover:scale-110 group-hover:-rotate-12" />
            <span className="text-sm font-medium text-foreground">Facebook</span>
          </button>
          <button type="button" aria-label="Sign up with Twitter" className="group flex items-center justify-center w-full py-2.5 rounded-lg border border-input hover:bg-muted hover:border-muted-foreground/20 transition-all duration-200 shadow-sm">
            <Twitter className="w-5 h-5 mr-2 text-blue-400 transition-transform duration-300 ease-in-out group-hover:scale-110 group-hover:-rotate-12" />
            <span className="text-sm font-medium text-foreground">Twitter</span>
          </button>
          <button type="button" aria-label="Sign up with Google" className="group flex items-center justify-center w-full py-2.5 rounded-lg border border-input hover:bg-muted hover:border-muted-foreground/20 transition-all duration-200 shadow-sm">
            <Globe className="w-5 h-5 mr-2 text-red-500 transition-transform duration-300 ease-in-out group-hover:scale-110 group-hover:-rotate-12" />
            <span className="text-sm font-medium text-foreground">Google</span>
          </button>
        </div>

        <div className="relative">
          <div className="absolute inset-0 flex items-center" aria-hidden="true">
            <div className="w-full border-t border-border" />
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-2 bg-card text-muted-foreground">
              Or continue with
            </span>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FloatingInput
              label="First Name"
              id="rp-first-name"
              type="text"
              autoComplete="given-name"
              {...register('firstName')}
              error={errors.firstName}
            />
            <FloatingInput
              label="Last Name"
              id="rp-last-name"
              type="text"
              autoComplete="family-name"
              {...register('lastName')}
              error={errors.lastName}
            />
          </div>

          <FloatingInput
            label="Email"
            id="rp-email"
            type="email"
            autoComplete="email"
            {...register('email')}
            error={errors.email}
          />

          <FloatingInput
            label="Phone Number (Optional)"
            id="rp-phone"
            type="tel"
            autoComplete="tel"
            {...register('phoneNumber')}
            error={errors.phoneNumber}
          />

          <FloatingInput
            label="Password"
            id="rp-password"
            type="password"
            autoComplete="new-password"
            {...register('password')}
            error={errors.password}
          />

          <FloatingInput
            label="Confirm Password"
            id="rp-confirm-password"
            type="password"
            autoComplete="new-password"
            {...register('confirmPassword')}
            error={errors.confirmPassword}
          />

          <div className="flex items-center">
            <CheckboxInput
              label="I agree to the terms and conditions"
              {...register('agreeToTerms')}
              error={errors.agreeToTerms}
              className="h-4 w-4 text-primary focus:ring-ring border-input rounded"
              labelClassName="ml-2 block text-sm text-muted-foreground"
            />
          </div>

          {state.error && (
            <div className="rounded-md bg-destructive/10 p-3">
              <p className="text-sm font-medium text-destructive">{state.error}</p>
            </div>
          )}

          <div>
            <button
              disabled={state?.isLoading}
              className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-semibold rounded-lg text-primary-foreground bg-primary hover:bg-primary/90 active:bg-primary/95 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 transition-all duration-200 disabled:opacity-50 shadow-md"
            >
              {state?.isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-primary-foreground"></div>
                  <span className="ml-2">Creating account...</span>
                </>
              ) : (
                <>
                  <UserPlus className="h-5 w-5 mr-2 text-primary-foreground transition-transform duration-300 ease-in-out group-hover:-rotate-[18deg] group-hover:scale-110 group-hover:text-amber-300" />
                  <span>Create Account</span>
                </>
              )}
            </button>
          </div>
        </form>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-primary hover:underline">
            Sign in here
          </Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;