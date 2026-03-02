import { useState, useEffect } from 'react';
import { Search, Calendar, User, MapPin, CreditCard } from 'lucide-react';
import { adminAPI } from '@/services/api';

interface Booking {
  _id: string;
  bookingId: string;
  user: {
    _id: string;
    name: string;
    mobile: string;
  };
  bus: {
    _id: string;
    busName: string;
    busNumber: string;
    operator: string;
  };
  journeyDate: string;
  from: string;
  to: string;
  passengers: Array<{
    name: string;
    age: number;
    gender: string;
    seatNumber: string;
  }>;
  contactInfo: {
    email: string;
    mobile: string;
  };
  totalAmount: number;
  paymentStatus: string;
  bookingStatus: string;
  bookedAt: string;
}

export function AdminBookingManagement() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchBookings();
  }, [statusFilter]);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      setError('');
      
      const params: any = {};
      if (statusFilter !== 'all') {
        params.status = statusFilter;
      }
      
      const response = await adminAPI.getAllBookings(params);
      setBookings(response.data.bookings || []);
    } catch (err: any) {
      setError('Failed to fetch bookings');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filteredBookings = bookings.filter(booking =>
    booking.bookingId.toLowerCase().includes(searchTerm.toLowerCase()) ||
    booking.user?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    booking.bus?.busName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    booking.contactInfo?.mobile?.includes(searchTerm)
  );

  const getStatusBadge = (status: string, type: 'booking' | 'payment') => {
    if (type === 'booking') {
      switch (status) {
        case 'Confirmed':
          return 'bg-green-100 text-green-700';
        case 'Cancelled':
          return 'bg-red-100 text-red-700';
        case 'Completed':
          return 'bg-blue-100 text-blue-700';
        default:
          return 'bg-gray-100 text-gray-700';
      }
    } else {
      switch (status) {
        case 'Completed':
          return 'bg-green-100 text-green-700';
        case 'Failed':
          return 'bg-red-100 text-red-700';
        case 'Refunded':
          return 'bg-yellow-100 text-yellow-700';
        default:
          return 'bg-gray-100 text-gray-700';
      }
    }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Booking Management</h1>
        <button
          onClick={fetchBookings}
          disabled={loading}
          className="px-4 py-2 bg-primary hover:bg-primary/90 text-white rounded-lg transition"
        >
          {loading ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
          {error}
        </div>
      )}

      <div className="bg-white rounded-lg shadow p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search by booking ID, name, bus, mobile..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-11 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary outline-none"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary outline-none"
          >
            <option value="all">All Bookings</option>
            <option value="Confirmed">Confirmed</option>
            <option value="Cancelled">Cancelled</option>
            <option value="Completed">Completed</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-4 rounded-lg shadow">
          <p className="text-sm text-gray-600">Total Bookings</p>
          <p className="text-2xl font-bold">{bookings.length}</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <p className="text-sm text-gray-600">Confirmed</p>
          <p className="text-2xl font-bold text-green-600">
            {bookings.filter(b => b.bookingStatus === 'Confirmed').length}
          </p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <p className="text-sm text-gray-600">Cancelled</p>
          <p className="text-2xl font-bold text-red-600">
            {bookings.filter(b => b.bookingStatus === 'Cancelled').length}
          </p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <p className="text-sm text-gray-600">Revenue</p>
          <p className="text-2xl font-bold text-blue-600">
            ₹{bookings.filter(b => b.paymentStatus === 'Completed').reduce((sum, b) => sum + b.totalAmount, 0).toLocaleString()}
          </p>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading bookings...</p>
        </div>
      ) : filteredBookings.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-8 text-center">
          <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-600">No bookings found</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredBookings.map((booking) => (
            <div key={booking._id} className="bg-white rounded-lg shadow hover:shadow-lg transition p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-xl font-bold">{booking.bookingId}</h3>
                    <span className={'px-3 py-1 rounded-full text-xs font-medium ' + getStatusBadge(booking.bookingStatus, 'booking')}>
                      {booking.bookingStatus}
                    </span>
                    <span className={'px-3 py-1 rounded-full text-xs font-medium ' + getStatusBadge(booking.paymentStatus, 'payment')}>
                      {booking.paymentStatus}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600">
                    Booked on {new Date(booking.bookedAt).toLocaleDateString('en-IN', { 
                      day: 'numeric', 
                      month: 'long', 
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-primary">₹{booking.totalAmount}</p>
                  <p className="text-sm text-gray-600">{booking.passengers.length} passenger(s)</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="flex items-start gap-2">
                  <User className="w-5 h-5 text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-sm text-gray-600">Passenger</p>
                    <p className="font-medium">{booking.user?.name || 'N/A'}</p>
                    <p className="text-sm text-gray-500">{booking.contactInfo?.mobile}</p>
                  </div>
                </div>

                <div className="flex items-start gap-2">
                  <MapPin className="w-5 h-5 text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-sm text-gray-600">Route</p>
                    <p className="font-medium">{booking.from} → {booking.to}</p>
                    <p className="text-sm text-gray-500">
                      {new Date(booking.journeyDate).toLocaleDateString('en-IN')}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2">
                  <Calendar className="w-5 h-5 text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-sm text-gray-600">Bus</p>
                    <p className="font-medium">{booking.bus?.busName}</p>
                    <p className="text-sm text-gray-500">{booking.bus?.busNumber}</p>
                  </div>
                </div>

                <div className="flex items-start gap-2">
                  <CreditCard className="w-5 h-5 text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-sm text-gray-600">Seats</p>
                    <p className="font-medium">
                      {booking.passengers.map(p => p.seatNumber).join(', ')}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t">
                <p className="text-sm font-medium text-gray-700 mb-2">Passenger Details:</p>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                  {booking.passengers.map((passenger, idx) => (
                    <div key={idx} className="text-sm bg-gray-50 p-2 rounded">
                      <span className="font-medium">{passenger.name}</span>
                      <span className="text-gray-600"> ({passenger.age}y, {passenger.gender})</span>
                      <span className="text-primary"> - {passenger.seatNumber}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
