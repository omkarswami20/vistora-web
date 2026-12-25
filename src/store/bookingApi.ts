import { propertyApi } from './propertyApi';
import type { Booking, Guide, Message, Review, Trip } from '../types/booking.types';

export const bookingApi = propertyApi
  .enhanceEndpoints({ addTagTypes: ['Bookings', 'Trip', 'Messages'] })
  .injectEndpoints({
    endpoints: (builder) => ({
      // The user id is part of the cache key, so one account never sees another's trips.
      getBookings: builder.query<{ bookings: Booking[] }, { userId: number; as: 'guest' | 'host' }>({
        query: ({ as }) => ({ url: '/bookings', params: { as } }),
        providesTags: ['Bookings'],
      }),
      getTrip: builder.query<Trip, { id: string; userId: number }>({
        query: ({ id }) => `/bookings/${id}`,
        providesTags: ['Trip'],
      }),
      getMessages: builder.query<{ messages: Message[] }, { id: number; userId: number }>({
        query: ({ id }) => `/bookings/${id}/messages`,
        providesTags: ['Messages'],
      }),
      sendMessage: builder.mutation<{ message: Message }, { id: number; body: string }>({
        query: ({ id, body }) => ({ url: `/bookings/${id}/messages`, method: 'POST', body: { body } }),
        invalidatesTags: ['Messages'],
      }),
      pay: builder.mutation<unknown, number>({
        query: (id) => ({ url: `/bookings/${id}/pay`, method: 'POST' }),
        invalidatesTags: ['Trip', 'Bookings'],
      }),
      addReview: builder.mutation<{ review: Review }, { id: number; rating: number; comment: string }>({
        query: ({ id, ...body }) => ({ url: `/bookings/${id}/review`, method: 'POST', body }),
        invalidatesTags: ['Trip', 'Properties'],
      }),
      replyToReview: builder.mutation<{ review: Review }, { id: number; reply: string }>({
        query: ({ id, reply }) => ({ url: `/bookings/${id}/review/reply`, method: 'POST', body: { reply } }),
        invalidatesTags: ['Trip', 'Properties'],
      }),
      getGuide: builder.query<{ guide: Guide | null }, number>({
        query: (propertyId) => `/bookings/guides/${propertyId}`,
        providesTags: ['Trip'],
      }),
      saveGuide: builder.mutation<{ guide: Guide }, { propertyId: number } & Partial<Guide>>({
        query: ({ propertyId, ...body }) => ({ url: `/bookings/guides/${propertyId}`, method: 'PUT', body }),
        invalidatesTags: ['Trip'],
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
        invalidatesTags: ['Bookings', 'Trip', 'Properties'],
      }),
    }),
  });

export const {
  useGetBookingsQuery,
  useCreateBookingMutation,
  useActOnBookingMutation,
  useGetTripQuery,
  useGetMessagesQuery,
  useSendMessageMutation,
  usePayMutation,
  useAddReviewMutation,
  useReplyToReviewMutation,
  useGetGuideQuery,
  useSaveGuideMutation,
} = bookingApi;
