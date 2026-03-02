import { useState } from "react";
import { Bus, MapPin, Clock, Info, X } from "lucide-react";

interface SeatSelectionProps {
  bus: any;
  from: string;
  to: string;
  date: string;
  onContinue: (selectedSeats: any[]) => void;
  onBack: () => void;
}

type SeatStatus = "available" | "booked" | "selected" | "female" | "male";

interface Seat {
  id: string;
  number: number;
  status: SeatStatus;
  price: number;
  type: "lower" | "upper";
}

export function SeatSelection({
  bus,
  from,
  to,
  date,
  onContinue,
  onBack,
}: SeatSelectionProps) {
  // Generate seat layout (40 seats total - 20 lower, 20 upper)
  const generateSeats = (): Seat[] => {
    const seats: Seat[] = [];
    const statuses: SeatStatus[] = ["available", "booked", "female", "male", "available"];

    // Lower deck
    for (let i = 1; i <= 20; i++) {
      seats.push({
        id: `L${i}`,
        number: i,
        status: statuses[Math.floor(Math.random() * statuses.length)],
        price: bus.price,
        type: "lower",
      });
    }

    // Upper deck
    for (let i = 1; i <= 20; i++) {
      seats.push({
        id: `U${i}`,
        number: i + 20,
        status: statuses[Math.floor(Math.random() * statuses.length)],
        price: bus.price + 100,
        type: "upper",
      });
    }

    return seats;
  };

  const [seats] = useState<Seat[]>(generateSeats());
  const [selectedSeats, setSelectedSeats] = useState<Seat[]>([]);
  const [boardingPoint, setBoardingPoint] = useState("");
  const [droppingPoint, setDroppingPoint] = useState("");

  const handleSeatClick = (seat: Seat) => {
    if (seat.status === "booked") return;

    const isSelected = selectedSeats.find((s) => s.id === seat.id);
    if (isSelected) {
      setSelectedSeats(selectedSeats.filter((s) => s.id !== seat.id));
    } else {
      if (selectedSeats.length < 6) {
        setSelectedSeats([...selectedSeats, seat]);
      }
    }
  };

  const getSeatColor = (seat: Seat) => {
    if (selectedSeats.find((s) => s.id === seat.id)) {
      return "bg-green-500 text-white border-green-600";
    }
    switch (seat.status) {
      case "available":
        return "bg-white border-gray-300 hover:border-primary cursor-pointer";
      case "booked":
        return "bg-gray-300 border-gray-400 cursor-not-allowed";
      case "female":
        return "bg-pink-100 border-pink-300 cursor-pointer hover:border-pink-500";
      case "male":
        return "bg-blue-100 border-blue-300 cursor-pointer hover:border-blue-500";
      default:
        return "bg-white border-gray-300";
    }
  };

  const totalPrice = selectedSeats.reduce((sum, seat) => sum + seat.price, 0);

  const boardingPoints = [
    "Central Bus Stand - 08:30 AM",
    "Airport Terminal - 08:45 AM",
    "Railway Station - 09:00 AM",
  ];

  const droppingPoints = [
    "City Center - 02:15 PM",
    "Bus Terminus - 02:30 PM",
    "Mall Road - 02:45 PM",
  ];

  const renderSeatRow = (startIdx: number, count: number, type: "lower" | "upper") => {
    const rowSeats = seats
      .filter((s) => s.type === type)
      .slice(startIdx, startIdx + count);

    return (
      <div className="flex gap-2 justify-center">
        {rowSeats.map((seat, idx) => (
          <div key={seat.id}>
            <button
              onClick={() => handleSeatClick(seat)}
              disabled={seat.status === "booked"}
              className={`w-10 h-10 rounded border-2 text-xs font-semibold transition ${getSeatColor(
                seat
              )}`}
            >
              {seat.number}
            </button>
            {idx === 1 && <div className="w-8" />}
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={onBack}
              className="text-gray-600 hover:text-gray-900 transition"
            >
              ← Back
            </button>
            <div className="text-center">
              <h2 className="font-semibold text-gray-900">{bus.name}</h2>
              <p className="text-sm text-gray-600">{bus.type}</p>
            </div>
            <div className="w-16" />
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Seat Layout */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-md p-6">
              {/* Legend */}
              <div className="mb-6">
                <h3 className="font-semibold text-gray-900 mb-3">Select Your Seats</h3>
                <div className="flex flex-wrap gap-4 text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 bg-white border-2 border-gray-300 rounded"></div>
                    <span>Available</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 bg-gray-300 border-2 border-gray-400 rounded"></div>
                    <span>Booked</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 bg-pink-100 border-2 border-pink-300 rounded"></div>
                    <span>Female</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 bg-blue-100 border-2 border-blue-300 rounded"></div>
                    <span>Male</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 bg-green-500 border-2 border-green-600 rounded"></div>
                    <span>Selected</span>
                  </div>
                </div>
              </div>

              {/* Bus Layout */}
              <div className="border-2 border-gray-300 rounded-lg p-6 bg-gray-50">
                {/* Driver Section */}
                <div className="flex justify-end mb-6">
                  <div className="w-12 h-12 bg-gray-700 rounded-lg flex items-center justify-center">
                    <span className="text-white text-xs">🚗</span>
                  </div>
                </div>

                {/* Lower Deck */}
                <div className="mb-8">
                  <h4 className="text-sm font-semibold text-gray-700 mb-3">Lower Deck</h4>
                  <div className="space-y-2">
                    {[0, 4, 8, 12, 16].map((startIdx) => (
                      <div key={startIdx}>{renderSeatRow(startIdx, 4, "lower")}</div>
                    ))}
                  </div>
                </div>

                {/* Upper Deck */}
                <div>
                  <h4 className="text-sm font-semibold text-gray-700 mb-3">Upper Deck</h4>
                  <div className="space-y-2">
                    {[0, 4, 8, 12, 16].map((startIdx) => (
                      <div key={startIdx}>{renderSeatRow(startIdx, 4, "upper")}</div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Boarding & Dropping Points */}
              <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Boarding Point
                  </label>
                  <select
                    value={boardingPoint}
                    onChange={(e) => setBoardingPoint(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                  >
                    <option value="">Select boarding point</option>
                    {boardingPoints.map((point, idx) => (
                      <option key={idx} value={point}>
                        {point}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Dropping Point
                  </label>
                  <select
                    value={droppingPoint}
                    onChange={(e) => setDroppingPoint(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                  >
                    <option value="">Select dropping point</option>
                    {droppingPoints.map((point, idx) => (
                      <option key={idx} value={point}>
                        {point}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Booking Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-md p-6 sticky top-24">
              <h3 className="font-semibold text-gray-900 mb-4">Booking Summary</h3>

              {/* Journey Details */}
              <div className="space-y-3 mb-6 pb-6 border-b border-gray-200">
                <div className="flex items-center gap-2 text-sm">
                  <MapPin className="w-4 h-4 text-gray-400" />
                  <span className="text-gray-600">
                    {from} → {to}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Clock className="w-4 h-4 text-gray-400" />
                  <span className="text-gray-600">
                    {new Date(date).toLocaleDateString()} • {bus.departureTime}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Bus className="w-4 h-4 text-gray-400" />
                  <span className="text-gray-600">{bus.type}</span>
                </div>
              </div>

              {/* Selected Seats */}
              <div className="mb-6">
                <h4 className="text-sm font-medium text-gray-700 mb-2">
                  Selected Seats ({selectedSeats.length})
                </h4>
                {selectedSeats.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {selectedSeats.map((seat) => (
                      <div
                        key={seat.id}
                        className="flex items-center gap-1 bg-green-50 border border-green-200 px-2 py-1 rounded text-sm"
                      >
                        <span className="font-semibold text-green-700">{seat.id}</span>
                        <button
                          onClick={() => handleSeatClick(seat)}
                          className="text-green-600 hover:text-green-800"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-gray-500">No seats selected</p>
                )}
              </div>

              {/* Price Breakdown */}
              <div className="space-y-2 mb-6 pb-6 border-b border-gray-200">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Base Fare</span>
                  <span className="font-semibold">₹{totalPrice}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Taxes & Fees</span>
                  <span className="font-semibold">₹{Math.round(totalPrice * 0.05)}</span>
                </div>
              </div>

              {/* Total */}
              <div className="flex justify-between items-center mb-6">
                <span className="font-semibold text-gray-900">Total Amount</span>
                <span className="text-2xl font-bold text-primary">
                  ₹{totalPrice + Math.round(totalPrice * 0.05)}
                </span>
              </div>

              {/* Continue Button */}
              <button
                onClick={() =>
                  onContinue({ selectedSeats, boardingPoint, droppingPoint })
                }
                disabled={
                  selectedSeats.length === 0 || !boardingPoint || !droppingPoint
                }
                className="w-full bg-primary hover:bg-primary/90 disabled:bg-gray-300 disabled:cursor-not-allowed text-white py-3 rounded-lg font-medium transition"
              >
                Continue to Passenger Details
              </button>

              {/* Info */}
              <div className="mt-4 p-3 bg-blue-50 rounded-lg flex gap-2">
                <Info className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-blue-900">
                  You can select up to 6 seats per booking. Seats are held for 10
                  minutes.
                </p>
              </div>

              {/* Amenities & Policy */}
              <div className="mt-6 space-y-3">
                <div>
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Amenities</h4>
                  <div className="flex flex-wrap gap-2">
                    {bus.amenities?.map((amenity: string, idx: number) => (
                      <span
                        key={idx}
                        className="text-xs bg-gray-100 px-2 py-1 rounded text-gray-600"
                      >
                        {amenity}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-700 mb-2">
                    Cancellation Policy
                  </h4>
                  <p className="text-xs text-gray-600">
                    Free cancellation up to 24 hours before departure. 50% refund within
                    12 hours.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
