import { useState, useEffect } from "react";
import { ArrowLeft, Clock, MapPin, Star, Wifi, Zap, Wind } from "lucide-react";
import { busAPI } from "@/services/api";

interface SearchResultsProps {
  from: string;
  to: string;
  date: string;
  onSelectBus: (bus: any) => void;
  onBack: () => void;
}

export function SearchResults({ from, to, date, onSelectBus, onBack }: SearchResultsProps) {
  const [buses, setBuses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchBuses();
  }, [from, to, date]);

  const fetchBuses = async () => {
    try {
      setLoading(true);
      setError('');
      
      console.log('Searching for buses:', { from, to, date });
      
      const response = await busAPI.search(from, to, date);
      
      console.log('API response:', response.data);
      
      if (response.data.success) {
        setBuses(response.data.buses || []);
      }
    } catch (err: any) {
      console.error('Error fetching buses:', err);
      setError('Failed to load buses. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-gray-600 hover:text-primary transition"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back to Search</span>
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            {from} → {to}
          </h1>
          <p className="text-gray-600">{new Date(date).toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
          <p className="text-sm text-gray-500 mt-2">{buses.length} buses found</p>
        </div>

        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
            {error}
          </div>
        )}

        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
            <p className="mt-4 text-gray-600">Searching for buses...</p>
          </div>
        ) : buses.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <p className="text-gray-600 text-lg">No buses found for this route on {date}</p>
            <p className="text-gray-500 mt-2">Try searching for a different date or route</p>
          </div>
        ) : (
          <div className="space-y-4">
            {buses.map((bus) => (
              <div key={bus._id} className="bg-white rounded-lg shadow hover:shadow-lg transition p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-gray-900 mb-1">{bus.busName}</h3>
                    <p className="text-gray-600">{bus.operator}</p>
                    <div className="flex items-center gap-4 mt-2">
                      <span className="px-3 py-1 bg-blue-100 text-blue-700 text-sm rounded-full">
                        {bus.busType}
                      </span>
                      <span className="text-sm text-gray-600">{bus.busNumber}</span>
                      {bus.rating && (
                        <div className="flex items-center gap-1">
                          <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                          <span className="text-sm font-medium">{bus.rating}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-4">
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Departure</p>
                    <div className="flex items-center gap-2">
                      <Clock className="w-5 h-5 text-gray-400" />
                      <span className="text-lg font-bold">{bus.departureTime}</span>
                    </div>
                  </div>

                  <div>
                    <p className="text-sm text-gray-500 mb-1">Duration</p>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-5 h-5 text-gray-400" />
                      <span className="text-lg font-medium">{bus.duration}</span>
                    </div>
                  </div>

                  <div>
                    <p className="text-sm text-gray-500 mb-1">Arrival</p>
                    <div className="flex items-center gap-2">
                      <Clock className="w-5 h-5 text-gray-400" />
                      <span className="text-lg font-bold">{bus.arrivalTime}</span>
                    </div>
                  </div>
                </div>

                {bus.amenities && bus.amenities.length > 0 && (
                  <div className="mb-4">
                    <p className="text-sm text-gray-500 mb-2">Amenities</p>
                    <div className="flex flex-wrap gap-2">
                      {bus.amenities.map((amenity: string, idx: number) => (
                        <span key={idx} className="flex items-center gap-1 px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                          {amenity === 'WiFi' && <Wifi className="w-3 h-3" />}
                          {amenity === 'Charging Point' && <Zap className="w-3 h-3" />}
                          {amenity === 'AC' && <Wind className="w-3 h-3" />}
                          {amenity}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex justify-between items-center pt-4 border-t">
                  <div>
                    <p className="text-sm text-gray-500">Starting from</p>
                    <p className="text-3xl font-bold text-primary">₹{bus.price}</p>
                    <p className="text-xs text-gray-500">{bus.availableSeats} seats available</p>
                  </div>
                  <button
                    onClick={() => onSelectBus(bus)}
                    className="bg-primary hover:bg-primary/90 text-white px-8 py-3 rounded-lg font-medium transition"
                  >
                    Select Seats
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
