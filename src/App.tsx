import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ParallaxProvider } from 'react-scroll-parallax';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import ThemeProvider from './context/ThemeProvider';
import { CartProvider } from './context/CartContext';
import { AuthProvider } from './context/AuthContext';
import { UserProfileProvider } from './context/UserProfileContext';
import NavBar from './components/layout/NavBar';
import Footer from './components/layout/Footer';
import LoadingSpinner from './components/ui/LoadingSpinner';
import Cart from './components/cart/Cart';
import ProtectedRoute from './components/ProtectedRoute';
import ErrorBoundary from './components/ErrorBoundary';
import { initializeUserData } from './utils/userMigration';
import './utils/userDebug'; // Load debug utilities in development
import { Elements } from '@stripe/react-stripe-js';
import { getStripe } from './lib/stripe';

// Create a client
const queryClient = new QueryClient();

// Lazy load page components
const Home = lazy(() => import('./pages/Home'));
const Menu = lazy(() => import('./pages/Menu'));
const About = lazy(() => import('./pages/About'));
const Contact = lazy(() => import('./pages/Contact'));
const Events = lazy(() => import('./pages/Events'));
const EventsCalendar = lazy(() => import('./pages/EventsCalendar'));
const Blog = lazy(() => import('./pages/Blog'));
const NotFound = lazy(() => import('./pages/NotFound'));
const RegisterPage = lazy(() => import('./pages/RegisterPage'));
const ForgotPasswordPage = lazy(() => import('./pages/ForgotPasswordPage'));
const ResetPasswordPage = lazy(() => import('./pages/ResetPasswordPage'));
const CompanyDashboard = lazy(() => import('./pages/Dashboard'));
const EmployeeDashboard = lazy(() => import('./pages/EmployeeDashboard'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const Checkout = lazy(() => import('./pages/Checkout'));
const OrderDetails = lazy(() => import('./pages/OrderDetails'));
const OrderConfirmation = lazy(() => import('./pages/OrderConfirmation'));
const TrackOrder = lazy(() => import('./pages/TrackOrder'));
const ManageEmployees = lazy(() => import('./components/ManageEmployees'));

// Add prefetching for better performance
const prefetchRoutes = () => {
  const routes = [
    import('./pages/Home'),
    import('./pages/Menu'),
    import('./pages/About'),
    import('./pages/Contact'),
    import('./pages/Events'),
    import('./pages/EventsCalendar'),
    import('./pages/Blog'),
    import('./pages/NotFound'),
    import('./pages/LoginPage'),
    import('./pages/RegisterPage'),
    import('./pages/ForgotPasswordPage'),
    import('./pages/ResetPasswordPage'),
    import('./pages/Dashboard'),
    import('./pages/EmployeeDashboard'),
    // removed: import('./pages/FullPageLogin'),
  ];
  
  // Start prefetching all routes
  routes.forEach(route => route.catch(() => null));
};

// Start prefetching after the initial render
// Temporarily disabled to debug loading issues
// if (typeof window !== 'undefined') {
//   setTimeout(prefetchRoutes, 2000);
// }

const App = () => {
  // Initialize user data on app startup
  useEffect(() => {
    initializeUserData();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <UserProfileProvider>
            <CartProvider>
              <ParallaxProvider>
              <Router>
                <div className="flex flex-col min-h-screen">
                  <NavBar />
                  <Cart />
                  <main className="flex-grow">
                    <Elements stripe={getStripe()}>
                      <Suspense fallback={<LoadingSpinner fullScreen />}>
                        <Routes>
                        <Route path="/" element={<Home />} />
                        <Route path="/menu" element={<Menu />} />
                        <Route path="/about" element={<About />} />
                        <Route path="/contact" element={<Contact />} />
                        <Route path="/events" element={<Events />} />
                        <Route path="/calendar" element={<EventsCalendar />} />
                        <Route path="/blog" element={<Blog />} />
                        <Route path="/login" element={<LoginPage />} />
                        <Route path="/register" element={<RegisterPage />} />
                        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                        <Route path="/reset-password" element={<ResetPasswordPage />} />
                        <Route path="/checkout" element={<Checkout />} />
                        <Route path="/order/:orderId" element={<OrderDetails />} />
                        <Route path="/order/confirmation/:orderId" element={<OrderConfirmation />} />
                        <Route path="/track-order" element={<TrackOrder />} />
                        <Route
                          path="/company-dashboard"
                          element={
                            <ProtectedRoute requiredRole="owner">
                              <ErrorBoundary>
                                <CompanyDashboard />
                              </ErrorBoundary>
                            </ProtectedRoute>
                          }
                        />
                        <Route
                          path="/owner/*"
                          element={
                            <ProtectedRoute requiredRole="owner">
                              <ErrorBoundary>
                                <CompanyDashboard />
                              </ErrorBoundary>
                            </ProtectedRoute>
                          }
                        />
                        <Route
                          path="/employee-dashboard"
                          element={
                            <ProtectedRoute requiredRole={['employee', 'manager', 'barista', 'roaster']}>
                              <EmployeeDashboard />
                            </ProtectedRoute>
                          }
                        />
                        <Route
                          path="/manage-employees"
                          element={
                            <ProtectedRoute requiredRole="owner">
                              <ManageEmployees />
                            </ProtectedRoute>
                          }
                        />
                        <Route path="*" element={<NotFound />} />
                      </Routes>
                    </Suspense>
                    </Elements>
                  </main>
                  <Footer />
                </div>
              </Router>
              </ParallaxProvider>
            </CartProvider>
          </UserProfileProvider>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
};

export default App;
