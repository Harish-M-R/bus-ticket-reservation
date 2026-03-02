import { useState, useEffect } from "react";
import { Search, Calendar, LogOut, Ticket, Shield, Clock, Zap, Gift, TrendingUp, Star } from "lucide-react";
import { getCurrentUser } from "@/utils/auth";
import { busAPI } from "@/services/api";
import { CityAutocomplete } from "./CityAutocomplete";

interface UserHomeProps {
  onLogout: () => void;
  onSearch: (from: string, to: string, date: string) => void;
  onMyBookings: () => void;
  onMyAccount: () => void;
  onMyWallet: () => void;
}

export function UserHome({ onLogout, onSearch, onMyBookings, onMyAccount, onMyWallet }: UserHomeProps) {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [date, setDate] = useState("");
  const [cities, setCities] = useState<string[]>([]);
  const user = getCurrentUser();

  useEffect(() => { fetchCities(); }, []);

  const fetchCities = async () => {
    try {
      const response = await busAPI.getAll();
      if (response.data.success) {
        const buses = response.data.buses || [];
        const citySet = new Set<string>();
        buses.forEach((bus: any) => {
          if (bus.from) citySet.add(bus.from);
          if (bus.to) citySet.add(bus.to);
        });
        setCities(Array.from(citySet).sort());
      }
    } catch (error) { console.error('Error fetching cities:', error); }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (from && to && date) onSearch(from, to, date);
  };

  const popularRoutes = [
    { from: "Mumbai", to: "Pune", distance: "150 km" },
    { from: "Delhi", to: "Jaipur", distance: "280 km" },
    { from: "Bangalore", to: "Chennai", distance: "350 km" },
    { from: "Hyderabad", to: "Vijayawada", distance: "275 km" },
  ];

  const offers = [
    { icon: <Gift className="w-8 h-8 text-yellow-600" />, title: "First Ride Offer", description: "Get 15% OFF on your first booking", code: "FIRST15", color: "from-yellow-100 to-orange-100" },
    { icon: <Star className="w-8 h-8 text-purple-600" />, title: "Weekend Special", description: "Flat ₹200 OFF on weekend travels", code: "WEEKEND200", color: "from-purple-100 to-pink-100" },
    { icon: <TrendingUp className="w-8 h-8 text-green-600" />, title: "Cashback Bonanza", description: "Get 10% cashback up to ₹150", code: "CASHBACK10", color: "from-green-100 to-teal-100" },
  ];

  const features = [
    { icon: <Shield className="w-12 h-12 text-blue-600" />, title: "Safe & Secure", description: "Your payments are protected with 256-bit SSL encryption" },
    { icon: <Clock className="w-12 h-12 text-green-600" />, title: "24/7 Support", description: "Round the clock customer support for all your queries" },
    { icon: <Zap className="w-12 h-12 text-yellow-600" />, title: "Instant Booking", description: "Book your tickets in less than 60 seconds" },
    { icon: <Ticket className="w-12 h-12 text-purple-600" />, title: "Best Prices", description: "Get the lowest fares with exclusive deals and offers" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-cyan-50 via-blue-50 to-teal-50">
      <header className="bg-white shadow sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center">
              <span className="text-white text-xl font-bold">🚌</span>
            </div>
            <h1 className="text-2xl font-bold text-gray-900">KM/H Express</h1>
          </div>
          <div className="flex items-center gap-6">
            <button onClick={onMyAccount} className="text-gray-600 hover:text-primary transition flex items-center gap-2">
              👤 My Account
            </button>
            <button onClick={onMyBookings} className="text-gray-600 hover:text-primary transition">
              🎫 My Bookings
            </button>
            <button onClick={onMyWallet} className="text-gray-600 hover:text-primary transition">
              💳 My Wallet
            </button>
            <button onClick={onLogout} className="flex items-center gap-2 text-gray-600 hover:text-red-600 transition">
              <LogOut className="w-5 h-5" />
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <h2 className="text-5xl font-bold text-gray-900 mb-4">Book Your Bus Journey</h2>
          <p className="text-xl text-gray-600">Find the best buses at the lowest prices</p>
          {user && <p className="text-sm text-gray-500 mt-2">Welcome back, <span className="font-medium">{user.name}</span>!</p>}
        </div>

        <div className="bg-white rounded-2xl shadow-2xl p-8 mb-12">
          <form onSubmit={handleSearch}>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700">From</label>
                <CityAutocomplete value={from} onChange={setFrom} placeholder="Enter source city" cities={cities} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700">To</label>
                <CityAutocomplete value={to} onChange={setTo} placeholder="Enter destination city" cities={cities} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700">Date</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input type="date" value={date} onChange={(e) => setDate(e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition" />
                </div>
              </div>
              <div className="flex items-end">
                <button type="submit" className="w-full bg-primary hover:bg-primary/90 text-white py-3 rounded-lg font-medium transition flex items-center justify-center gap-2">
                  <Search className="w-5 h-5" /> Search Bus
                </button>
              </div>
            </div>
          </form>
        </div>

        <div className="mb-12">
          <div className="flex items-center gap-3 mb-6">
            <TrendingUp className="w-8 h-8 text-primary" />
            <h3 className="text-3xl font-bold text-gray-900">Popular Routes</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {popularRoutes.map((route, idx) => (
              <div key={idx} className="bg-white rounded-xl shadow hover:shadow-xl transition cursor-pointer p-6 border-2 border-transparent hover:border-primary"
                onClick={() => { setFrom(route.from); setTo(route.to); }}>
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-3 h-3 bg-primary rounded-full"></div>
                  <div className="h-px flex-1 bg-gray-300"></div>
                  <div className="text-2xl">🚌</div>
                </div>
                <p className="font-bold text-xl mb-1">{route.from}</p>
                <p className="text-gray-600 text-lg mb-2">{route.to}</p>
                <p className="text-sm text-gray-500">{route.distance}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mb-12">
          <div className="flex items-center gap-3 mb-6">
            <Gift className="w-8 h-8 text-primary" />
            <h3 className="text-3xl font-bold text-gray-900">Offers for You</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {offers.map((offer, idx) => (
              <div key={idx} className={`bg-gradient-to-br ${offer.color} rounded-xl shadow-lg p-6 hover:shadow-2xl transition transform hover:-translate-y-1`}>
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-white rounded-lg shadow">{offer.icon}</div>
                  <div className="flex-1">
                    <h4 className="font-bold text-lg mb-1">{offer.title}</h4>
                    <p className="text-sm text-gray-700 mb-3">{offer.description}</p>
                    <div className="inline-flex items-center gap-2 bg-white px-4 py-2 rounded-lg shadow-sm">
                      <span className="text-xs font-medium text-gray-600">Use Code:</span>
                      <span className="text-sm font-bold text-primary">{offer.code}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mb-12">
          <div className="text-center mb-8">
            <h3 className="text-3xl font-bold text-gray-900 mb-2">Why Choose KM/H Express?</h3>
            <p className="text-gray-600">Experience the best bus booking service in India</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, idx) => (
              <div key={idx} className="bg-white rounded-xl shadow-lg p-6 hover:shadow-2xl transition text-center">
                <div className="inline-flex items-center justify-center w-20 h-20 bg-gray-50 rounded-full mb-4">{feature.icon}</div>
                <h4 className="font-bold text-xl mb-2">{feature.title}</h4>
                <p className="text-gray-600 text-sm">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
