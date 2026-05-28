import axios from 'axios';

const AUTH_URL = import.meta.env.VITE_AUTH_API || 'http://localhost:5001/api/auth';
const HOTEL_URL = import.meta.env.VITE_HOTEL_API || 'http://localhost:5002/api/hotels';
const BOOKING_URL = import.meta.env.VITE_BOOKING_API || 'http://localhost:5003/api/bookings';
const PAYMENT_URL = import.meta.env.VITE_PAYMENT_API || 'http://localhost:5004/api/payments';

// Helper to configure authorization headers
const getHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    headers: {
      Authorization: token ? `Bearer ${token}` : '',
      'Content-Type': 'application/json'
    }
  };
};

export const authAPI = {
  register: (data) => axios.post(`${AUTH_URL}/register`, data),
  login: (data) => axios.post(`${AUTH_URL}/login`, data),
  getProfile: () => axios.get(`${AUTH_URL}/profile`, getHeaders()),
  updateProfile: (data) => axios.put(`${AUTH_URL}/profile`, data, getHeaders())
};

export const hotelAPI = {
  getAll: (params) => axios.get(HOTEL_URL, { params }),
  getOne: (id) => axios.get(`${HOTEL_URL}/${id}`),
  create: (data) => axios.post(HOTEL_URL, data, getHeaders()),
  update: (id, data) => axios.put(`${HOTEL_URL}/${id}`, data, getHeaders()),
  delete: (id) => axios.delete(`${HOTEL_URL}/${id}`, getHeaders())
};

export const bookingAPI = {
  checkAvailability: (data) => axios.post(`${BOOKING_URL}/check-availability`, data),
  create: (data) => axios.post(BOOKING_URL, data, getHeaders()),
  getMyBookings: () => axios.get(`${BOOKING_URL}/my-bookings`, getHeaders()),
  getOne: (id) => axios.get(`${BOOKING_URL}/${id}`, getHeaders()),
  cancel: (id) => axios.post(`${BOOKING_URL}/${id}/cancel`, {}, getHeaders()),
  getAll: () => axios.get(`${BOOKING_URL}/admin/all`, getHeaders())
};

export const paymentAPI = {
  process: (data) => axios.post(`${PAYMENT_URL}/process`, data, getHeaders()),
  getHistory: () => axios.get(`${PAYMENT_URL}/history`, getHeaders()),
  getInvoice: (bookingId) => axios.get(`${PAYMENT_URL}/invoice/${bookingId}`, getHeaders())
};
