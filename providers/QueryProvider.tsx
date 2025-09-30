// React Query provider setup
// This component wraps the entire app to provide React Query functionality
import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

// Query Client
const queryClient = new QueryClient();

interface QueryProviderProps {
  children: React.ReactNode;
}

// Query provider component that wraps the app
export const QueryProvider = ({ children }: QueryProviderProps) => {
  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
};

export { queryClient };
