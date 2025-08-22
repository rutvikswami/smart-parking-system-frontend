# ParkSmart - Real-Time Parking Management System

A modern, real-time parking management system built with React, TypeScript, Tailwind CSS, and Supabase.

## Features

- **Real-Time Parking Slots**: Live updates using Supabase WebSocket (Realtime API)
- **Interactive Booking System**: Click to reserve available parking slots
- **User Authentication**: Secure login/signup with Supabase Auth
- **Admin Dashboard**: Real-time monitoring with charts and analytics
- **Responsive Design**: Works perfectly on all devices
- **Color-Coded Status**: Green (Available), Red (Occupied), Yellow (Reserved)

## Getting Started

### Prerequisites

- Node.js 18+ 
- A Supabase account

### Setup

1. **Clone and install dependencies:**
   ```bash
   npm install
   ```

2. **Set up Supabase:**
   - Create a new Supabase project at [supabase.com](https://supabase.com)
   - Copy your project URL and anon key
   - Create a `.env` file based on `.env.example`

3. **Database Setup:**
   Create these tables in your Supabase SQL editor:

   ```sql
   -- Parking slots table
   CREATE TABLE parking_slots (
     id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
     slot_number text UNIQUE NOT NULL,
     status text CHECK (status IN ('available', 'occupied', 'reserved')) DEFAULT 'available',
     location text NOT NULL,
     floor integer DEFAULT 1,
     created_at timestamptz DEFAULT now(),
     updated_at timestamptz DEFAULT now()
   );

   -- Bookings table
   CREATE TABLE bookings (
     id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
     slot_id uuid REFERENCES parking_slots(id) ON DELETE CASCADE,
     user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
     vehicle_number text NOT NULL,
     start_time timestamptz DEFAULT now(),
     end_time timestamptz,
     status text CHECK (status IN ('active', 'completed', 'cancelled')) DEFAULT 'active',
     created_at timestamptz DEFAULT now()
   );

   -- Enable RLS
   ALTER TABLE parking_slots ENABLE ROW LEVEL SECURITY;
   ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;

   -- Policies for parking_slots
   CREATE POLICY "Allow public read access to parking slots" ON parking_slots FOR SELECT TO public USING (true);
   CREATE POLICY "Allow public update access to parking slots" ON parking_slots FOR UPDATE TO public USING (true);

   -- Policies for bookings
   CREATE POLICY "Allow authenticated users to read bookings" ON bookings FOR SELECT TO authenticated USING (true);
   CREATE POLICY "Allow authenticated users to create bookings" ON bookings FOR INSERT TO authenticated WITH CHECK (true);
   ```

4. **Add Sample Data:**
   ```sql
   -- Insert sample parking slots
   INSERT INTO parking_slots (slot_number, location, floor, status) VALUES
   ('A01', 'Section A', 1, 'available'),
   ('A02', 'Section A', 1, 'occupied'),
   ('A03', 'Section A', 1, 'available'),
   ('A04', 'Section A', 1, 'reserved'),
   ('A05', 'Section A', 1, 'available'),
   ('B01', 'Section B', 1, 'available'),
   ('B02', 'Section B', 1, 'available'),
   ('B03', 'Section B', 1, 'occupied'),
   ('B04', 'Section B', 1, 'available'),
   ('B05', 'Section B', 1, 'available'),
   ('C01', 'Section C', 2, 'available'),
   ('C02', 'Section C', 2, 'available'),
   ('C03', 'Section C', 2, 'reserved'),
   ('C04', 'Section C', 2, 'available'),
   ('C05', 'Section C', 2, 'occupied');
   ```

5. **Run the development server:**
   ```bash
   npm run dev
   ```

## Usage

1. **Home Page**: View parking statistics and system overview
2. **Parking Map**: Interactive grid showing all parking slots with real-time status
3. **Booking**: Click available slots to make reservations
4. **Authentication**: Sign up/sign in to track bookings
5. **Dashboard**: Admin interface with analytics and booking management

## Technologies Used

- **Frontend**: React 18, TypeScript, Tailwind CSS
- **Backend**: Supabase (PostgreSQL, Real-time, Auth)
- **Charts**: Recharts
- **Icons**: Lucide React
- **Routing**: React Router
- **Build Tool**: Vite

## Project Structure

```
src/
├── components/          # Reusable UI components
├── hooks/              # Custom React hooks
├── lib/                # Utility libraries
├── pages/              # Page components
├── types/              # TypeScript type definitions
└── App.tsx            # Main application component
```

## Contributing

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## License

This project is licensed under the MIT License.