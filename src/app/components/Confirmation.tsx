import { CheckCircle, Download, Home, Calendar, MapPin, Users } from "lucide-react";
import { useEffect, useState } from "react";

interface ConfirmationProps {
  bookingData: any;
  onGoHome: () => void;
}

export function Confirmation({ bookingData, onGoHome }: ConfirmationProps) {
  const [booking, setBooking] = useState<any>(null);

  useEffect(() => {
    // Get the booking from localStorage (set by Payment component)
    const lastBooking = localStorage.getItem('lastBooking');
    if (lastBooking) {
      setBooking(JSON.parse(lastBooking));
    }
  }, []);

  const displayBooking = booking || bookingData;

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-teal-50 to-cyan-50 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        <div className="bg-white rounded-2xl shadow-2xl p-8 text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-6">
            <CheckCircle className="w-12 h-12 text-green-600" />
          </div>

          <h1 className="text-3xl font-bold text-gray-900 mb-2">Booking Confirmed!</h1>
          <p className="text-gray-600 mb-8">Your bus ticket has been booked successfully</p>

          {booking && (
            <div className="bg-gray-50 rounded-lg p-6 mb-8 text-left">
              <div className="flex justify-between items-center mb-4 pb-4 border-b">
                <div>
                  <p className="text-sm text-gray-600">Booking ID</p>
                  <p className="text-xl font-bold text-primary">{booking.bookingId}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-600">Amount Paid</p>
                  <p className="text-xl font-bold text-green-600">₹{booking.totalAmount}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-start gap-3">
                  <Calendar className="w-5 h-5 text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-sm text-gray-600">Journey Date</p>
                    <p className="font-medium">{new Date(booking.journeyDate).toLocaleDateString('en-IN')}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-sm text-gray-600">Route</p>
                    <p className="font-medium">{booking.from} → {booking.to}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Users className="w-5 h-5 text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-sm text-gray-600">Passengers</p>
                    <p className="font-medium">{booking.passengers.length} Person(s)</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Calendar className="w-5 h-5 text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-sm text-gray-600">Seats</p>
                    <p className="font-medium">{booking.passengers.map((p: any) => p.seatNumber).join(', ')}</p>
                  </div>
                </div>

                {booking.nidhiPaymentId && (
                  <div className="flex items-start gap-3 md:col-span-2">
                    <CheckCircle className="w-5 h-5 text-green-500 mt-0.5" />
                    <div>
                      <p className="text-sm text-gray-600">Payment ID (NIDHI)</p>
                      <p className="font-medium text-green-700">{booking.nidhiPaymentId}</p>
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-4 pt-4 border-t">
                <p className="text-sm text-gray-600 mb-2">Passenger Details:</p>
                {booking.passengers.map((passenger: any, idx: number) => (
                  <div key={idx} className="text-sm bg-white p-2 rounded mb-1">
                    <span className="font-medium">{passenger.name}</span>
                    <span className="text-gray-600"> ({passenger.age}y, {passenger.gender}) - Seat {passenger.seatNumber}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex gap-4">
            <button
              onClick={() => {
                // In a real app, this would generate and download a PDF ticket
                alert('Ticket download functionality will be implemented soon!');
              }}
              className="flex-1 flex items-center justify-center gap-2 border-2 border-primary text-primary hover:bg-primary hover:text-white py-3 rounded-lg font-medium transition"
            >
              <Download className="w-5 h-5" />
              Download Ticket
            </button>

            <button
              onClick={onGoHome}
              className="flex-1 flex items-center justify-center gap-2 bg-primary hover:bg-primary/90 text-white py-3 rounded-lg font-medium transition"
            >
              <Home className="w-5 h-5" />
              Go to Home
            </button>
          </div>

          <p className="text-sm text-gray-500 mt-6">
            A confirmation email has been sent to your registered email address
          </p>
        </div>
      </div>
    </div>
  );
}
