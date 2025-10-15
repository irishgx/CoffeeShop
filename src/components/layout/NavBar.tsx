import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTheme } from '../../hooks/useTheme';
import { useAuth } from '../../hooks/useAuth';
import { useHasRole } from '../../hooks/useHasRole';
import { Sun, Moon, Menu, X, ShoppingCart, ChevronDown, Coffee, LogIn, LogOut, User, LayoutDashboard, Key, ShoppingBag, Clock, CupSoda } from 'lucide-react';
import CartButton from '../cart/CartButton';
import PasswordChangeModal from '../PasswordChangeModal';
import { Button } from '../ui/Button';

// Analytics helper function
declare global {
  interface Window {
    analytics?: {
      track: (event: string, properties?: Record<string, any>) => void;
    };
  }
}

const trackEvent = (event: string, properties?: Record<string, any>) => {
  if (typeof window !== 'undefined' && window.analytics) {
    window.analytics.track(event, properties);
  }
};

const capitalizeFirstLetter = (str: string | undefined) => {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
};

const getDisplayName = (user: { firstName?: string; lastName?: string; email?: string } | null | undefined) => {
  if (!user) return 'User';
  if (user.firstName && user.lastName) {
    return `${user.firstName} ${user.lastName}`;
  }
  if (user.firstName) {
    return user.firstName;
  }
  if (user.email) {
    const name = user.email.split('@')[0];
    return capitalizeFirstLetter(name);
  }
  return 'User';
};

