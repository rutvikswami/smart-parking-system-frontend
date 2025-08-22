import React from 'react';
import { Car, Clock, CheckCircle } from 'lucide-react';
import { ParkingSlot as ParkingSlotType } from '../types';

interface Props {
  slot: ParkingSlotType;
  onClick: (slot: ParkingSlotType) => void;
  isSelected?: boolean;
}

const ParkingSlot: React.FC<Props> = ({ slot, onClick, isSelected }) => {
  const getSlotColor = () => {
    switch (slot.status) {
      case 'available':
        return 'bg-green-500 hover:bg-green-600';
      case 'occupied':
        return 'bg-red-500 cursor-not-allowed';
      case 'reserved':
        return 'bg-yellow-500 cursor-not-allowed';
      default:
        return 'bg-gray-400';
    }
  };

  const getIcon = () => {
    switch (slot.status) {
      case 'available':
        return <CheckCircle className="w-6 h-6" />;
      case 'occupied':
        return <Car className="w-6 h-6" />;
      case 'reserved':
        return <Clock className="w-6 h-6" />;
      default:
        return <Car className="w-6 h-6" />;
    }
  };

  const isClickable = slot.status === 'available';

  return (
    <div
      className={`
        relative w-20 h-16 rounded-lg shadow-md transition-all duration-200 flex flex-col items-center justify-center text-white font-semibold text-sm
        ${getSlotColor()}
        ${isClickable ? 'cursor-pointer transform hover:scale-105' : ''}
        ${isSelected ? 'ring-4 ring-blue-400' : ''}
      `}
      onClick={() => isClickable && onClick(slot)}
    >
      {getIcon()}
      <span className="text-xs mt-1">{slot.slot_number}</span>
      
      {/* Status indicator */}
      <div className={`
        absolute -top-1 -right-1 w-3 h-3 rounded-full border-2 border-white
        ${slot.status === 'available' ? 'bg-green-300' : 
          slot.status === 'occupied' ? 'bg-red-300' : 'bg-yellow-300'}
      `} />
    </div>
  );
};

export default ParkingSlot;