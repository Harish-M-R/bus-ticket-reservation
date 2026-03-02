import { useState } from "react";
import { ArrowLeft, Search, XCircle, CheckCircle, Loader2, AlertTriangle, Calendar, MapPin, Users } from "lucide-react";
import { bookingAPI } from "@/services/api";
import api from "@/services/api";

interface CancelTicketProps {
  onBack: () => void;
}

export function CancelTicket({ onBack }: CancelTicketProps) {
  const [searchType, setSearchType] = useState<"bookingId" | "mobile">("bookingId");
  const [searchValue, setSearchValue] = useState("");
  const [booking, setBooking] = useState<any>(null);
  const [searching, setSearching] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [step, setStep] = useState<"search" | "confirm" | "done">("search");

  const reasons = [
    "Change of plans",
    "Emergency",
    "Found better option",
    "Trip postponed",
    "Health issues",
    "Other",
  ];

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchValue.trim()) return;

    try {
      setSearching(true);
      setError("");
      setBooking(null);

      const response = await api.get("/bookings/search", {
        params: { [searchType]: searchValue.trim() },
      });

      if (response.data.success && response.data.booking) {
        setBooking(response.data.booking);
        setStep("confirm");
      } else {
        setError("No active booking found. Please check the details and try again.");
      }
    } catch (err: any) {
      setError(err.response?.data?.message || "Booking not found. Please check and try again.");
    } finally {
      setSearching(false);
    }
  };

  const handleCancel = async () => {
    if (!booking || !cancelReason) return;

    try {
      setCancelling(true);
      setError("");

      await bookingAPI.cancel(booking._id, cancelReason);

      setStep("done");
      setSuccess(true);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to cancel booking. Please try again.");
    } finally {
      setCancelling(false);
    }
  };

  const refundAmount = booking ? Math.round(booking.totalAmount * 0.8) : 0;
  const deductionAmount = booking ? Math.round(booking.totalAmount * 0.2) : 0;

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow sticky top-0 z-50">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center gap-4">
          <button onClick={onBack} className="flex items-center gap-2 text-gray-600 hover:text-primary transition">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Cancel Ticket</h1>
            <p className="text-sm text-gray-500">Search and cancel your booking</p>
          </div>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-8">

        {/* Step: Search */}
        {step === "search" && (
          <div className="bg-white rounded-2xl shadow p-6">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <XCircle className="w-8 h-8 text-red-600" />
              </div>
              <h2 className="text-xl font-bold text-gray-900">Find Your Booking</h2>
              <p className="text-gray-500 text-sm mt-1">Enter your booking ID or mobile number</p>
            </div>

            {/* Refund Policy Info */}
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-medium text-yellow-800 text-sm">Cancellation Policy</p>
                  <p className="text-yellow-700 text-sm mt-1">
                    A <strong>20% cancellation fee</strong> will be deducted.
                    80% of the ticket amount will be refunded to your original payment method within 5-7 business days.
                  </p>
                </div>
              </div>
            </div>

            {/* Search Type Toggle */}
            <div className="flex gap-2 mb-4 p-1 bg-gray-100 rounded-lg">
              <button
                onClick={() => { setSearchType("bookingId"); setSearchValue(""); setError(""); }}
                className={`flex-1 py-2 rounded-md text-sm font-medium transition ${searchType === "bookingId" ? "bg-white shadow text-primary" : "text-gray-600 hover:text-gray-900"}`}
              >
                Booking ID
              </button>
              <button
                onClick={() => { setSearchType("mobile"); setSearchValue(""); setError(""); }}
                className={`flex-1 py-2 rounded-md text-sm font-medium transition ${searchType === "mobile" ? "bg-white shadow text-primary" : "text-gray-600 hover:text-gray-900"}`}
              >
                Mobile Number
              </button>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
                {error}
              </div>
            )}

            <form onSubmit={handleSearch} className="space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={searchValue}
                  onChange={(e) => { setSearchValue(e.target.value); setError(""); }}
                  placeholder={searchType === "bookingId" ? "e.g. BUS1234567890" : "e.g. 9876543210"}
                  className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={searching || !searchValue.trim()}
                className="w-full bg-primary hover:bg-primary/90 disabled:bg-gray-300 text-white py-3 rounded-lg font-medium transition flex items-center justify-center gap-2"
              >
                {searching ? <><Loader2 className="w-5 h-5 animate-spin" /> Searching...</> : <><Search className="w-5 h-5" /> Find Booking</>}
              </button>
            </form>
          </div>
        )}

        {/* Step: Confirm Cancellation */}
        {step === "confirm" && booking && (
          <div className="space-y-4">
            {/* Booking Card */}
            <div className="bg-white rounded-2xl shadow overflow-hidden">
              <div className="bg-primary/10 px-6 py-3 flex justify-between items-center">
                <span className="font-bold text-primary text-sm">{booking.bookingId}</span>
                <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">
                  {booking.bookingStatus}
                </span>
              </div>

              <div className="p-6">
                <h3 className="text-xl font-bold mb-1">{booking.bus?.busName}</h3>
                <p className="text-gray-500 text-sm mb-4">{booking.bus?.operator}</p>

                <div className="flex items-center gap-4 mb-4">
                  <div className="text-center">
                    <p className="text-xl font-bold">{booking.from}</p>
                    <p className="text-sm text-gray-500">{booking.bus?.departureTime}</p>
                  </div>
                  <div className="flex-1 flex items-center">
                    <div className="w-2 h-2 bg-primary rounded-full"></div>
                    <div className="flex-1 h-0.5 bg-primary/30"></div>
                    <div className="w-2 h-2 bg-primary rounded-full"></div>
                  </div>
                  <div className="text-center">
                    <p className="text-xl font-bold">{booking.to}</p>
                    <p className="text-sm text-gray-500">{booking.bus?.arrivalTime}</p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 mb-4 text-sm">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-gray-400" />
                    <div>
                      <p className="text-xs text-gray-500">Date</p>
                      <p className="font-medium">{new Date(booking.journeyDate).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-gray-400" />
                    <div>
                      <p className="text-xs text-gray-500">Passengers</p>
                      <p className="font-medium">{booking.passengers?.length}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-gray-400" />
                    <div>
                      <p className="text-xs text-gray-500">Seats</p>
                      <p className="font-medium">{booking.passengers?.map((p: any) => p.seatNumber).join(", ")}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Refund Breakdown */}
            <div className="bg-white rounded-2xl shadow p-6">
              <h3 className="font-bold text-gray-900 mb-4">Refund Breakdown</h3>
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Ticket Amount</span>
                  <span className="font-medium">₹{booking.totalAmount}</span>
                </div>
                <div className="flex justify-between text-sm text-red-600">
                  <span>Cancellation Fee (20%)</span>
                  <span>- ₹{deductionAmount}</span>
                </div>
                <div className="border-t pt-3 flex justify-between font-bold text-green-700">
                  <span>Refund Amount</span>
                  <span>₹{refundAmount}</span>
                </div>
              </div>
              <p className="text-xs text-gray-500 mt-3">Refund will be processed within 5-7 business days</p>
            </div>

            {/* Cancellation Reason */}
            <div className="bg-white rounded-2xl shadow p-6">
              <h3 className="font-bold text-gray-900 mb-4">Reason for Cancellation *</h3>
              <div className="grid grid-cols-2 gap-2 mb-4">
                {reasons.map((reason) => (
                  <button
                    key={reason}
                    onClick={() => setCancelReason(reason)}
                    className={`p-3 rounded-lg text-sm text-left border-2 transition ${cancelReason === reason ? "border-primary bg-primary/5 text-primary font-medium" : "border-gray-200 hover:border-gray-300"}`}
                  >
                    {reason}
                  </button>
                ))}
              </div>
              {cancelReason === "Other" && (
                <textarea
                  placeholder="Please specify your reason..."
                  rows={3}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary outline-none text-sm"
                  onChange={(e) => setCancelReason(e.target.value)}
                />
              )}
            </div>

            {error && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
                {error}
              </div>
            )}

            <div className="flex gap-3">
              <button
                onClick={() => { setStep("search"); setBooking(null); setError(""); setCancelReason(""); }}
                className="flex-1 py-3 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition font-medium"
              >
                Go Back
              </button>
              <button
                onClick={handleCancel}
                disabled={!cancelReason || cancelling}
                className="flex-1 py-3 bg-red-500 hover:bg-red-600 disabled:bg-gray-300 text-white rounded-lg transition font-medium flex items-center justify-center gap-2"
              >
                {cancelling ? <><Loader2 className="w-5 h-5 animate-spin" /> Cancelling...</> : <><XCircle className="w-5 h-5" /> Confirm Cancel</>}
              </button>
            </div>
          </div>
        )}

        {/* Step: Success */}
        {step === "done" && (
          <div className="bg-white rounded-2xl shadow p-8 text-center">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-12 h-12 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Booking Cancelled!</h2>
            <p className="text-gray-600 mb-6">
              Your booking <span className="font-bold text-primary">{booking?.bookingId}</span> has been successfully cancelled.
            </p>

            <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-6 text-left">
              <p className="font-medium text-green-800 mb-2">Refund Details:</p>
              <div className="space-y-1 text-sm text-green-700">
                <div className="flex justify-between">
                  <span>Refund Amount</span>
                  <span className="font-bold">₹{refundAmount}</span>
                </div>
                <div className="flex justify-between">
                  <span>Processing Time</span>
                  <span>5-7 business days</span>
                </div>
                <div className="flex justify-between">
                  <span>Refund to</span>
                  <span>Original payment method</span>
                </div>
              </div>
            </div>

            <button
              onClick={onBack}
              className="w-full bg-primary hover:bg-primary/90 text-white py-3 rounded-lg font-medium transition"
            >
              Back to Home
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
