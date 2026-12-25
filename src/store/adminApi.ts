import { authApi } from './authApi';
import type { User } from '../types/auth.types';

export const adminApi = authApi.injectEndpoints({
  endpoints: (builder) => ({
    setSuspension: builder.mutation<
      { message: string; user: User & { is_suspended: boolean } },
      { id: number; is_suspended: boolean }
    >({
      query: ({ id, is_suspended }) => ({
        url: `/admin/users/${id}/suspend`,
        method: 'PATCH',
        body: { is_suspended },
      }),
    }),
  }),
});

export const { useSetSuspensionMutation } = adminApi;
