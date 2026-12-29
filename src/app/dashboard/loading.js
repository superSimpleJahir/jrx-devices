'use client';

import { usePathname } from 'next/navigation';
import {
  AddProductSkeleton,
  ChangePasswordSkeleton,
  DashboardSkeleton,
  ExpensesSkeleton,
  NewSaleSkeleton,
  ProductDetailSkeleton,
  ProductsSkeleton,
  SalesSkeleton,
} from '@/components/skeletons';

const SKELETONS = {
  '/dashboard': DashboardSkeleton,
  '/dashboard/products': ProductsSkeleton,
  '/dashboard/products/add': AddProductSkeleton,
  '/dashboard/sales': SalesSkeleton,
  '/dashboard/sales/new': NewSaleSkeleton,
  '/dashboard/expenses': ExpensesSkeleton,
  '/dashboard/change-password': ChangePasswordSkeleton,
};

// This file is the loading boundary for every route under /dashboard, so it picks
// the skeleton by URL; otherwise all of them would show the overview's layout.
export default function DashboardLoading() {
  const pathname = usePathname();
  // The only route not in the map is /dashboard/products/[id]
  const Skeleton = SKELETONS[pathname] || ProductDetailSkeleton;
  return <Skeleton />;
}
