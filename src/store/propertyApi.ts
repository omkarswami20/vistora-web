import { authApi } from './authApi';
import type {
  Amenity,
  NewProperty,
  SearchArgs,
  PropertyDetails,
  PropertyDraft,
  PropertySummary,
} from '../types/property.types';

// Injected into authApi so these requests reuse its token header and silent refresh.
// Tags drive refetching: creating a listing invalidates both lists.
export const propertyApi = authApi
  .enhanceEndpoints({ addTagTypes: ['Properties', 'MyProperties'] })
  .injectEndpoints({
    endpoints: (builder) => ({
      getProperties: builder.query<{ total: number; properties: PropertySummary[] }, SearchArgs>({
        query: (params) => ({ url: '/properties', params }),
        providesTags: ['Properties'],
      }),
      getProperty: builder.query<{ property: PropertyDetails }, string>({
        query: (id) => `/properties/${encodeURIComponent(id)}`,
        providesTags: ['Properties'],
      }),
      getAmenities: builder.query<{ amenities: Amenity[] }, void>({
        query: () => '/properties/amenities',
      }),
      // The host id is the cache key, so one account never sees another's cached listings.
      getMyProperties: builder.query<{ count: number; properties: PropertySummary[] }, number>({
        query: () => '/properties/my-properties',
        providesTags: ['MyProperties'],
      }),
      generateDescription: builder.mutation<{ description: string }, PropertyDraft>({
        query: (body) => ({ url: '/properties/generate-description', method: 'POST', body }),
      }),
      updateProperty: builder.mutation<{ property: PropertyDetails }, { id: number } & Partial<NewProperty> & { is_active?: boolean }>({
        query: ({ id, ...body }) => ({ url: `/properties/${id}`, method: 'PATCH', body }),
        invalidatesTags: ['Properties', 'MyProperties'],
      }),
      deleteProperty: builder.mutation<{ message: string }, number>({
        query: (id) => ({ url: `/properties/${id}`, method: 'DELETE' }),
        invalidatesTags: ['Properties', 'MyProperties'],
      }),
      uploadPhoto: builder.mutation<{ url: string }, Blob>({
        query: (file) => ({
          url: '/properties/photos',
          method: 'POST',
          body: file,
          headers: { 'Content-Type': file.type },
        }),
      }),
      createProperty: builder.mutation<{ property: PropertyDetails }, NewProperty>({
        query: (body) => ({ url: '/properties', method: 'POST', body }),
        invalidatesTags: ['Properties', 'MyProperties'],
      }),
    }),
  });

export const {
  useGetPropertiesQuery,
  useGetPropertyQuery,
  useGetAmenitiesQuery,
  useGetMyPropertiesQuery,
  useGenerateDescriptionMutation,
  useCreatePropertyMutation,
  useUpdatePropertyMutation,
  useDeletePropertyMutation,
  useUploadPhotoMutation,
} = propertyApi;
