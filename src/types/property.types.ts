export interface Amenity {
  id: number;
  name: string;
}

export interface Property {
  id: number;
  title: string;
  description: string | null;
  location: string;
  price_per_night: string;
  max_guests: number;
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
}
