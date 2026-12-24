import { authApi } from './authApi';
import type { Amenity, NewProperty, Property, PropertyDraft } from '../types/property.types';

// Injected into authApi so these requests reuse its token header and silent refresh.
export const propertyApi = authApi
  .enhanceEndpoints({ addTagTypes: ['MyProperties'] })
  .injectEndpoints({
    endpoints: (builder) => ({
      getAmenities: builder.query<{ amenities: Amenity[] }, void>({
        query: () => '/properties/amenities',
      }),
      // The host id is the cache key, so one account never sees another's cached listings.
      getMyProperties: builder.query<{ count: number; properties: Property[] }, number>({
        query: () => '/properties/my-properties',
        providesTags: ['MyProperties'],
      }),
      generateDescription: builder.mutation<{ description: string }, PropertyDraft>({
        query: (body) => ({ url: '/properties/generate-description', method: 'POST', body }),
      }),
      createProperty: builder.mutation<{ property: Property }, NewProperty>({
        query: (body) => ({ url: '/properties', method: 'POST', body }),
        invalidatesTags: ['MyProperties'],
      }),
    }),
  });

export const {
  useGetAmenitiesQuery,
  useGetMyPropertiesQuery,
  useGenerateDescriptionMutation,
  useCreatePropertyMutation,
} = propertyApi;
