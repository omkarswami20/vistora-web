export interface Amenity {
  id: number;
  name: string;
}

export interface PropertyImage {
  id: number;
  url: string;
}

// A card in the public list and in "my listings".
export interface PropertySummary {
  id: number;
  title: string;
  location: string;
  price_per_night: string; // NUMERIC: the API sends a string to keep exact decimals
  max_guests: number;
  images: PropertyImage[];
  description?: string | null;
  is_active?: boolean;
  admin_hidden?: boolean;
  rating?: number | null;
  review_count?: number;
}

export interface PropertyDetails extends PropertySummary {
  description: string | null;
  amenities: Amenity[];
  host_name: string;
  booked?: { check_in: string; check_out: string }[];
  reviews?: { name: string; rating: number; comment: string; reply: string | null; date: string }[];
}

export interface SearchArgs {
  q?: string;
  min_price?: number;
  max_price?: number;
  guests?: number;
  amenities?: string;
  check_in?: string;
  check_out?: string;
  sort?: 'newest' | 'price_asc' | 'price_desc';
  limit: number;
  offset: number;
}

export interface PropertyDraft {
  title: string;
  location: string;
  max_guests?: number;
  amenities: string[];
  highlights?: string;
}

export interface NewProperty {
  title: string;
  description?: string;
  location: string;
  price_per_night: number;
  max_guests: number;
  amenity_ids: number[];
  images: string[];
}
