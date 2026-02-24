'use client';

import { usePathname } from 'next/navigation';
import { Layout } from '@/components/layout/main-layout';

export default function AppLayoutWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  
  // Exclude public routes from the main layout if necessary
  const isPublicRoute = pathname.startsWith('/design/');

  if (isPublicRoute) {
    return <>{children}</>;
  }

  return <Layout>{children}</Layout>;
}
