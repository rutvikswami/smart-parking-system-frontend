export interface ParkingSlot {
  id: string;
  slot_number: string;
  status: 'available' | 'occupied' | 'reserved';
  location: string;
  floor: number;
  created_at?: string;
  updated_at?: string;
}

export interface Booking {
  id: string;
  slot_id: string;
  user_id?: string;
  vehicle_number?: string;
  start_time: string;
  end_time?: string;
  status: 'active' | 'completed' | 'cancelled';
  created_at?: string;
  slot?: ParkingSlot;
}

export interface User {
  id: string;
  email: string;
  full_name?: string;
  phone?: string;
}