import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import { useAuth } from '../hooks/useAuth';

interface PaymentMethod {
  id: string;
  cardNumber: string;
  expiryDate: string;
  cardName: string;
  isDefault: boolean;
  lastUsed: string;
}

interface UserProfile {
  paymentMethods: PaymentMethod[];
  defaultAddress?: {
    address: string;
    city: string;
    state: string;
    zipCode: string;
  };
}

interface UserProfileState {
  profile: UserProfile | null;
  loading: boolean;
}

type UserProfileAction =
  | { type: 'SET_PROFILE'; payload: UserProfile }
  | { type: 'ADD_PAYMENT_METHOD'; payload: PaymentMethod }
  | { type: 'UPDATE_PAYMENT_METHOD'; payload: { id: string; updates: Partial<PaymentMethod> } }
  | { type: 'REMOVE_PAYMENT_METHOD'; payload: string }
  | { type: 'SET_DEFAULT_PAYMENT_METHOD'; payload: string }
  | { type: 'SET_DEFAULT_ADDRESS'; payload: UserProfile['defaultAddress'] }
  | { type: 'SET_LOADING'; payload: boolean };

const UserProfileContext = createContext<{
  state: UserProfileState;
  dispatch: React.Dispatch<UserProfileAction>;
  loadProfile: () => void;
  saveProfile: (profile: UserProfile) => void;
} | null>(null);

const userProfileReducer = (state: UserProfileState, action: UserProfileAction): UserProfileState => {
  switch (action.type) {
    case 'SET_PROFILE':
      return { ...state, profile: action.payload, loading: false };
    
    case 'ADD_PAYMENT_METHOD':
      if (!state.profile) return state;
      return {
        ...state,
        profile: {
          ...state.profile,
          paymentMethods: [...state.profile.paymentMethods, action.payload]
        }
      };
    
    case 'UPDATE_PAYMENT_METHOD':
      if (!state.profile) return state;
      return {
        ...state,
        profile: {
          ...state.profile,
          paymentMethods: state.profile.paymentMethods.map(pm =>
            pm.id === action.payload.id
              ? { ...pm, ...action.payload.updates }
              : pm
          )
        }
      };
    
    case 'REMOVE_PAYMENT_METHOD':
      if (!state.profile) return state;
      return {
        ...state,
        profile: {
          ...state.profile,
          paymentMethods: state.profile.paymentMethods.filter(pm => pm.id !== action.payload)
        }
      };
    
    case 'SET_DEFAULT_PAYMENT_METHOD':
      if (!state.profile) return state;
      return {
        ...state,
        profile: {
          ...state.profile,
          paymentMethods: state.profile.paymentMethods.map(pm => ({
            ...pm,
            isDefault: pm.id === action.payload
          }))
        }
      };
    
    case 'SET_DEFAULT_ADDRESS':
      if (!state.profile) return state;
      return {
        ...state,
        profile: {
          ...state.profile,
          defaultAddress: action.payload
        }
      };
    
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    
    default:
      return state;
  }
};

export const UserProfileProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { state: authState } = useAuth();
  const [state, dispatch] = useReducer(userProfileReducer, {
    profile: null,
    loading: true
  });

  const loadProfile = () => {
    if (!authState.isAuthenticated || !authState.user?.email) {
      dispatch({ type: 'SET_LOADING', payload: false });
      return;
    }

    try {
      const storedProfile = localStorage.getItem(`userProfile_${authState.user.email}`);
      if (storedProfile) {
        const profile = JSON.parse(storedProfile);
        dispatch({ type: 'SET_PROFILE', payload: profile });
      } else {
        dispatch({ type: 'SET_PROFILE', payload: { paymentMethods: [] } });
      }
    } catch (error) {
      console.error('Error loading user profile:', error);
      dispatch({ type: 'SET_PROFILE', payload: { paymentMethods: [] } });
    }
  };

  const saveProfile = (profile: UserProfile) => {
    if (!authState.isAuthenticated || !authState.user?.email) return;
    
    try {
      localStorage.setItem(`userProfile_${authState.user.email}`, JSON.stringify(profile));
      dispatch({ type: 'SET_PROFILE', payload: profile });
    } catch (error) {
      console.error('Error saving user profile:', error);
    }
  };

  // Load profile when user changes
  React.useEffect(() => {
    loadProfile();
  }, [authState.isAuthenticated, authState.user?.email]);

  return (
    <UserProfileContext.Provider value={{ state, dispatch, loadProfile, saveProfile }}>
      {children}
    </UserProfileContext.Provider>
  );
};

export const useUserProfile = () => {
  const context = useContext(UserProfileContext);
  if (!context) {
    throw new Error('useUserProfile must be used within a UserProfileProvider');
  }
  return context;
};
