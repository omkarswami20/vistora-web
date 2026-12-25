export type BookingStatus = 'PENDING' | 'CONFIRMED' | 'REJECTED' | 'CANCELLED';

export interface Booking {
  id: number;
  property_id: number;
  title: string;
  location: string;
  image: string | null;
  check_in: string;
  check_out: string;
  guests: number;
  total_price: string;
  status: BookingStatus;
  guest_name: string;
  guest_mobile: string | null;
  host_name: string;
  host_mobile: string | null;
  paid: boolean;
  side: 'GUEST' | 'HOST';
}

export interface Guide {
  address: string;
  check_in_time: string;
  check_out_time: string;
  wifi: string | null;
  house_rules: string | null;
}

export interface Review {
  rating: number;
  comment: string;
  reply: string | null;
  created_at: string;
}

export interface Trip {
  booking: Booking;
  guide: Guide | null;
  payment: { reference: string; amount: string; paid_at: string } | null;
  review: Review | null;
}

export interface Message {
  id: number;
  body: string;
  sender_name: string;
  mine: boolean;
  created_at: string;
}
