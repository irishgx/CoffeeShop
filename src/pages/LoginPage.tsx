import React, { useContext, useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { AuthContext, type AuthContextType } from '@/context/AuthContext.def';
import { LogIn, Facebook, Twitter, Globe } from 'lucide-react';
import { FloatingInput } from '@/components/ui/FloatingInput';
import { CheckboxInput } from '@/components/ui/CheckboxInput';

const loginSchema = z.object({
  email: z.string().email({ message: 'Valid email is required' }),
  password: z.string().min(1, { message: 'Password is required' }),
  rememberMe: z.boolean().default(false)
}) satisfies z.ZodType<{
  email: string;
  password: string;
  rememberMe: boolean;
}>;

type LoginFormInputs = z.infer<typeof loginSchema>;

interface LocationState {
  from: {
    pathname: string;
  };
}

const LoginPage: React.FC = () => {
  const { login, state } = useContext(AuthContext) as AuthContextType;
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState('');

  const { register, handleSubmit, formState: { errors } } = useForm<LoginFormInputs>({
    resolver: zodResolver(loginSchema) as any, // Type assertion to handle the resolver type
    defaultValues: { email: '', password: '', rememberMe: false },
  });

  const from = (location.state as LocationState)?.from?.pathname || '/';

  // Scroll to top on page load
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
  }, []);

  // Handle redirect after successful login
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
        navigate(from, { replace: true }); // Default redirect
      }
    }
  }, [state.isAuthenticated, state.user, navigate, from]);

  const onSubmit: SubmitHandler<LoginFormInputs> = async (data) => {
    setError('');
    try {
      await login(data.email, data.password, !!data.rememberMe);
      // The redirect will be handled by the useEffect above
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message || 'Sign in failed. Check your credentials.');
      } else {
        setError('An unknown error occurred.');
      }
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
            Sign in to your account
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Welcome back, get your next order ready!
          </p>
        </div>

        <div className="flex gap-4">
          <button type="button" aria-label="Sign in with Facebook" className="group flex items-center justify-center w-full py-2.5 rounded-lg border border-input hover:bg-muted hover:border-muted-foreground/20 transition-all duration-200 shadow-sm">
            <Facebook className="w-5 h-5 mr-2 text-blue-600 transition-transform duration-300 ease-in-out group-hover:scale-110 group-hover:-rotate-12" />
            <span className="text-sm font-medium text-foreground">Facebook</span>
          </button>
          <button type="button" aria-label="Sign in with Twitter" className="group flex items-center justify-center w-full py-2.5 rounded-lg border border-input hover:bg-muted hover:border-muted-foreground/20 transition-all duration-200 shadow-sm">
            <Twitter className="w-5 h-5 mr-2 text-blue-400 transition-transform duration-300 ease-in-out group-hover:scale-110 group-hover:-rotate-12" />
            <span className="text-sm font-medium text-foreground">Twitter</span>
          </button>
          <button type="button" aria-label="Sign in with Google" className="group flex items-center justify-center w-full py-2.5 rounded-lg border border-input hover:bg-muted hover:border-muted-foreground/20 transition-all duration-200 shadow-sm">
            <Globe className="w-5 h-5 mr-2 text-red-500 transition-transform duration-300 ease-in-out group-hover:scale-110 group-hover:-rotate-12" />
            <span className="text-sm font-medium text-foreground">Google</span>
          </button>
        </div>

        <div className="relative">
          <div className="absolute inset-0 flex items-center" aria-hidden="true">
            <div className="w-full border-t border-border" />
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-2 bg-transparent text-muted-foreground">
              Or continue with
            </span>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <FloatingInput
            label="Email"
            id="lp-email"
            type="email"
            autoComplete="email"
            {...register('email')}
            error={errors.email}
          />

          <FloatingInput
            label="Password"
            id="lp-password"
            type="password"
            autoComplete="current-password"
            {...register('password')}
            error={errors.password}
          />

          <div className="flex items-center justify-between">
            <CheckboxInput
              label="Remember me"
              {...register('rememberMe')}
              error={errors.rememberMe}
              className="h-4 w-4 text-primary focus:ring-ring border-input rounded"
              labelClassName="ml-2 block text-sm text-muted-foreground"
            />
            <Link to="/forgot-password" className="text-sm font-medium text-primary hover:underline">
              Forgot password?
            </Link>
          </div>

          {error && (
            <div className="rounded-md bg-destructive/10 p-3">
              <p className="text-sm font-medium text-destructive">{error}</p>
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
                  <span className="ml-2">Signing in...</span>
                </>
              ) : (
                <>
                  <LogIn className="h-5 w-5 mr-2 text-primary-foreground transition-transform duration-300 group-hover:translate-x-1 group-hover:text-amber-300" />
                  <span>Sign In</span>
                </>
              )}
            </button>
          </div>
        </form>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Don't have an account?{' '}
          <Link to="/register" state={{ from: location.state as LocationState }} className="font-medium text-primary hover:underline">
            Create a free account
          </Link>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;