import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Plus, Minus, ShoppingCart } from 'lucide-react';
import { useCart } from '../../hooks/useCart';

const Cart: React.FC = () => {
  const navigate = useNavigate();
  const { state, dispatch, cartTotal } = useCart();
  const { items, isOpen } = state;

  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    // Focus close button on open
    closeButtonRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        dispatch({ type: 'TOGGLE_CART' });
      }

      if (e.key === 'Tab' && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'
        );
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (!first || !last) return;
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          (last as HTMLElement).focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          (first as HTMLElement).focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, dispatch]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <div className="absolute inset-0 bg-black/50" onClick={() => dispatch({ type: 'TOGGLE_CART' })} />
      
      <div className="fixed inset-y-0 right-0 flex max-w-full pl-10">
        <div className="w-screen max-w-md" role="dialog" aria-modal="true" aria-labelledby="cart-title" ref={dialogRef}>
          <div className="flex h-full flex-col bg-card shadow-xl">
            <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-6">
              <div className="flex items-center justify-between border-b border-border pb-4">
                <h2 id="cart-title" className="text-xl font-semibold text-card-foreground">Your Cart</h2>
                <button
                  type="button"
                  onClick={() => dispatch({ type: 'TOGGLE_CART' })}
                  className="rounded-full p-2 text-muted-foreground hover:bg-muted hover:text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 transition-colors duration-200"
                  aria-label="Close cart"
                  ref={closeButtonRef}
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              <div className="mt-8">
                {items.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12">
                    <ShoppingCart className="h-12 w-12 text-muted-foreground" />
                    <h3 className="mt-2 text-sm font-medium text-card-foreground">Your cart is empty</h3>
                    <p className="mt-1 text-sm text-muted-foreground">Start adding some items to your cart</p>
                    <div className="mt-6">
                      <button
                        type="button"
                        onClick={() => dispatch({ type: 'TOGGLE_CART' })}
                        className="inline-flex items-center justify-center px-4 py-2 text-sm font-medium rounded-lg text-primary-foreground bg-primary hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-ring transition-colors duration-200"
                      >
                        Continue Shopping
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flow-root">
                    <ul className="-my-6 divide-y divide-border">
                      {items.map((item) => (
                        <li key={item.id} className="flex py-6">
                          <div className="h-24 w-24 flex-shrink-0 overflow-hidden rounded-md border border-border">
                            {item.image ? (
                              <img
                                src={item.image}
                                alt={item.name}
                                className="h-full w-full object-cover object-center"
                              />
                            ) : (
                              <div className="h-full w-full bg-muted flex items-center justify-center">
                                <ShoppingCart className="h-8 w-8 text-muted-foreground" />
                              </div>
                            )}
                          </div>

                          <div className="ml-4 flex flex-1 flex-col">
                            <div>
                              <div className="flex justify-between text-base font-medium text-card-foreground">
                                <h3>{item.name}</h3>
                                <p className="ml-4">${item.price.toFixed(2)}</p>
                              </div>
                            </div>
                            <div className="flex flex-1 items-end justify-between text-sm">
                              <div className="mt-2 flex flex-col space-y-2 sm:flex-row sm:items-center sm:space-x-4 sm:space-y-0">
                                <div className="flex items-center space-x-2">
                                  <button
                                    onClick={() => dispatch({ type: 'UPDATE_QUANTITY', payload: { id: item.id, quantity: Math.max(1, item.quantity - 1) } })}
                                    className="inline-flex items-center justify-center h-8 w-8 p-0 rounded-full border border-border bg-card text-foreground hover:bg-muted focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-ring transition-colors duration-200"
                                    aria-label="Decrease quantity"
                                  >
                                    <Minus className="h-3 w-3" />
                                  </button>
                                  <span className="w-8 text-center text-sm font-medium text-card-foreground">{item.quantity}</span>
                                  <button
                                    onClick={() => dispatch({ type: 'UPDATE_QUANTITY', payload: { id: item.id, quantity: item.quantity + 1 } })}
                                    className="inline-flex items-center justify-center h-8 w-8 p-0 rounded-full border border-border bg-card text-foreground hover:bg-muted focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-ring transition-colors duration-200"
                                    aria-label="Increase quantity"
                                  >
                                    <Plus className="h-3 w-3" />
                                  </button>
                                </div>
                                <button
                                  onClick={() => dispatch({ type: 'REMOVE_ITEM', payload: item.id })}
                                  className="text-sm font-medium text-red-600 hover:text-red-800 hover:underline dark:text-red-400 dark:hover:text-red-300 transition-colors duration-200"
                                >
                                  Remove
                                </button>
                              </div>
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>

            {items.length > 0 && (
              <div className="border-t border-border px-4 py-6 sm:px-6">
                <div className="flex justify-between text-base font-medium text-card-foreground">
                  <p>Subtotal</p>
                  <p>${cartTotal.toFixed(2)}</p>
                </div>
                <p className="mt-0.5 text-sm text-muted-foreground">
                  Shipping and taxes calculated at checkout.
                </p>
                <div className="mt-6">
                  <button
                    onClick={() => {
                      dispatch({ type: 'TOGGLE_CART' });
                      // Wait briefly for drawer close transition before navigating
                      setTimeout(() => navigate('/checkout'), 150);
                    }}
                    className="group w-full inline-flex items-center justify-center px-5 py-2.5 rounded-lg text-sm font-semibold text-primary-foreground bg-primary hover:bg-primary/90 active:bg-primary/95 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 transition-all duration-200 shadow-md"
                  >
                    <ShoppingCart className="h-5 w-5 mr-2 text-primary-foreground transition-transform duration-300 ease-in-out group-hover:-rotate-[18deg] group-hover:scale-110 group-hover:text-amber-300" />
                    <span>Proceed to Checkout</span>
                  </button>
                </div>
                <div className="mt-4 flex justify-center text-center text-sm text-muted-foreground">
                  <p>
                    or{' '}
                    <button
                      type="button"
                      onClick={() => dispatch({ type: 'TOGGLE_CART' })}
                      className="inline-flex items-center text-primary hover:text-primary/90 dark:text-primary-400 dark:hover:text-primary-300 transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 rounded font-medium"
                    >
                      Continue Shopping
                      <svg className="ml-1 w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                      </svg>
                    </button>
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