const NavBar = () => {
  const { theme, toggleTheme } = useTheme();
  const { state: authState, logout } = useAuth();
  const hasOwnerRole = useHasRole(['owner']);
  const hasEmployeeRole = useHasRole(['employee', 'owner']);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [companyDropdownOpen, setCompanyDropdownOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const userDropdownRef = useRef<HTMLDivElement>(null);
  const companyButtonRef = useRef<HTMLButtonElement>(null);
  const userButtonRef = useRef<HTMLButtonElement>(null);
  
  // Focus first item when dropdowns open
  useEffect(() => {
    if (companyDropdownOpen && dropdownRef.current) {
      const firstItem = dropdownRef.current.querySelector('[role="menuitem"]') as HTMLElement | null;
      firstItem?.focus();
    }
  }, [companyDropdownOpen]);

  useEffect(() => {
    if (userDropdownOpen && userDropdownRef.current) {
      const firstItem = userDropdownRef.current.querySelector('[role="menuitem"]') as HTMLElement | null;
      firstItem?.focus();
    }
  }, [userDropdownOpen]);

  const handleRovingKeyDown = (
    event: React.KeyboardEvent<HTMLElement>,
    closeMenu: () => void,
    focusButton: () => void
  ) => {
    const container = event.currentTarget as HTMLElement;
    const items = Array.from(container.querySelectorAll<HTMLElement>('[role="menuitem"]'));
    if (items.length === 0) return;
    const currentIndex = items.findIndex((el) => el === document.activeElement);

    switch (event.key) {
      case 'ArrowDown': {
        event.preventDefault();
        const next = currentIndex >= 0 ? (currentIndex + 1) % items.length : 0;
        items[next].focus();
        break;
      }
      case 'ArrowUp': {
        event.preventDefault();
        const prev = currentIndex >= 0 ? (currentIndex - 1 + items.length) % items.length : items.length - 1;
        items[prev].focus();
        break;
      }
      case 'Home': {
        event.preventDefault();
        items[0].focus();
        break;
      }
      case 'End': {
        event.preventDefault();
        items[items.length - 1].focus();
        break;
      }
      case 'Escape': {
        event.preventDefault();
        closeMenu();
        focusButton();
        break;
      }
      default:
        break;
    }
  };

  const location = useLocation();
  const currentPath = location.pathname;

  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setCompanyDropdownOpen(false);
      }
      if (userDropdownRef.current && !userDropdownRef.current.contains(event.target as Node)) {
        setUserDropdownOpen(false);
      }
    };
    
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setCompanyDropdownOpen(false);
        setUserDropdownOpen(false);
        setMobileMenuOpen(false);
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const navLinkClasses = (isActive: boolean) =>
    `px-2.5 py-2 rounded-lg text-base font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:ring-offset-2 focus-visible:outline-none ${
      isActive
        ? 'bg-primary/10 text-primary-600 dark:bg-primary/20 dark:text-primary-400'
        : 'text-muted-foreground'
    } hover:bg-primary/10 hover:text-primary-600 dark:hover:bg-primary/20 dark:hover:text-primary-400`;

  const handleCompanyDropdownKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      setCompanyDropdownOpen(!companyDropdownOpen);
    }
  };

  const handleUserDropdownKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      setUserDropdownOpen(!userDropdownOpen);
    }
  };

  const handleOrderNowClick = () => {
    trackEvent('order_now_click');
  };

  const handleSignInClick = () => {
    trackEvent('signin_click');
  };

  const dropdownItemClasses =
    'flex items-center w-full px-3 py-2 text-sm text-muted-foreground hover:bg-primary/10 dark:hover:bg-primary/20 hover:text-primary-600 dark:hover:text-primary-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:ring-offset-2 transition-colors rounded-md no-underline hover:no-underline';

  const isCompanyActive =
    currentPath.startsWith('/about') ||
    currentPath.startsWith('/blog') ||
    currentPath.startsWith('/contact') ||
    currentPath.startsWith('/calendar');

  const mobileLinkClasses = (isActive: boolean) =>
    `flex items-center px-4 py-3 rounded-lg text-base font-semibold transition-colors no-underline hover:no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:ring-offset-2 ${
      isActive
        ? 'bg-primary/10 text-primary-600 dark:bg-primary/20 dark:text-primary-400'
        : 'text-muted-foreground hover:text-primary-600 dark:hover:text-primary-400 hover:bg-primary/10 dark:hover:bg-primary/10'
    }`;

  return (
    <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md shadow-sm">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center space-x-4 sm:space-x-8">
            <Link to="/" className="group flex items-center space-x-2 no-underline hover:no-underline logo-container">
              <div className="relative flex items-center">
                <Coffee
                  className="h-6 w-6 sm:h-7 sm:w-7 mr-1 sm:mr-2 text-muted-foreground transform-gpu motion-safe:transition-transform duration-300 ease-in-out will-change-transform group-hover:-translate-y-1 group-hover:scale-105 group-hover:text-primary"
                  style={{ willChange: 'transform' }}
                  aria-hidden="true"
                />
                <div className="flex flex-col leading-tight">
                  <span className="logo-text text-sm sm:text-base md:text-lg lg:text-xl font-extrabold tracking-tight text-foreground group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors duration-200">
                    <span className="logo-full-text">Uncharted Grounds</span>
                    <span className="logo-short-text">Uncharted</span>
                  </span>
                  <span className="logo-subtitle text-xs uppercase tracking-widest font-semibold text-muted-foreground">
                    <span className="logo-full-subtitle">Coffee Co.</span>
                    <span className="logo-short-subtitle">Coffee</span>
                  </span>
                </div>
              </div>
            </Link>
          </div>

          <div className="hidden md:flex items-center space-x-2">
            {/* Main Navigation */}
            <div className="flex items-center space-x-2">
              <div
                className="relative py-4 -my-4"
                ref={dropdownRef}
                onMouseEnter={() => setCompanyDropdownOpen(true)}
                onMouseLeave={() => setCompanyDropdownOpen(false)}
              >
                <button
                  ref={companyButtonRef}
                  onClick={() => setCompanyDropdownOpen(!companyDropdownOpen)}
                  onKeyDown={handleCompanyDropdownKeyDown}
                  className={`group flex items-center no-underline hover:no-underline ${navLinkClasses(isCompanyActive)}`}
                  aria-expanded={companyDropdownOpen}
                  aria-haspopup="true"
                  aria-controls="company-menu"
                >
                  Company
                  <ChevronDown aria-hidden="true" className={`h-4 w-4 ml-1 transition-transform transition-opacity duration-200 ease-out transform-gpu will-change-transform opacity-80 group-hover:opacity-100 motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-out ${companyDropdownOpen ? 'rotate-45 scale-110' : 'rotate-0 scale-100'} motion-reduce:rotate-0 motion-reduce:scale-100`} />
                </button>
                {companyDropdownOpen && (
                  <div
                    className="absolute left-0 mt-2 w-max rounded-lg shadow-lg bg-card ring-1 ring-border transition-all duration-150 origin-top animate-in fade-in zoom-in-95"
                    role="menu"
                    id="company-menu"
                    ref={dropdownRef}
                    onKeyDown={(e) => handleRovingKeyDown(e, () => setCompanyDropdownOpen(false), () => companyButtonRef.current?.focus())}
                  >
                    <div className="py-1 space-y-1 p-1">
                      <Link to="/about" className={dropdownItemClasses} role="menuitem" onClick={() => setCompanyDropdownOpen(false)}>About Us</Link>
                      <Link to="/blog" className={dropdownItemClasses} role="menuitem" onClick={() => setCompanyDropdownOpen(false)}>Blog</Link>
                      <Link to="/contact" className={dropdownItemClasses} role="menuitem" onClick={() => setCompanyDropdownOpen(false)}>Contact</Link>
                      <Link to="/calendar" className={dropdownItemClasses} role="menuitem" onClick={() => setCompanyDropdownOpen(false)}>Calendar</Link>
                    </div>
                  </div>
                )}
              </div>

              <Link to="/events" className={`no-underline hover:no-underline ${navLinkClasses(currentPath === '/events')}`}>Events</Link>

              <Button
                to="/menu"
                onClick={handleOrderNowClick}
                className="group px-6 py-2.5 text-base font-bold shadow-md hover:shadow-lg transform hover:scale-[1.03] hover:-translate-y-0.5 active:scale-[0.98]"
              >
                <CupSoda className="w-4 h-4 mr-2 text-primary-foreground transition-all duration-300 group-hover:scale-110 group-hover:-translate-y-1 group-hover:text-amber-300 motion-reduce:group-hover:scale-100 motion-reduce:group-hover:translate-y-0" />
                <span>Order Now</span>
              </Button>
            </div>

            {/* Visual Separator */}
            <div className="h-6 w-px bg-muted-foreground/30 mx-3" />

            {/* User Actions Section */}
            <div className="flex items-center space-x-2">
              {/* Cart */}
              <div className="relative">
                <CartButton />
              </div>

              {/* User Menu */}
              {authState.isAuthenticated ? (
                <div
                  className="relative py-4 -my-4"
                  ref={userDropdownRef}
                  onMouseEnter={() => setUserDropdownOpen(true)}
                  onMouseLeave={() => setUserDropdownOpen(false)}
                >
                  <button
                    ref={userButtonRef}
                    onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                    onKeyDown={handleUserDropdownKeyDown}
                    className="group flex items-center p-2 rounded-lg text-base font-medium text-muted-foreground hover:text-foreground hover:bg-muted/50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-ring transition-colors"
                    aria-expanded={userDropdownOpen}
                    aria-haspopup="true"
                    aria-controls="user-menu"
                  >
                    <User className="h-5 w-5" />
                    <span className="ml-2 text-base font-medium hidden lg:block">{getDisplayName(authState.user)}</span>
                    <ChevronDown aria-hidden="true" className={`h-4 w-4 ml-1 transition-transform transition-opacity duration-200 ease-out transform-gpu will-change-transform opacity-80 group-hover:opacity-100 motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-out ${userDropdownOpen ? 'rotate-45 scale-110' : 'rotate-0 scale-100'} motion-reduce:rotate-0 motion-reduce:scale-100`} />
                  </button>
                  {userDropdownOpen && (
                    <div
                      className="absolute right-0 mt-2 w-56 rounded-lg shadow-lg bg-card ring-1 ring-border transition-all duration-150 origin-top animate-in fade-in zoom-in-95 overflow-hidden"
                      id="user-menu"
                      role="menu"
                      ref={userDropdownRef}
                      onKeyDown={(e) => handleRovingKeyDown(e, () => setUserDropdownOpen(false), () => userButtonRef.current?.focus())}
                    >
                      <div className="py-1.5">
                        <div className="px-4 py-2.5 border-b border-border">
                          <div className="text-sm font-medium text-card-foreground truncate">{getDisplayName(authState.user)}</div>
                          <div className="text-xs text-muted-foreground">{authState.user?.role}</div>
                        </div>
                        <div className="p-1">
                          {hasOwnerRole && (
                            <Link to="/company-dashboard" className={dropdownItemClasses} onClick={() => setUserDropdownOpen(false)}>
                              <LayoutDashboard className="h-4 w-4 mr-2" /> Company Dashboard
                            </Link>
                          )}
                          {hasEmployeeRole && !hasOwnerRole && (
                            <Link to="/employee-dashboard" className={dropdownItemClasses} onClick={() => setUserDropdownOpen(false)}>
                              <LayoutDashboard className="h-4 w-4 mr-2" /> Employee Dashboard
                            </Link>
                          )}
                          <Link to="/track-order" className={dropdownItemClasses} onClick={() => setUserDropdownOpen(false)}>
                            <Clock className="h-4 w-4 mr-2" /> Track Order
                          </Link>
                          <button
                            onClick={() => {
                              setPasswordModalOpen(true);
                              setUserDropdownOpen(false);
                            }}
                            className={dropdownItemClasses}
                          >
                            <Key className="h-4 w-4 mr-2" /> Change Password
                          </button>
                        </div>
                        <div className="border-t border-border mt-1 pt-1 p-1">
                          <button onClick={logout} className={`${dropdownItemClasses} w-full`}>
                            <LogOut className="h-4 w-4 mr-2" /> Sign out
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <Button to="/login" variant="ghost" size="sm" onClick={handleSignInClick} className="text-muted-foreground hover:text-foreground">
                  Sign In
                </Button>
              )}

              {/* Theme Toggle */}
              <Button
                onClick={toggleTheme}
                variant="ghost"
                size="sm"
                className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/50"
                aria-label="Toggle theme"
              >
                {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
              </Button>
            </div>
          </div>

          <div className="flex items-center space-x-2 md:hidden">
            <CartButton />
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="p-2 sm:p-3 rounded-lg text-muted-foreground hover:bg-muted"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-controls="mobile-menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="h-5 w-5 sm:h-6 sm:w-6" /> : <Menu className="h-5 w-5 sm:h-6 sm:w-6" />}
            </Button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden fixed inset-x-0 top-16 bg-background/95 backdrop-blur-md shadow-lg border-t border-border max-h-[calc(100vh-4rem)] overflow-y-auto" id="mobile-menu">
            <div className="pt-3 pb-4 space-y-2 px-4">
              <Link to="/about" className={mobileLinkClasses(currentPath === '/about')} onClick={() => setMobileMenuOpen(false)}>About Us</Link>
              <Link to="/blog" className={mobileLinkClasses(currentPath === '/blog')} onClick={() => setMobileMenuOpen(false)}>Blog</Link>
              <Link to="/events" className={mobileLinkClasses(currentPath === '/events')} onClick={() => setMobileMenuOpen(false)}>Events</Link>
              <Link to="/contact" className={mobileLinkClasses(currentPath === '/contact')} onClick={() => setMobileMenuOpen(false)}>Contact</Link>
              <Link to="/calendar" className={mobileLinkClasses(currentPath === '/calendar')} onClick={() => setMobileMenuOpen(false)}>Calendar</Link>
              
              {/* Prominent Order Now Button for Mobile */}
              <div className="py-2">
                <Link
                  to="/menu"
                  onClick={() => {
                    handleOrderNowClick();
                    setMobileMenuOpen(false);
                  }}
                  className="group inline-flex items-center justify-center w-full px-6 py-3 rounded-lg text-base font-bold text-primary-foreground bg-primary hover:bg-primary/90 active:bg-primary/95 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 transition-all duration-200 no-underline shadow-md hover:shadow-lg transform hover:scale-[1.03] hover:-translate-y-0.5 active:scale-[0.98]"
                >
                  <CupSoda className="w-5 h-5 mr-2 text-primary-foreground transition-all duration-300 group-hover:scale-110 group-hover:-translate-y-1 group-hover:text-amber-300 motion-reduce:group-hover:scale-100 motion-reduce:group-hover:translate-y-0" />
                  <span>Order Now</span>
                </Link>
              </div>
              <div className="border-t border-border my-3" />
              {authState.isAuthenticated ? (
                <>
                  {hasOwnerRole && (
                    <Link to="/company-dashboard" className={mobileLinkClasses(currentPath === '/company-dashboard')} onClick={() => setMobileMenuOpen(false)}>
                      <LayoutDashboard className="h-5 w-5 mr-2" /> Company Dashboard
                    </Link>
                  )}
                  {hasEmployeeRole && !hasOwnerRole && (
                    <Link to="/employee-dashboard" className={mobileLinkClasses(currentPath === '/employee-dashboard')} onClick={() => setMobileMenuOpen(false)}>
                      <LayoutDashboard className="h-5 w-5 mr-2" /> Employee Dashboard
                    </Link>
                  )}
                  <button onClick={logout} className={`${mobileLinkClasses(false)} w-full`}>
                    <LogOut className="h-5 w-5 mr-2" /> Logout
                  </button>
                </>
              ) : (
                <Link to="/login" className={`${mobileLinkClasses(false)}`} onClick={() => setMobileMenuOpen(false)}>
                  Sign In
                </Link>
              )}
              <div className="border-t border-border my-3" />
              <button onClick={toggleTheme} className={`${mobileLinkClasses(false)} w-full`}>
                {theme === 'dark' ? <Sun className="h-5 w-5 mr-2" /> : <Moon className="h-5 w-5 mr-2" />}
                {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
              </button>
            </div>
          </div>
        )}
      </nav>

      {/* Password Change Modal */}
      <PasswordChangeModal
        isOpen={passwordModalOpen}
        onClose={() => setPasswordModalOpen(false)}
      />
    </header>
  );
};

export default NavBar;