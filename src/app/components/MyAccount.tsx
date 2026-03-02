import { useState, useEffect } from "react";
import { ArrowLeft, User, Phone, Mail, Calendar, Users, Edit2, Save, X, CheckCircle, Loader2 } from "lucide-react";
import { getCurrentUser } from "@/utils/auth";
import api from "@/services/api";

interface MyAccountProps {
  onBack: () => void;
}

export function MyAccount({ onBack }: MyAccountProps) {
  const [user, setUser] = useState<any>(getCurrentUser());
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    name: "",
    email: "",
    gender: "",
    dob: "",
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setFetchLoading(true);
      const response = await api.get("/users/profile");
      if (response.data.success) {
        const u = response.data.user;
        setUser(u);
        setForm({
          name: u.name || "",
          email: u.email || "",
          gender: u.gender || "",
          dob: u.dob || "",
        });
      }
    } catch (err) {
      // fallback to localStorage user
      const u = getCurrentUser();
      if (u) {
        setForm({
          name: u.name || "",
          email: u.email || "",
          gender: u.gender || "",
          dob: u.dob || "",
        });
      }
    } finally {
      setFetchLoading(false);
    }
  };

  const handleSave = async () => {
    if (!form.name.trim()) {
      setError("Name is required");
      return;
    }
    try {
      setLoading(true);
      setError("");
      const response = await api.put("/users/profile", form);
      if (response.data.success) {
        const updatedUser = response.data.user;
        // Sync localStorage
        const stored = getCurrentUser();
        localStorage.setItem("user", JSON.stringify({ ...stored, ...updatedUser }));
        setUser(updatedUser);
        setEditing(false);
        setSuccess(true);
        setTimeout(() => setSuccess(false), 3000);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setForm({
      name: user?.name || "",
      email: user?.email || "",
      gender: user?.gender || "",
      dob: user?.dob || "",
    });
    setEditing(false);
    setError("");
  };

  const getInitials = (name: string) => {
    return name ? name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2) : "U";
  };

  if (fetchLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="w-12 h-12 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow sticky top-0 z-50">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center gap-4">
          <button onClick={onBack} className="text-gray-600 hover:text-primary transition">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">My Account</h1>
            <p className="text-sm text-gray-500">View and edit your profile</p>
          </div>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-8 space-y-6">

        {/* Avatar Card */}
        <div className="bg-white rounded-2xl shadow p-6 flex items-center gap-5">
          <div className="w-20 h-20 bg-primary rounded-full flex items-center justify-center text-white text-2xl font-bold flex-shrink-0">
            {getInitials(user?.name || "")}
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">{user?.name || "User"}</h2>
            <p className="text-gray-500">{user?.mobile}</p>
            <span className="inline-block mt-1 px-3 py-0.5 bg-green-100 text-green-700 text-xs rounded-full font-medium">
              ✓ Verified
            </span>
          </div>
        </div>

        {/* Success Banner */}
        {success && (
          <div className="flex items-center gap-3 p-4 bg-green-50 border border-green-200 rounded-xl text-green-700">
            <CheckCircle className="w-5 h-5 flex-shrink-0" />
            <span className="font-medium">Profile updated successfully!</span>
          </div>
        )}

        {/* Profile Details Card */}
        <div className="bg-white rounded-2xl shadow p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold text-gray-900">Profile Details</h3>
            {!editing ? (
              <button
                onClick={() => setEditing(true)}
                className="flex items-center gap-2 px-4 py-2 border-2 border-primary text-primary hover:bg-primary hover:text-white rounded-lg transition text-sm font-medium"
              >
                <Edit2 className="w-4 h-4" />
                Edit Profile
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  onClick={handleCancel}
                  className="flex items-center gap-2 px-4 py-2 border-2 border-gray-300 text-gray-600 hover:bg-gray-50 rounded-lg transition text-sm font-medium"
                >
                  <X className="w-4 h-4" />
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  disabled={loading}
                  className="flex items-center gap-2 px-4 py-2 bg-primary text-white hover:bg-primary/90 disabled:bg-gray-300 rounded-lg transition text-sm font-medium"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  Save
                </button>
              </div>
            )}
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
              {error}
            </div>
          )}

          <div className="space-y-5">
            {/* Name */}
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center flex-shrink-0">
                <User className="w-5 h-5 text-blue-600" />
              </div>
              <div className="flex-1">
                <p className="text-xs text-gray-500 mb-1">Full Name</p>
                {editing ? (
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none text-sm"
                    placeholder="Enter your full name"
                  />
                ) : (
                  <p className="font-medium text-gray-900">{user?.name || "Not set"}</p>
                )}
              </div>
            </div>

            {/* Mobile - always read only */}
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 bg-green-50 rounded-lg flex items-center justify-center flex-shrink-0">
                <Phone className="w-5 h-5 text-green-600" />
              </div>
              <div className="flex-1">
                <p className="text-xs text-gray-500 mb-1">Mobile Number</p>
                <p className="font-medium text-gray-900">{user?.mobile}</p>
                <p className="text-xs text-gray-400 mt-0.5">Mobile number cannot be changed</p>
              </div>
            </div>

            {/* Email */}
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 bg-purple-50 rounded-lg flex items-center justify-center flex-shrink-0">
                <Mail className="w-5 h-5 text-purple-600" />
              </div>
              <div className="flex-1">
                <p className="text-xs text-gray-500 mb-1">Email Address</p>
                {editing ? (
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none text-sm"
                    placeholder="Enter your email"
                  />
                ) : (
                  <p className="font-medium text-gray-900">{user?.email || "Not set"}</p>
                )}
              </div>
            </div>

            {/* Gender */}
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 bg-pink-50 rounded-lg flex items-center justify-center flex-shrink-0">
                <Users className="w-5 h-5 text-pink-600" />
              </div>
              <div className="flex-1">
                <p className="text-xs text-gray-500 mb-1">Gender</p>
                {editing ? (
                  <select
                    value={form.gender}
                    onChange={(e) => setForm({ ...form, gender: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none text-sm"
                  >
                    <option value="">Select gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                ) : (
                  <p className="font-medium text-gray-900">{user?.gender || "Not set"}</p>
                )}
              </div>
            </div>

            {/* Date of Birth */}
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 bg-orange-50 rounded-lg flex items-center justify-center flex-shrink-0">
                <Calendar className="w-5 h-5 text-orange-600" />
              </div>
              <div className="flex-1">
                <p className="text-xs text-gray-500 mb-1">Date of Birth</p>
                {editing ? (
                  <input
                    type="date"
                    value={form.dob}
                    onChange={(e) => setForm({ ...form, dob: e.target.value })}
                    max={new Date().toISOString().split("T")[0]}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none text-sm"
                  />
                ) : (
                  <p className="font-medium text-gray-900">
                    {user?.dob ? new Date(user.dob).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }) : "Not set"}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Member Since */}
        <div className="bg-white rounded-2xl shadow p-4 flex items-center justify-between">
          <span className="text-sm text-gray-500">Member since</span>
          <span className="text-sm font-medium text-gray-900">
            {user?.createdAt ? new Date(user.createdAt).toLocaleDateString("en-IN", { month: "long", year: "numeric" }) : "N/A"}
          </span>
        </div>

      </div>
    </div>
  );
}
