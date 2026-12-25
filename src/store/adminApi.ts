import { propertyApi } from './propertyApi';
import type { User } from '../types/auth.types';

export type AdminUser = User & { is_suspended: boolean };

export interface AdminListing {
  id: number;
  title: string;
  location: string;
  price_per_night: string;
  is_active: boolean;
  admin_hidden: boolean;
  host_name: string;
  host_suspended: boolean;
}

export interface Stats {
  members: number;
  hosts: number;
  suspended: number;
  listings: number;
  hidden: number;
  pending_bookings: number;
  confirmed_bookings: number;
  booked_value: string;
}

export interface AuditEntry {
  id: number;
  action: string;
  target: string;
  actor_name: string | null;
  created_at: string;
}

export const adminApi = propertyApi
  .enhanceEndpoints({ addTagTypes: ['Admin'] })
  .injectEndpoints({
    endpoints: (builder) => ({
      getStats: builder.query<{ stats: Stats }, void>({
        query: () => '/admin/stats',
        providesTags: ['Admin'],
      }),
      getUsers: builder.query<{ users: AdminUser[] }, { q?: string; role?: string }>({
        query: (params) => ({ url: '/admin/users', params }),
        providesTags: ['Admin'],
      }),
      getAdminListings: builder.query<{ properties: AdminListing[] }, { q?: string }>({
        query: (params) => ({ url: '/admin/properties', params }),
        providesTags: ['Admin'],
      }),
      getAudit: builder.query<{ entries: AuditEntry[] }, void>({
        query: () => '/admin/audit',
        providesTags: ['Admin'],
      }),
      setSuspension: builder.mutation<{ message: string }, { id: number; is_suspended: boolean }>({
        query: ({ id, is_suspended }) => ({
          url: `/admin/users/${id}/suspend`,
          method: 'PATCH',
          body: { is_suspended },
        }),
        invalidatesTags: ['Admin', 'Properties'],
      }),
      resetMpin: builder.mutation<{ message: string }, number>({
        query: (id) => ({ url: `/admin/users/${id}/reset-mpin`, method: 'POST' }),
        invalidatesTags: ['Admin'],
      }),
      setVisibility: builder.mutation<{ message: string }, { id: number; hidden: boolean }>({
        query: ({ id, hidden }) => ({
          url: `/admin/properties/${id}/visibility`,
          method: 'PATCH',
          body: { hidden },
        }),
        invalidatesTags: ['Admin', 'Properties'],
      }),
    }),
  });

export const {
  useGetStatsQuery,
  useGetUsersQuery,
  useGetAdminListingsQuery,
  useGetAuditQuery,
  useSetSuspensionMutation,
  useResetMpinMutation,
  useSetVisibilityMutation,
} = adminApi;
