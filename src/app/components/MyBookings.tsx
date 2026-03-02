import { useState, useEffect } from "react";
import { ArrowLeft, Calendar, MapPin, Clock, Users, Ticket, XCircle, Loader2 } from "lucide-react";
import { bookingAPI } from "@/services/api";

interface MyBookingsProps {
  onBack: () => void;
}

export function MyBookings({ onBack }: MyBookingsProps) {
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState<"upcoming" | "completed" | "cancelled">("upcoming");
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<any>(null);
  const [cancelReason, setCancelReason] = useState("");

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const response = await bookingAPI.getMyBookings();
      if (response.data.success) {
        setBookings(response.data.bookings || []);
      }
    } catch (err: any) {
      setError("Failed to load bookings");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelClick = (booking: any) => {
    setSelectedBooking(booking);
    setShowCancelModal(true);
  };

  const handleConfirmCancel = async () => {
    if (!selectedBooking) return;
    try {
      setCancellingId(selectedBooking._id);
      await bookingAPI.cancel(selectedBooking._id, cancelReason || "Cancelled by user");
      await fetchBookings();
      setShowCancelModal(false);
      setCancelReason("");
      setSelectedBooking(null);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to cancel booking");
    } finally {
      setCancellingId(null);
    }
  };

  const now = new Date();
  // Use date-only comparison so same-day bookings still show as upcoming
  const todayStr = now.toISOString().split("T")[0];

  const isUpcoming = (b: any) => {
    const journeyDateStr = new Date(b.journeyDate).toISOString().split("T")[0];
    return b.bookingStatus === "Confirmed" && journeyDateStr >= todayStr;
  };

  const isCompleted = (b: any) => {
    const journeyDateStr = new Date(b.journeyDate).toISOString().split("T")[0];
    return b.bookingStatus === "Completed" || (b.bookingStatus === "Confirmed" && journeyDateStr < todayStr);
  };

  const isCancelled = (b: any) => b.bookingStatus === "Cancelled";

  const filteredBookings = bookings.filter((b) => {
    if (activeTab === "upcoming") return isUpcoming(b);
    if (activeTab === "completed") return isCompleted(b);
    if (activeTab === "cancelled") return isCancelled(b);
    return true;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Confirmed": return "bg-green-100 text-green-700";
      case "Cancelled": return "bg-red-100 text-red-700";
      case "Completed": return "bg-blue-100 text-blue-700";
      default: return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center gap-4">
          <button onClick={onBack} className="flex items-center gap-2 text-gray-600 hover:text-primary transition">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">My Bookings</h1>
            <p className="text-sm text-gray-500">{bookings.length} total bookings</p>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Tabs */}
        <div className="flex gap-2 mb-6 bg-white rounded-xl shadow p-2">
          {(["upcoming", "completed", "cancelled"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-2 rounded-lg font-medium text-sm capitalize transition ${
                activeTab === tab ? "bg-primary text-white shadow" : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              {tab}
              <span className="ml-1 text-xs opacity-75">
                ({bookings.filter(b => {
                  if (tab === "upcoming") return isUpcoming(b);
                  if (tab === "completed") return isCompleted(b);
                  if (tab === "cancelled") return isCancelled(b);
                  return false;
                }).length})
              </span>
            </button>
          ))}
        </div>

        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
            {error}
          </div>
        )}

        {loading ? (
          <div className="text-center py-16">
            <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
            <p className="text-gray-600">Loading your bookings...</p>
          </div>
        ) : filteredBookings.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-xl shadow">
            <Ticket className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-700 mb-2">No {activeTab} bookings</h3>
            <p className="text-gray-500">
              {activeTab === "upcoming" ? "You have no upcoming trips. Book one now!" : `No ${activeTab} bookings found.`}
            </p>
            {activeTab === "upcoming" && (
              <button onClick={onBack} className="mt-4 px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition">
                Book a Bus
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredBookings.map((booking) => (
              <div key={booking._id} className="bg-white rounded-xl shadow hover:shadow-lg transition overflow-hidden">
                <div className="bg-primary/10 px-6 py-3 flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <Ticket className="w-4 h-4 text-primary" />
                    <span className="font-bold text-primary text-sm">{booking.bookingId}</span>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusBadge(booking.bookingStatus)}`}>
                    {booking.bookingStatus}
                  </span>
                </div>

                <div className="p-6">
                  <div className="mb-4">
                    <h3 className="text-xl font-bold text-gray-900">{booking.bus?.busName || "Bus"}</h3>
                    <p className="text-gray-500 text-sm">{booking.bus?.operator}</p>
                  </div>

                  <div className="flex items-center gap-4 mb-4">
                    <div className="text-center">
                      <p className="text-2xl font-bold">{booking.from}</p>
                      <p className="text-sm text-gray-500">{booking.bus?.departureTime}</p>
                    </div>
                    <div className="flex-1 flex flex-col items-center">
                      <div className="flex items-center w-full gap-2">
                        <div className="w-2 h-2 bg-primary rounded-full"></div>
                        <div className="flex-1 h-0.5 bg-primary/30"></div>
                        <div className="text-xs text-gray-500">{booking.bus?.duration}</div>
                        <div className="flex-1 h-0.5 bg-primary/30"></div>
                        <div className="w-2 h-2 bg-primary rounded-full"></div>
                      </div>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold">{booking.to}</p>
                      <p className="text-sm text-gray-500">{booking.bus?.arrivalTime}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4 p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-gray-400" />
                      <div>
                        <p className="text-xs text-gray-500">Journey Date</p>
                        <p className="text-sm font-medium">
                          {new Date(booking.journeyDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-gray-400" />
                      <div>
                        <p className="text-xs text-gray-500">Passengers</p>
                        <p className="text-sm font-medium">{booking.passengers?.length}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-gray-400" />
                      <div>
                        <p className="text-xs text-gray-500">Seats</p>
                        <p className="text-sm font-medium">{booking.passengers?.map((p: any) => p.seatNumber).join(", ")}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-gray-400" />
                      <div>
                        <p className="text-xs text-gray-500">Booked On</p>
                        <p className="text-sm font-medium">
                          {new Date(booking.bookedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mb-4">
                    <p className="text-sm font-medium text-gray-700 mb-2">Passengers:</p>
                    <div className="flex flex-wrap gap-2">
                      {booking.passengers?.map((p: any, idx: number) => (
                        <span key={idx} className="px-3 py-1 bg-blue-50 text-blue-700 text-sm rounded-full">
                          {p.name} ({p.age}y) • Seat {p.seatNumber}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
                    <div className="p-3 bg-green-50 rounded-lg">
                      <p className="text-xs text-gray-500 mb-1">Boarding Point</p>
                      <p className="font-medium text-green-800">{booking.boardingPoint?.location || "N/A"}</p>
                    </div>
                    <div className="p-3 bg-red-50 rounded-lg">
                      <p className="text-xs text-gray-500 mb-1">Dropping Point</p>
                      <p className="font-medium text-red-800">{booking.droppingPoint?.location || "N/A"}</p>
                    </div>
                  </div>

                  {/* Footer: Amount + Actions */}
                  <div className="flex justify-between items-center pt-4 border-t">
                    <div>
                      <p className="text-sm text-gray-500">Total Paid</p>
                      <p className="text-2xl font-bold text-primary">₹{booking.totalAmount}</p>
                    </div>
                    <div className="flex gap-3">
                      {isUpcoming(booking) && (
                        <button
                          onClick={() => handleCancelClick(booking)}
                          disabled={cancellingId === booking._id}
                          className="flex items-center gap-2 px-4 py-2 border-2 border-red-500 text-red-500 hover:bg-red-500 hover:text-white rounded-lg transition text-sm font-medium"
                        >
                          <XCircle className="w-4 h-4" />
                          Cancel
                        </button>
                      )}
                      <button className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition text-sm font-medium">
                        <Ticket className="w-4 h-4" />
                        Download Ticket
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Cancel Confirmation Modal */}
      {showCancelModal && selectedBooking && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-md w-full">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                <XCircle className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <h3 className="text-lg font-bold">Cancel Booking?</h3>
                <p className="text-sm text-gray-500">{selectedBooking.bookingId}</p>
              </div>
            </div>

            <p className="text-gray-600 mb-4">
              Are you sure you want to cancel this booking?
              <span className="font-medium text-orange-600"> 20% cancellation fee</span> will be charged.
            </p>

            <div className="bg-orange-50 border border-orange-200 rounded-lg p-3 mb-4 text-sm">
              <div className="flex justify-between mb-1">
                <span className="text-gray-600">Ticket Amount</span>
                <span className="font-medium">₹{selectedBooking.totalAmount}</span>
              </div>
              <div className="flex justify-between mb-1 text-red-600">
                <span>Cancellation Fee (20%)</span>
                <span>- ₹{Math.round(selectedBooking.totalAmount * 0.2)}</span>
              </div>
              <div className="flex justify-between font-bold text-green-700 border-t pt-1 mt-1">
                <span>You will receive</span>
                <span>₹{Math.round(selectedBooking.totalAmount * 0.8)}</span>
              </div>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium mb-2">Reason (optional)</label>
              <textarea
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="Why are you cancelling?"
                rows={3}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary outline-none text-sm"
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => { setShowCancelModal(false); setSelectedBooking(null); setCancelReason(""); }}
                className="flex-1 py-2 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition font-medium"
              >
                Keep Booking
              </button>
              <button
                onClick={handleConfirmCancel}
                disabled={!!cancellingId}
                className="flex-1 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition font-medium flex items-center justify-center gap-2"
              >
                {cancellingId ? <Loader2 className="w-4 h-4 animate-spin" /> : <XCircle className="w-4 h-4" />}
                Yes, Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
