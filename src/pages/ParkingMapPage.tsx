import React, { useState } from "react";
import { Car, MapPin, RefreshCw } from "lucide-react";
import { useParkingSlots } from "../hooks/useParkingSlots";
import ParkingSlot from "../components/ParkingSlot";
import BookingModal from "../components/BookingModal";
import { ParkingSlot as ParkingSlotType } from "../types";

const ParkingMapPage: React.FC = () => {
  const { slots, loading } = useParkingSlots();
  const [selectedSlot, setSelectedSlot] = useState<ParkingSlotType | null>(
    null
  );

  const handleSlotClick = (slot: ParkingSlotType) => {
    if (slot.status === "available") {
      setSelectedSlot(slot);
    }
  };

  const handleBookingSuccess = () => {
    setSelectedSlot(null);
  };

  // Group slots by location then floor
  const groupedSlots = slots.reduce((acc, slot) => {
    if (!acc[slot.location]) {
      acc[slot.location] = {};
    }
    if (!acc[slot.location][slot.floor]) {
      acc[slot.location][slot.floor] = [];
    }
    acc[slot.location][slot.floor].push(slot);
    return acc;
  }, {} as { [location: string]: { [floor: number]: ParkingSlotType[] } });

  const stats = {
    available: slots.filter((slot) => slot.status === "available").length,
    occupied: slots.filter((slot) => slot.status === "occupied").length,
    reserved: slots.filter((slot) => slot.status === "reserved").length,
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading parking data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center">
                <MapPin className="w-8 h-8 mr-3 text-blue-600" />
                Parking Map
              </h1>
              <p className="text-gray-600 mt-2">
                Click on available slots to book them
              </p>
            </div>
            <button
              onClick={() => window.location.reload()}
              className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh
            </button>
          </div>
        </div>

        {/* Legend */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Legend</h3>
          <div className="flex flex-wrap gap-6">
            <div className="flex items-center">
              <div className="w-6 h-6 bg-green-500 rounded-md mr-2"></div>
              <span className="text-sm text-gray-600">
                Available ({stats.available})
              </span>
            </div>
            <div className="flex items-center">
              <div className="w-6 h-6 bg-red-500 rounded-md mr-2"></div>
              <span className="text-sm text-gray-600">
                Occupied ({stats.occupied})
              </span>
            </div>
            <div className="flex items-center">
              <div className="w-6 h-6 bg-yellow-500 rounded-md mr-2"></div>
              <span className="text-sm text-gray-600">
                Reserved ({stats.reserved})
              </span>
            </div>
          </div>
        </div>

        {/* Parking grouped by Location and Floor */}
        <div className="space-y-12">
          {Object.entries(groupedSlots).map(([location, floorsObj]) => (
            <div key={location}>
              <h2 className="text-2xl font-bold mb-4 text-blue-700 flex items-center">
                <MapPin className="w-6 h-6 mr-2" />
                {location}
              </h2>
              {Object.entries(floorsObj).map(([floor, floorSlots]) => (
                <div
                  key={floor}
                  className="bg-white rounded-xl shadow-md p-6 mb-8"
                >
                  <div className="flex items-center mb-6">
                    <Car className="w-6 h-6 text-blue-600 mr-2" />
                    <h3 className="text-xl font-semibold text-gray-900">
                      Floor {floor}
                    </h3>
                    <div className="ml-auto text-sm text-gray-600">
                      {floorSlots.length} slots
                    </div>
                  </div>
                  <div className="grid grid-cols-8 sm:grid-cols-10 md:grid-cols-12 lg:grid-cols-15 xl:grid-cols-20 gap-3">
                    {floorSlots.map((slot) => (
                      <ParkingSlot
                        key={slot.id}
                        slot={slot}
                        onClick={handleSlotClick}
                        isSelected={selectedSlot?.id === slot.id}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>

        {/* Empty State */}
        {slots.length === 0 && (
          <div className="text-center py-12">
            <Car className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              No parking data available
            </h3>
            <p className="text-gray-600">
              Please set up your parking slots in the database first.
            </p>
          </div>
        )}
      </div>

      {/* Booking Modal */}
      <BookingModal
        slot={selectedSlot}
        onClose={() => setSelectedSlot(null)}
        onSuccess={handleBookingSuccess}
      />
    </div>
  );
};

export default ParkingMapPage;
