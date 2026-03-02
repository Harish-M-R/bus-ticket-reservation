import { useState } from "react";
import { User, Mail, Phone, Calendar, Info } from "lucide-react";

interface PassengerInfoProps {
  bookingData: any;
  onContinue: (passengerData: any) => void;
  onBack: () => void;
}

interface Passenger {
  name: string;
  age: string;
  gender: string;
}

export function PassengerInfo({
  bookingData,
  onContinue,
  onBack,
}: PassengerInfoProps) {
  const seatCount = bookingData.selectedSeats?.length || 0;

  const [passengers, setPassengers] = useState<Passenger[]>(
    Array(seatCount).fill({ name: "", age: "", gender: "" })
  );
  const [contactInfo, setContactInfo] = useState({
    phone: "",
    email: "",
    whatsapp: true,
  });

  const handlePassengerChange = (
    index: number,
    field: keyof Passenger,
    value: string
  ) => {
    const updated = [...passengers];
    updated[index] = { ...updated[index], [field]: value };
    setPassengers(updated);
  };

  const isFormValid = () => {
    const allPassengersFilled = passengers.every(
      (p) => p.name && p.age && p.gender
    );
    const contactFilled = contactInfo.phone && contactInfo.email;
    return allPassengersFilled && contactFilled;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isFormValid()) {
      onContinue({ passengers, contactInfo });
    }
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
            <h2 className="font-semibold text-gray-900">Passenger Details</h2>
            <div className="w-16" />
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Journey Summary Card */}
          <div className="bg-gradient-to-r from-cyan-500 to-blue-500 text-white rounded-xl shadow-md p-6">
            <h3 className="font-semibold mb-4">Journey Summary</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-cyan-100 mb-1">Route</p>
                <p className="font-semibold">
                  {bookingData.from} → {bookingData.to}
                </p>
              </div>
              <div>
                <p className="text-cyan-100 mb-1">Date & Time</p>
                <p className="font-semibold">
                  {new Date(bookingData.date).toLocaleDateString()} •{" "}
                  {bookingData.bus?.departureTime}
                </p>
              </div>
              <div>
                <p className="text-cyan-100 mb-1">Seats</p>
                <p className="font-semibold">
                  {bookingData.selectedSeats?.map((s: any) => s.id).join(", ")}
                </p>
              </div>
              <div>
                <p className="text-cyan-100 mb-1">Bus Type</p>
                <p className="font-semibold">{bookingData.bus?.type}</p>
              </div>
              <div>
                <p className="text-cyan-100 mb-1">Boarding Point</p>
                <p className="font-semibold text-sm">{bookingData.boardingPoint}</p>
              </div>
              <div>
                <p className="text-cyan-100 mb-1">Dropping Point</p>
                <p className="font-semibold text-sm">{bookingData.droppingPoint}</p>
              </div>
            </div>
          </div>

          {/* Passenger Details */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <h3 className="font-semibold text-gray-900 mb-4">
              Passenger Information
            </h3>

            <div className="space-y-6">
              {passengers.map((passenger, index) => (
                <div
                  key={index}
                  className="border border-gray-200 rounded-lg p-4 bg-gray-50"
                >
                  <h4 className="font-medium text-gray-900 mb-4">
                    Passenger {index + 1} - Seat {bookingData.selectedSeats?.[index]?.id}
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Name */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Full Name *
                      </label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                          type="text"
                          required
                          placeholder="Enter full name"
                          value={passenger.name}
                          onChange={(e) =>
                            handlePassengerChange(index, "name", e.target.value)
                          }
                          className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                        />
                      </div>
                    </div>

                    {/* Age */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Age *
                      </label>
                      <div className="relative">
                        <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                          type="number"
                          required
                          min="1"
                          max="120"
                          placeholder="Age"
                          value={passenger.age}
                          onChange={(e) =>
                            handlePassengerChange(index, "age", e.target.value)
                          }
                          className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                        />
                      </div>
                    </div>

                    {/* Gender */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Gender *
                      </label>
                      <select
                        required
                        value={passenger.gender}
                        onChange={(e) =>
                          handlePassengerChange(index, "gender", e.target.value)
                        }
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                      >
                        <option value="">Select</option>
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Contact Information */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Contact Details</h3>
            <div className="space-y-4">
              {/* Phone */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Mobile Number *
                </label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    placeholder="Enter 10-digit mobile number"
                    value={contactInfo.phone}
                    onChange={(e) =>
                      setContactInfo({
                        ...contactInfo,
                        phone: e.target.value.replace(/\D/g, ""),
                      })
                    }
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                  />
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Ticket will be sent to this number
                </p>
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address *
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="email"
                    required
                    placeholder="Enter email address"
                    value={contactInfo.email}
                    onChange={(e) =>
                      setContactInfo({ ...contactInfo, email: e.target.value })
                    }
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                  />
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  E-ticket will be sent to this email
                </p>
              </div>

              {/* WhatsApp Checkbox */}
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="whatsapp"
                  checked={contactInfo.whatsapp}
                  onChange={(e) =>
                    setContactInfo({ ...contactInfo, whatsapp: e.target.checked })
                  }
                  className="w-4 h-4 text-primary border-gray-300 rounded focus:ring-primary"
                />
                <label htmlFor="whatsapp" className="text-sm text-gray-700">
                  Send booking details on WhatsApp
                </label>
              </div>
            </div>
          </div>

          {/* Important Info */}
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 flex gap-3">
            <Info className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-yellow-900">
              <p className="font-semibold mb-1">Important Information</p>
              <ul className="list-disc list-inside space-y-1 text-xs">
                <li>Carry a valid ID proof during the journey</li>
                <li>Reach boarding point 15 minutes before departure</li>
                <li>Ensure all passenger details are correct</li>
              </ul>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={onBack}
              className="flex-1 px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition"
            >
              Back
            </button>
            <button
              type="submit"
              disabled={!isFormValid()}
              className="flex-1 px-6 py-3 bg-primary hover:bg-primary/90 disabled:bg-gray-300 disabled:cursor-not-allowed text-white rounded-lg font-medium transition"
            >
              Proceed to Payment
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
