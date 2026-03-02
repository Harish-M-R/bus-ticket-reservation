import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Search, Bus as BusIcon } from 'lucide-react';
import { adminAPI, busAPI } from '@/services/api';

interface Bus {
  _id: string;
  busNumber: string;
  busName: string;
  busType: string;
  operator: string;
  from: string;
  to: string;
  departureTime: string;
  arrivalTime: string;
  duration: string;
  price: number;
  totalSeats: number;
  availableSeats: number;
  seatLayout: string;
  amenities: string[];
  boardingPoints: { location: string; time: string }[];
  droppingPoints: { location: string; time: string }[];
  operatingDays: string[];
  isActive: boolean;
  rating: number;
}

export function AdminBusManagement() {
  const [buses, setBuses] = useState<Bus[]>([]);
  const [loading, setLoading] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingBus, setEditingBus] = useState<Bus | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Form state
  const [formData, setFormData] = useState({
    busNumber: '',
    busName: '',
    busType: 'AC',
    operator: '',
    from: '',
    to: '',
    departureTime: '',
    arrivalTime: '',
    duration: '',
    price: '',
    totalSeats: '',
    seatLayout: '2x2',
    amenities: [] as string[],
    boardingPoints: [{ location: '', time: '' }],
    droppingPoints: [{ location: '', time: '' }],
    operatingDays: [] as string[],
    isActive: true,
  });

  const busTypes = ['AC', 'Non-AC', 'Sleeper', 'Semi-Sleeper', 'Luxury'];
  const seatLayouts = ['2x2', '2x3', '1x1'];
  const amenitiesList = ['WiFi', 'Charging Point', 'Water Bottle', 'Blanket', 'Pillow', 'Reading Light', 'Emergency Exit'];
  const weekDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  useEffect(() => {
    fetchBuses();
  }, []);

  const fetchBuses = async () => {
    try {
      setLoading(true);
      const response = await busAPI.getAll();
      setBuses(response.data.buses || []);
    } catch (err: any) {
      setError('Failed to fetch buses');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      setLoading(true);

      const busData = {
        ...formData,
        price: parseFloat(formData.price),
        totalSeats: parseInt(formData.totalSeats),
      };

      if (editingBus) {
        await adminAPI.updateBus(editingBus._id, busData);
        setSuccess('Bus updated successfully!');
      } else {
        await adminAPI.addBus(busData);
        setSuccess('Bus added successfully!');
      }

      resetForm();
      fetchBuses();
      setShowAddForm(false);
      setEditingBus(null);

      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save bus');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (bus: Bus) => {
    setEditingBus(bus);
    setFormData({
      busNumber: bus.busNumber,
      busName: bus.busName,
      busType: bus.busType,
      operator: bus.operator,
      from: bus.from,
      to: bus.to,
      departureTime: bus.departureTime,
      arrivalTime: bus.arrivalTime,
      duration: bus.duration,
      price: bus.price.toString(),
      totalSeats: bus.totalSeats.toString(),
      seatLayout: bus.seatLayout,
      amenities: bus.amenities,
      boardingPoints: bus.boardingPoints,
      droppingPoints: bus.droppingPoints,
      operatingDays: bus.operatingDays,
      isActive: bus.isActive,
    });
    setShowAddForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this bus?')) return;

    try {
      setLoading(true);
      await adminAPI.deleteBus(id);
      setSuccess('Bus deleted successfully!');
      fetchBuses();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to delete bus');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      busNumber: '',
      busName: '',
      busType: 'AC',
      operator: '',
      from: '',
      to: '',
      departureTime: '',
      arrivalTime: '',
      duration: '',
      price: '',
      totalSeats: '',
      seatLayout: '2x2',
      amenities: [],
      boardingPoints: [{ location: '', time: '' }],
      droppingPoints: [{ location: '', time: '' }],
      operatingDays: [],
      isActive: true,
    });
  };

  const addBoardingPoint = () => {
    setFormData({
      ...formData,
      boardingPoints: [...formData.boardingPoints, { location: '', time: '' }],
    });
  };

  const addDroppingPoint = () => {
    setFormData({
      ...formData,
      droppingPoints: [...formData.droppingPoints, { location: '', time: '' }],
    });
  };

  const filteredBuses = buses.filter(bus =>
    bus.busName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    bus.busNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
    bus.from.toLowerCase().includes(searchTerm.toLowerCase()) ||
    bus.to.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Bus Management</h1>
        <button
          onClick={() => {
            setShowAddForm(true);
            setEditingBus(null);
            resetForm();
          }}
          className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-white px-4 py-2 rounded-lg transition"
        >
          <Plus className="w-5 h-5" />
          Add New Bus
        </button>
      </div>

      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-4 p-4 bg-green-50 border border-green-200 text-green-700 rounded-lg">
          {success}
        </div>
      )}

      {showAddForm ? (
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <h2 className="text-2xl font-bold mb-6">
            {editingBus ? 'Edit Bus' : 'Add New Bus'}
          </h2>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Bus Number *</label>
                <input
                  type="text"
                  required
                  value={formData.busNumber}
                  onChange={(e) => setFormData({ ...formData, busNumber: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary outline-none"
                  placeholder="MH12AB1234"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Bus Name *</label>
                <input
                  type="text"
                  required
                  value={formData.busName}
                  onChange={(e) => setFormData({ ...formData, busName: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary outline-none"
                  placeholder="Mumbai Express"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Bus Type *</label>
                <select
                  required
                  value={formData.busType}
                  onChange={(e) => setFormData({ ...formData, busType: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary outline-none"
                >
                  {busTypes.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Operator *</label>
                <input
                  type="text"
                  required
                  value={formData.operator}
                  onChange={(e) => setFormData({ ...formData, operator: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary outline-none"
                  placeholder="RedBus Travels"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">From *</label>
                <input
                  type="text"
                  required
                  value={formData.from}
                  onChange={(e) => setFormData({ ...formData, from: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary outline-none"
                  placeholder="Mumbai"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">To *</label>
                <input
                  type="text"
                  required
                  value={formData.to}
                  onChange={(e) => setFormData({ ...formData, to: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary outline-none"
                  placeholder="Pune"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Departure Time *</label>
                <input
                  type="text"
                  required
                  value={formData.departureTime}
                  onChange={(e) => setFormData({ ...formData, departureTime: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary outline-none"
                  placeholder="10:00 AM"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Arrival Time *</label>
                <input
                  type="text"
                  required
                  value={formData.arrivalTime}
                  onChange={(e) => setFormData({ ...formData, arrivalTime: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary outline-none"
                  placeholder="2:00 PM"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Duration *</label>
                <input
                  type="text"
                  required
                  value={formData.duration}
                  onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary outline-none"
                  placeholder="4h"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Price (?) *</label>
                <input
                  type="number"
                  required
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary outline-none"
                  placeholder="500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Total Seats *</label>
                <input
                  type="number"
                  required
                  value={formData.totalSeats}
                  onChange={(e) => setFormData({ ...formData, totalSeats: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary outline-none"
                  placeholder="40"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Seat Layout *</label>
                <select
                  required
                  value={formData.seatLayout}
                  onChange={(e) => setFormData({ ...formData, seatLayout: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary outline-none"
                >
                  {seatLayouts.map(layout => (
                    <option key={layout} value={layout}>{layout}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Amenities */}
            <div>
              <label className="block text-sm font-medium mb-2">Amenities</label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                {amenitiesList.map(amenity => (
                  <label key={amenity} className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={formData.amenities.includes(amenity)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setFormData({
                            ...formData,
                            amenities: [...formData.amenities, amenity],
                          });
                        } else {
                          setFormData({
                            ...formData,
                            amenities: formData.amenities.filter(a => a !== amenity),
                          });
                        }
                      }}
                      className="rounded"
                    />
                    <span className="text-sm">{amenity}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Operating Days */}
            <div>
              <label className="block text-sm font-medium mb-2">Operating Days</label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                {weekDays.map(day => (
                  <label key={day} className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={formData.operatingDays.includes(day)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setFormData({
                            ...formData,
                            operatingDays: [...formData.operatingDays, day],
                          });
                        } else {
                          setFormData({
                            ...formData,
                            operatingDays: formData.operatingDays.filter(d => d !== day),
                          });
                        }
                      }}
                      className="rounded"
                    />
                    <span className="text-sm">{day}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Boarding Points */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-sm font-medium">Boarding Points</label>
                <button
                  type="button"
                  onClick={addBoardingPoint}
                  className="text-sm text-primary hover:underline"
                >
                  + Add Point
                </button>
              </div>
              {formData.boardingPoints.map((point, index) => (
                <div key={index} className="grid grid-cols-2 gap-2 mb-2">
                  <input
                    type="text"
                    value={point.location}
                    onChange={(e) => {
                      const updated = [...formData.boardingPoints];
                      updated[index].location = e.target.value;
                      setFormData({ ...formData, boardingPoints: updated });
                    }}
                    className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary outline-none"
                    placeholder="Location"
                  />
                  <input
                    type="text"
                    value={point.time}
                    onChange={(e) => {
                      const updated = [...formData.boardingPoints];
                      updated[index].time = e.target.value;
                      setFormData({ ...formData, boardingPoints: updated });
                    }}
                    className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary outline-none"
                    placeholder="Time (10:00 AM)"
                  />
                </div>
              ))}
            </div>

            {/* Dropping Points */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-sm font-medium">Dropping Points</label>
                <button
                  type="button"
                  onClick={addDroppingPoint}
                  className="text-sm text-primary hover:underline"
                >
                  + Add Point
                </button>
              </div>
              {formData.droppingPoints.map((point, index) => (
                <div key={index} className="grid grid-cols-2 gap-2 mb-2">
                  <input
                    type="text"
                    value={point.location}
                    onChange={(e) => {
                      const updated = [...formData.droppingPoints];
                      updated[index].location = e.target.value;
                      setFormData({ ...formData, droppingPoints: updated });
                    }}
                    className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary outline-none"
                    placeholder="Location"
                  />
                  <input
                    type="text"
                    value={point.time}
                    onChange={(e) => {
                      const updated = [...formData.droppingPoints];
                      updated[index].time = e.target.value;
                      setFormData({ ...formData, droppingPoints: updated });
                    }}
                    className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary outline-none"
                    placeholder="Time (2:00 PM)"
                  />
                </div>
              ))}
            </div>

            {/* Active Status */}
            <div>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  className="rounded"
                />
                <span className="text-sm font-medium">Bus is Active</span>
              </label>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 bg-primary hover:bg-primary/90 disabled:bg-gray-300 text-white py-3 rounded-lg font-medium transition"
              >
                {loading ? 'Saving...' : editingBus ? 'Update Bus' : 'Add Bus'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowAddForm(false);
                  setEditingBus(null);
                  resetForm();
                }}
                className="flex-1 border-2 border-gray-300 hover:border-gray-400 text-gray-700 py-3 rounded-lg font-medium transition"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      ) : (
        <>
          {/* Search Bar */}
          <div className="mb-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search by bus name, number, route..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-11 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary outline-none"
              />
            </div>
          </div>

          {/* Bus List */}
          <div className="grid gap-4">
            {loading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
                <p className="mt-4 text-gray-600">Loading buses...</p>
              </div>
            ) : filteredBuses.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-lg">
                <BusIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600">No buses found</p>
              </div>
            ) : (
              filteredBuses.map((bus) => (
                <div key={bus._id} className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-xl font-bold">{bus.busName}</h3>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${bus.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                          {bus.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                      <p className="text-gray-600 mb-4">{bus.busNumber} • {bus.operator}</p>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <p className="text-sm text-gray-500">Route</p>
                          <p className="font-medium">{bus.from} ? {bus.to}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">Departure</p>
                          <p className="font-medium">{bus.departureTime}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">Duration</p>
                          <p className="font-medium">{bus.duration}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">Price</p>
                          <p className="font-medium">?{bus.price}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">Seats</p>
                          <p className="font-medium">{bus.availableSeats}/{bus.totalSeats}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">Type</p>
                          <p className="font-medium">{bus.busType}</p>
                        </div>
                      </div>

                      {bus.amenities.length > 0 && (
                        <div className="mt-4">
                          <p className="text-sm text-gray-500 mb-2">Amenities</p>
                          <div className="flex flex-wrap gap-2">
                            {bus.amenities.map((amenity) => (
                              <span key={amenity} className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                                {amenity}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="flex gap-2 ml-4">
                      <button
                        onClick={() => handleEdit(bus)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                      >
                        <Edit className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => handleDelete(bus._id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </>
      )}
    </div>
  );
}

