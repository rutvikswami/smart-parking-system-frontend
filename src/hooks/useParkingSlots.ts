import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { ParkingSlot } from '../types';

export const useParkingSlots = () => {
  const [slots, setSlots] = useState<ParkingSlot[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSlots();

    // Set up real-time subscription
    const subscription = supabase
      .channel("parking_slots")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "parking_slots",
        },
        (payload) => {
          if (payload.eventType === "INSERT") {
            setSlots((prev) => [...prev, payload.new as ParkingSlot]);
          } else if (payload.eventType === "UPDATE") {
            setSlots((prev) =>
              prev.map((slot) =>
                slot.id === payload.new.id ? (payload.new as ParkingSlot) : slot
              )
            );
          } else if (payload.eventType === "DELETE") {
            setSlots((prev) =>
              prev.filter((slot) => slot.id !== payload.old.id)
            );
          }
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const fetchSlots = async () => {
    try {
      setLoading(true);

      // Check if Supabase is properly configured
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      if (!supabaseUrl || supabaseUrl.includes("placeholder")) {
        console.warn("Supabase not configured. Using mock data.");
        // Return mock data when Supabase is not configured
        const mockSlots: ParkingSlot[] = Array.from({ length: 20 }, (_, i) => ({
          id: `slot-${i + 1}`,
          slot_number: `A${i + 1}`,
          status: ["available", "occupied", "reserved"][
            Math.floor(Math.random() * 3)
          ] as "available" | "occupied" | "reserved",
          location: `Section A, Row ${Math.floor(i / 5) + 1}`,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        }));
        setSlots(mockSlots);
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("parking_slots")
        .select("*")
        .order("slot_number");

      if (error) throw error;
      setSlots(data || []);
    } catch (error) {
      console.error("Error fetching slots:", error);
    } finally {
      setLoading(false);
    }
  };

  const updateSlotStatus = async (
    slotId: string,
    status: ParkingSlot["status"]
  ) => {
    try {
      const { error } = await supabase
        .from("parking_slots")
        .update({ status, updated_at: new Date().toISOString() })
        .eq("id", slotId);

      if (error) throw error;
    } catch (error) {
      console.error("Error updating slot:", error);
      throw error;
    }
  };

  const bookSlot = async (
    slotId: string,
    userId: string,
    vehicleNumber: string
  ) => {
    try {
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      if (!supabaseUrl || supabaseUrl.includes("placeholder")) {
        console.warn("Supabase not configured. Simulating booking.");
        setSlots((prev) =>
          prev.map((slot) =>
            slot.id === slotId
              ? {
                  ...slot,
                  status: "reserved" as const,
                  updated_at: new Date().toISOString(),
                }
              : slot
          )
        );
        return {
          success: true,
          booking: { id: "mock-booking", slot_id: slotId },
        };
      }

      // First, update the slot status to reserved
      const { error: slotError } = await supabase
        .from("parking_slots")
        .update({ status: "reserved", updated_at: new Date().toISOString() })
        .eq("id", slotId);

      if (slotError) throw slotError;

      // Insert booking info into bookings table
      const { data, error: bookingError } = await supabase
        .from("bookings")
        .insert({
          slot_id: slotId,
          user_id: userId,
          vehicle_number: vehicleNumber,
        })
        .select()
        .single();

      if (bookingError) throw bookingError;

      return { success: true, booking: data };
    } catch (error) {
      console.error("Error booking slot:", error);
      throw error;
    }
  };

  return { slots, loading, updateSlotStatus, bookSlot };
};
