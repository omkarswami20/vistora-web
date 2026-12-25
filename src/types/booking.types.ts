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
}
