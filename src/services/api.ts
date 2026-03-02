import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use(
  (config: any) => {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = 'Bearer ' + token;
    return config;
  },
  (error: any) => Promise.reject(error)
);

api.interceptors.response.use(
  (response: any) => response,
  (error: any) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  sendOTP: (mobile: string) => api.post('/auth/send-otp', { mobile }),
  verifyOTP: (mobile: string, otp: string) => api.post('/auth/verify-otp', { mobile, otp }),
  devLogin: (mobile: string) => api.post('/auth/dev-login', { mobile }),
  googleLogin: (data: any) => api.post('/auth/google-login', data),
  adminLogin: (email: string, password: string) => api.post('/auth/admin-login', { email, password }),
};

export const busAPI = {
  search: (from: string, to: string, date?: string) => api.get('/buses/search', { params: { from, to, date } }),
  getAll: () => api.get('/buses/all'),
  getById: (id: string | number) => api.get('/buses/' + id),
  getSeats: (id: string | number, date?: string) => api.get('/buses/' + id + '/seats', { params: { date } }),
};

export const bookingAPI = {
  create: (data: any) => api.post('/bookings', data),
  getMyBookings: () => api.get('/bookings'),
  getById: (id: string | number) => api.get('/bookings/' + id),
  cancel: (id: string | number, reason?: string) => api.put('/bookings/' + id + '/cancel', { cancellationReason: reason }),
};

export const userAPI = {
  getProfile: () => api.get('/users/profile'),
  updateProfile: (data: { name?: string; email?: string; gender?: string; dob?: string }) => api.put('/users/profile', data),
};

export const walletAPI = {
  get: () => api.get('/wallet'),
  topup: (amount: number) => api.post('/wallet/topup', { amount }),
  verifyTopup: (data: { topupId: string; orderId?: string; status?: string }) => api.post('/wallet/topup/verify', data),
  pay: (bookingId: string) => api.post('/wallet/pay', { bookingId }),
};

export const paymentAPI = {
  createOrder: (data: any) => api.post('/payments/create-order', data),
  verify: (data: any) => api.post('/payments/verify', data),
  getStatus: (bookingId: string | number) => api.get('/payments/status/' + bookingId),
};

export const adminAPI = {
  getDashboard: () => api.get('/admin/dashboard'),
  addBus: (data: any) => api.post('/admin/buses', data),
  updateBus: (id: string | number, data: any) => api.put('/admin/buses/' + id, data),
  deleteBus: (id: string | number) => api.delete('/admin/buses/' + id),
  getAllBookings: (params: any) => api.get('/admin/bookings', { params }),
  getAllUsers: () => api.get('/admin/users'),
  getAllBuses: () => api.get('/buses/all'),
};

export default api;
