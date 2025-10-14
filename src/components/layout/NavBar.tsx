import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTheme } from '../../hooks/useTheme';
import { useAuth } from '../../hooks/useAuth';
import { useHasRole } from '../../hooks/useHasRole';
import { Sun, Moon, Menu, X, ShoppingCart, ChevronDown, Coffee, LogIn, LogOut, User, LayoutDashboard, Key } from 'lucide-react';
import CartButton from '../cart/CartButton';
import PasswordChangeModal from '../PasswordChangeModal';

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
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const navLinkClasses = (isActive: boolean) =>
    `px-2.5 py-2 rounded-lg text-base font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:ring-offset-2 focus-visible:outline-none ${
      isActive
        ? 'bg-primary/10 text-primary-600 dark:bg-primary/20 dark:text-primary-400'
        : 'text-muted-foreground'
    } hover:bg-primary/10 hover:text-primary-600 dark:hover:bg-primary/20 dark:hover:text-primary-400`;

  const dropdownItemClasses =
    'flex items-center w-full px-3 py-2 text-sm text-muted-foreground hover:bg-primary/10 dark:hover:bg-primary/20 hover:text-primary-600 dark:hover:text-primary-400 transition-colors rounded-md no-underline hover:no-underline';

  const isCompanyActive =
    currentPath.startsWith('/about') ||
    currentPath.startsWith('/blog') ||
    currentPath.startsWith('/contact') ||
    currentPath.startsWith('/calendar');

  const mobileLinkClasses = (isActive: boolean) =>
    `flex items-center px-4 py-3 rounded-lg text-base font-medium transition-colors no-underline hover:no-underline ${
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

          <div className="hidden md:flex items-center">
            {/* Main Navigation */}
            <div className="flex items-center space-x-1">
              <div
                className="relative py-4 -my-4"
                ref={dropdownRef}
                onMouseEnter={() => setCompanyDropdownOpen(true)}
                onMouseLeave={() => setCompanyDropdownOpen(false)}
              >
                <button
                  onClick={() => setCompanyDropdownOpen(!companyDropdownOpen)}
                  className={`flex items-center no-underline hover:no-underline ${navLinkClasses(isCompanyActive)}`}
                  aria-expanded={companyDropdownOpen}
                  aria-haspopup="true"
                >
                  Company
                  <ChevronDown className={`h-4 w-4 ml-1 transition-transform duration-200 ${companyDropdownOpen ? 'rotate-180' : 'rotate-0'}`} />
                </button>
                {companyDropdownOpen && (
                  <div
                    className="absolute left-0 mt-2 w-max rounded-lg shadow-lg bg-card ring-1 ring-border transition-all duration-150 origin-top animate-in fade-in zoom-in-95"
                    role="menu"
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

              <Link
                to="/menu"
                className={`no-underline hover:no-underline ${navLinkClasses(currentPath === '/menu')}`}
              >
                Order Now
              </Link>
            </div>

            {/* Visual Separator */}
            <div className="h-6 w-px bg-border mx-6" />

            {/* User Actions Section */}
            <div className="flex items-center space-x-3">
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
                    onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                    className="flex items-center p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-ring transition-colors"
                    aria-expanded={userDropdownOpen}
                  >
                    <User className="h-5 w-5" />
                    <span className="ml-2 text-sm font-medium hidden lg:block">{getDisplayName(authState.user)}</span>
                    <ChevronDown className={`h-4 w-4 ml-1 transition-transform duration-200 ${userDropdownOpen ? 'rotate-180' : 'rotate-0'}`} />
                  </button>
                  {userDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-56 rounded-lg shadow-lg bg-card ring-1 ring-border transition-all duration-150 origin-top animate-in fade-in zoom-in-95 overflow-hidden">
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
                <Link
                  to="/login"
                  className="group inline-flex items-center justify-center px-4 py-2 rounded-lg text-sm font-medium text-primary-foreground bg-primary hover:bg-primary/90 active:bg-primary/95 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 transition-all duration-200 no-underline shadow-sm"
                >
                  <LogIn className="w-4 h-4 mr-2 text-primary-foreground transition-transform duration-300 group-hover:translate-x-1 group-hover:text-amber-300" />
                  <span>Sign In</span>
                </Link>
              )}

              {/* Theme Toggle */}
              <button
                onClick={toggleTheme}
                className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-ring transition-colors"
                aria-label="Toggle theme"
              >
                {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
              </button>
            </div>
          </div>

          <div className="flex items-center space-x-1 sm:space-x-2 md:hidden">
            <CartButton />
            <button
              type="button"
              className="p-2 sm:p-3 rounded-lg text-muted-foreground hover:bg-muted focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-ring"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            >
              {mobileMenuOpen ? <X className="h-5 w-5 sm:h-6 sm:w-6" /> : <Menu className="h-5 w-5 sm:h-6 sm:w-6" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden fixed inset-x-0 top-16 bg-background/95 backdrop-blur-md shadow-lg border-t border-border max-h-[calc(100vh-4rem)] overflow-y-auto">
            <div className="pt-2 pb-3 space-y-1 px-4">
              <Link to="/about" className={mobileLinkClasses(currentPath === '/about')} onClick={() => setMobileMenuOpen(false)}>About Us</Link>
              <Link to="/blog" className={mobileLinkClasses(currentPath === '/blog')} onClick={() => setMobileMenuOpen(false)}>Blog</Link>
              <Link to="/events" className={mobileLinkClasses(currentPath === '/events')} onClick={() => setMobileMenuOpen(false)}>Events</Link>
              <Link to="/contact" className={mobileLinkClasses(currentPath === '/contact')} onClick={() => setMobileMenuOpen(false)}>Contact</Link>
              <Link to="/calendar" className={mobileLinkClasses(currentPath === '/calendar')} onClick={() => setMobileMenuOpen(false)}>Calendar</Link>
              <div className="border-t border-border my-2" />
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
                <Link to="/login" className={mobileLinkClasses(false)} onClick={() => setMobileMenuOpen(false)}>
                  <LogIn className="h-5 w-5 mr-2" /> Login
                </Link>
              )}
              <div className="border-t border-border my-2" />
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