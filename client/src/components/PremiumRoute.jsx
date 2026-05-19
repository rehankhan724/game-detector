import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import UpgradePrompt from './UpgradePrompt';

export default function PremiumRoute({ children }) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          height: '50vh',
          fontSize: '18px',
          color: '#666',
          flexDirection: 'column',
          gap: '20px',
        }}
      >
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
        <span>Checking subscription...</span>
      </div>
    );
  }

  if (user?.is_premium) {
    return children;
  }

  return <UpgradePrompt />;
}
