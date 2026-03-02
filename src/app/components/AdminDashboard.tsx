import { useState, useEffect } from "react";
import { LogOut, Bus, BookOpen, Users, BarChart3 } from "lucide-react";
import { AdminBusManagement } from "./AdminBusManagement";
import { AdminBookingManagement } from "./AdminBookingManagement";
import { AdminUserManagement } from "./AdminUserManagement";
import { getCurrentAdmin } from "@/utils/auth";
import { adminAPI, busAPI } from "@/services/api";

interface AdminDashboardProps {
  onLogout: () => void;
}

interface DashboardStats {
  totalBuses: number;
  activeBuses: number;
  totalBookings: number;
  totalUsers: number;
  todayBookings: number;
  totalRevenue: number;
}

export function AdminDashboard({ onLogout }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'buses' | 'bookings' | 'users'>('dashboard');
  const [stats, setStats] = useState<DashboardStats>({
    totalBuses: 0,
    activeBuses: 0,
    totalBookings: 0,
    totalUsers: 0,
    todayBookings: 0,
    totalRevenue: 0
  });
  const [loading, setLoading] = useState(false);
  const admin = getCurrentAdmin();

  const tabs = [
    { id: 'dashboard' as const, name: 'Dashboard', icon: BarChart3 },
    { id: 'buses' as const, name: 'Manage Buses', icon: Bus },
    { id: 'bookings' as const, name: 'Bookings', icon: BookOpen },
    { id: 'users' as const, name: 'Users', icon: Users },
  ];

  useEffect(() => {
    if (activeTab === 'dashboard') {
      fetchDashboardStats();
    }
  }, [activeTab]);

  const fetchDashboardStats = async () => {
    try {
      setLoading(true);
      const response = await adminAPI.getDashboard();
      
      if (response.data.success) {
        setStats(response.data.stats);
      }
    } catch (error) {
      console.error('Failed to fetch dashboard stats:', error);
      try {
        const busResponse = await busAPI.getAll();
        if (busResponse.data.success) {
          setStats(prev => ({
            ...prev,
            totalBuses: busResponse.data.count || 0,
            activeBuses: busResponse.data.buses?.filter((b: any) => b.isActive).length || 0
          }));
        }
      } catch (err) {
        console.error('Failed to fetch buses:', err);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-slate-800 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold">Admin Portal</h1>
            <p className="text-sm text-slate-300">{admin?.name || 'Administrator'}</p>
          </div>
          <button
            onClick={onLogout}
            className="flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg transition"
          >
            <LogOut className="w-5 h-5" />
            Logout
          </button>
        </div>
      </header>

      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex gap-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={'px-6 py-4 font-medium transition flex items-center gap-2 ' + (activeTab === tab.id ? 'text-primary border-b-2 border-primary' : 'text-gray-600 hover:text-gray-900')}
                >
                  <Icon className="w-5 h-5" />
                  {tab.name}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto">
        {activeTab === 'dashboard' && (
          <div className="p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">Dashboard Overview</h2>
              <button
                onClick={fetchDashboardStats}
                disabled={loading}
                className="px-4 py-2 bg-primary hover:bg-primary/90 text-white rounded-lg transition disabled:bg-gray-300"
              >
                {loading ? 'Refreshing...' : 'Refresh'}
              </button>
            </div>

            {loading && stats.totalBuses === 0 ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
                <p className="mt-4 text-gray-600">Loading dashboard...</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-blue-100 rounded-lg">
                      <Bus className="w-6 h-6 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Total Buses</p>
                      <p className="text-2xl font-bold">{stats.totalBuses}</p>
                      <p className="text-xs text-gray-500 mt-1">
                        {stats.activeBuses} active
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-green-100 rounded-lg">
                      <BookOpen className="w-6 h-6 text-green-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Total Bookings</p>
                      <p className="text-2xl font-bold">{stats.totalBookings}</p>
                      <p className="text-xs text-gray-500 mt-1">
                        {stats.todayBookings} today
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-purple-100 rounded-lg">
                      <Users className="w-6 h-6 text-purple-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Total Users</p>
                      <p className="text-2xl font-bold">{stats.totalUsers}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-yellow-100 rounded-lg">
                      <BarChart3 className="w-6 h-6 text-yellow-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Total Revenue</p>
                      <p className="text-2xl font-bold">₹{stats.totalRevenue.toLocaleString()}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {!loading && stats.totalBuses > 0 && (
              <div className="mt-8 bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-bold mb-4">Quick Stats</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <p className="text-sm text-gray-600">Active Buses</p>
                    <p className="text-xl font-bold text-green-600">
                      {stats.activeBuses} / {stats.totalBuses}
                    </p>
                    <div className="mt-2 bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-green-600 h-2 rounded-full transition-all duration-500"
                        style={{ width: stats.totalBuses > 0 ? ((stats.activeBuses / stats.totalBuses) * 100) + '%' : '0%' }}
                      ></div>
                    </div>
                  </div>

                  <div className="p-4 bg-gray-50 rounded-lg">
                    <p className="text-sm text-gray-600">Booking Rate</p>
                    <p className="text-xl font-bold text-blue-600">
                      {stats.totalBookings > 0 ? ((stats.todayBookings / stats.totalBookings) * 100).toFixed(1) : 0}%
                    </p>
                    <p className="text-xs text-gray-500 mt-1">Today vs Total</p>
                  </div>

                  <div className="p-4 bg-gray-50 rounded-lg">
                    <p className="text-sm text-gray-600">Avg. Revenue per Booking</p>
                    <p className="text-xl font-bold text-yellow-600">
                      ₹{stats.totalBookings > 0 ? (stats.totalRevenue / stats.totalBookings).toFixed(0) : 0}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'buses' && <AdminBusManagement />}
        {activeTab === 'bookings' && <AdminBookingManagement />}
        {activeTab === 'users' && <AdminUserManagement />}
      </div>
    </div>
  );
}
