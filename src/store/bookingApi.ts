import { propertyApi } from './propertyApi';
import type { Booking } from '../types/booking.types';

export const bookingApi = propertyApi
  .enhanceEndpoints({ addTagTypes: ['Bookings'] })
  .injectEndpoints({
    endpoints: (builder) => ({
      // The user id is the cache key, so one account never sees another's trips.
      getBookings: builder.query<{ bookings: Booking[] }, number>({
        query: () => '/bookings',
        providesTags: ['Bookings'],
      }),
      createBooking: builder.mutation<
        { booking: Booking },
        { property_id: number; check_in: string; check_out: string; guests: number }
      >({
        query: (body) => ({ url: '/bookings', method: 'POST', body }),
        invalidatesTags: ['Bookings'],
      }),
      actOnBooking: builder.mutation<
        { booking: Booking },
        { id: number; action: 'confirm' | 'reject' | 'cancel' }
      >({
        query: ({ id, action }) => ({ url: `/bookings/${id}`, method: 'PATCH', body: { action } }),
        // Confirming changes which dates are free.
        invalidatesTags: ['Bookings', 'Properties'],
      }),
    }),
  });

export const { useGetBookingsQuery, useCreateBookingMutation, useActOnBookingMutation } = bookingApi;
