import React from 'react';
import { Toaster } from 'sonner';

export const ToastProvider: React.FC = () => {
  return (
    <Toaster
      position="top-right"
      richColors
      closeButton
      toastOptions={{
        style: {
          borderRadius: '10px',
          fontFamily: 'var(--font-sans)',
        },
      }}
    />
  );
};
