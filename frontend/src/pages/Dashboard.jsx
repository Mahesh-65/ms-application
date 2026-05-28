import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { bookingAPI } from '../services/api';
import InvoiceModal from '../components/InvoiceModal';
import { motion } from 'framer-motion';
import { Calendar, User, Mail, CreditCard, ClipboardList, ShieldAlert, Award, FileText, CheckCircle, Clock, XCircle, RefreshCw } from 'lucide-react';

const Dashboard = () => {
  const { user, updateProfile } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('bookings');
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Profile update fields
  const [name, setName] = useState(user ? user.name : '');
  const [email, setEmail] = useState(user ? user.email : '');
  const [profileSuccess, setProfileSuccess] = useState(false);
  const [profileError, setProfileError] = useState(null);
  const [updatingProfile, setUpdatingProfile] = useState(false);

  // Invoice Modal
  const [activeInvoiceBookingId, setActiveInvoiceBookingId] = useState(null);

  const fetchBookings = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await bookingAPI.getMyBookings();
      if (res.data && res.data.success) {
        setBookings(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching bookings:', err.message);
      setError('Could not retrieve booking history. Check booking-service.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }
    fetchBookings();
  }, [user]);

  // Sync state if user reloads/logs in
  useEffect(() => {
    if (user) {
      setName(user.name);
      setEmail(user.email);
    }
  }, [user]);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setUpdatingProfile(true);
    setProfileSuccess(false);
    setProfileError(null);

    try {
      const res = await updateProfile(name, email);
      if (res.success) {
        setProfileSuccess(true);
        setTimeout(() => setProfileSuccess(false), 5000);
      } else {
        setProfileError(res.message);
      }
    } catch (err) {
      setProfileError('Failed to execute profile changes.');
    } finally {
      setUpdatingProfile(false);
    }
  };

  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm('Are you sure you wish to cancel this reservation?')) return;
    try {
      const res = await bookingAPI.cancel(bookingId);
      if (res.data && res.data.success) {
        // Refetch/update locally
        setBookings(
          bookings.map((b) =>
            b._id === bookingId ? { ...b, status: 'Cancelled' } : b
          )
        );
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to cancel reservation.');
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Confirmed':
        return (
          <span className="inline-flex items-center gap-1 bg-green-950/15 border border-green-500/30 text-green-400 text-[9px] font-semibold tracking-widest uppercase px-2.5 py-0.5 rounded-sm">
            <CheckCircle size={10} /> Confirmed
          </span>
        );
      case 'Pending':
        return (
          <span className="inline-flex items-center gap-1 bg-yellow-950/15 border border-yellow-500/30 text-yellow-400 text-[9px] font-semibold tracking-widest uppercase px-2.5 py-0.5 rounded-sm animate-pulse">
            <Clock size={10} /> Pending Settlement
          </span>
        );
      case 'Cancelled':
        return (
          <span className="inline-flex items-center gap-1 bg-red-950/15 border border-red-500/30 text-red-400 text-[9px] font-semibold tracking-widest uppercase px-2.5 py-0.5 rounded-sm">
            <XCircle size={10} /> Cancelled
          </span>
        );
      default:
        return null;
    }
  };

  // Calculations for dashboard indicators
  const totalSpent = bookings
    .filter((b) => b.status === 'Confirmed')
    .reduce((sum, b) => sum + b.totalPrice, 0);

  const activeReservesCount = bookings.filter((b) => b.status !== 'Cancelled').length;

  return (
    <div className="min-h-screen bg-luxury-charcoal pt-32 pb-20">
      <div className="max-w-7xl mx-auto px-6 space-y-10">
        
        {/* Dashboard Title & Quick Stats */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border-b border-white/5 pb-8">
          <div>
            <span className="text-xs font-semibold tracking-[0.25em] text-luxury-gold uppercase">Personal Sanctuary</span>
            <h1 className="font-serif text-3xl md:text-4xl text-white font-light mt-1">
              Guest Dashboard
            </h1>
          </div>

          <div className="flex space-x-6">
            <div className="bg-luxury-bronze/40 border border-white/5 p-4 rounded-sm min-w-[120px] text-center shadow-lg shadow-black/10">
              <span className="text-[9px] tracking-widest text-zinc-500 uppercase font-semibold">Active Stays</span>
              <div className="text-2xl font-serif text-white font-light mt-1">{activeReservesCount}</div>
            </div>
            <div className="bg-luxury-bronze/40 border border-white/5 p-4 rounded-sm min-w-[150px] text-center shadow-lg shadow-black/10">
              <span className="text-[9px] tracking-widest text-zinc-500 uppercase font-semibold">Total Investment</span>
              <div className="text-2xl font-serif text-luxury-gold font-light mt-1">${totalSpent}</div>
            </div>
          </div>
        </div>

        {/* Layout Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
          
          {/* Dashboard Menu Buttons */}
          <div className="lg:col-span-1 glass-panel p-4 rounded-sm space-y-2">
            <button
              onClick={() => setActiveTab('bookings')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-sm text-xs font-semibold tracking-widest uppercase transition-colors duration-300 ${
                activeTab === 'bookings'
                  ? 'bg-luxury-gold/5 border border-luxury-gold text-luxury-gold'
                  : 'border border-transparent text-zinc-400 hover:text-white hover:bg-white/[0.02]'
              }`}
            >
              <ClipboardList size={15} /> My Bookings
            </button>
            <button
              onClick={() => setActiveTab('profile')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-sm text-xs font-semibold tracking-widest uppercase transition-colors duration-300 ${
                activeTab === 'profile'
                  ? 'bg-luxury-gold/5 border border-luxury-gold text-luxury-gold'
                  : 'border border-transparent text-zinc-400 hover:text-white hover:bg-white/[0.02]'
              }`}
            >
              <User size={15} /> Edit Profile
            </button>
          </div>

          {/* Core Content Area */}
          <div className="lg:col-span-3">
            {activeTab === 'bookings' ? (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h3 className="font-serif text-xl text-white font-light">Reservation Records</h3>
                  <button
                    onClick={fetchBookings}
                    className="text-zinc-500 hover:text-luxury-gold transition-colors"
                    title="Refresh Log"
                  >
                    <RefreshCw size={14} />
                  </button>
                </div>

                {error && (
                  <div className="glass-panel p-8 text-center text-luxury-gold text-xs rounded-sm border-red-500/20">
                    {error}
                  </div>
                )}

                {loading ? (
                  <div className="space-y-4">
                    {[...Array(2)].map((_, i) => (
                      <div key={i} className="bg-luxury-bronze/20 border border-white/5 h-36 rounded-sm animate-pulse" />
                    ))}
                  </div>
                ) : bookings.length === 0 ? (
                  <div className="text-center py-16 bg-luxury-bronze/10 border border-white/5 rounded-sm">
                    <p className="text-zinc-500 text-xs font-light">You have no recorded stays at any Aurelia destinations.</p>
                    <button
                      onClick={() => navigate('/hotels')}
                      className="mt-4 inline-flex px-6 py-2 bg-gold-gradient text-black font-semibold text-xs tracking-widest uppercase rounded-sm hover:brightness-95 transition-all"
                    >
                      Book Your Stay
                    </button>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {bookings.map((booking) => (
                      <div
                        key={booking._id}
                        className="bg-luxury-bronze/30 border border-white/5 rounded-sm p-6 flex flex-col md:flex-row justify-between gap-6 shadow-xl shadow-black/15 hover:border-white/10 transition-colors"
                      >
                        {/* Summary Details */}
                        <div className="space-y-4 flex-1">
                          <div className="flex flex-wrap items-center gap-3">
                            <span className="text-[10px] text-zinc-500 font-manrope font-semibold tracking-widest">
                              ID: {booking._id.substr(0, 10).toUpperCase()}
                            </span>
                            {getStatusBadge(booking.status)}
                          </div>
                          
                          <div className="space-y-1">
                            <h4 className="font-serif text-lg text-white font-medium">{booking.hotelName}</h4>
                            <p className="text-xs text-luxury-champagne font-light">{booking.roomName} Suite Class</p>
                          </div>

                          <div className="grid grid-cols-2 gap-4 pt-2">
                            <div className="flex items-center gap-2 text-[10px] text-zinc-400">
                              <Calendar size={12} className="text-luxury-champagne" />
                              <span>
                                {new Date(booking.checkInDate).toLocaleDateString()} – {new Date(booking.checkOutDate).toLocaleDateString()}
                              </span>
                            </div>
                            <div className="flex items-center gap-2 text-[10px] text-zinc-400">
                              <User size={12} className="text-luxury-champagne" />
                              <span>For: {booking.guestName}</span>
                            </div>
                          </div>
                        </div>

                        {/* Pricing details & action buttons */}
                        <div className="flex flex-col justify-between items-start md:items-end gap-4 min-w-[150px] border-t md:border-t-0 md:border-l border-white/5 pt-4 md:pt-0 md:pl-6">
                          <div className="text-left md:text-right">
                            <span className="text-[9px] tracking-widest text-zinc-500 uppercase block font-semibold">Total Settle</span>
                            <span className="text-lg font-manrope font-bold text-white">
                              $<span className="text-luxury-gold">{booking.totalPrice}</span>
                            </span>
                          </div>

                          <div className="flex gap-2 w-full">
                            {booking.status === 'Confirmed' && (
                              <button
                                onClick={() => setActiveInvoiceBookingId(booking._id)}
                                className="flex-1 bg-zinc-900 border border-white/10 hover:border-luxury-gold text-zinc-300 hover:text-luxury-gold py-2 text-[9px] tracking-widest uppercase font-semibold rounded-sm transition-all flex items-center justify-center gap-1"
                              >
                                <FileText size={10} /> Invoice
                              </button>
                            )}

                            {(booking.status === 'Pending' || booking.status === 'Confirmed') && (
                              <button
                                onClick={() => handleCancelBooking(booking._id)}
                                className="flex-1 bg-red-950/15 border border-red-500/20 text-red-400 hover:bg-red-950/25 py-2 text-[9px] tracking-widest uppercase font-semibold rounded-sm transition-all"
                              >
                                Cancel
                              </button>
                            )}
                          </div>
                        </div>

                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="glass-panel p-8 rounded-sm space-y-6">
                <h3 className="font-serif text-xl text-white font-light border-b border-white/5 pb-4">
                  Account Particulars
                </h3>

                {profileSuccess && (
                  <div className="p-3 bg-green-950/15 border border-green-500/20 text-green-400 text-xs rounded-sm text-center">
                    Profile successfully updated in Auth DB records.
                  </div>
                )}

                {profileError && (
                  <div className="p-3 bg-red-950/15 border border-red-500/20 text-red-400 text-xs rounded-sm text-center">
                    {profileError}
                  </div>
                )}

                <form onSubmit={handleUpdateProfile} className="space-y-4 max-w-md">
                  <div className="space-y-1.5">
                    <label className="block text-[10px] tracking-widest text-zinc-400 uppercase font-semibold">User ID Reference</label>
                    <input
                      type="text"
                      disabled
                      value={user ? user.id : ''}
                      className="w-full bg-zinc-950/40 border border-white/5 rounded-sm py-2 px-3 text-xs text-zinc-600 focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-[10px] tracking-widest text-zinc-400 uppercase font-semibold">Full Name</label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full bg-zinc-950 border border-white/10 rounded-sm py-2.5 px-3 text-xs text-white focus:outline-none focus:border-luxury-gold"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-[10px] tracking-widest text-zinc-400 uppercase font-semibold">Email Address</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-zinc-950 border border-white/10 rounded-sm py-2.5 px-3 text-xs text-white focus:outline-none focus:border-luxury-gold"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={updatingProfile}
                    className="bg-gold-gradient text-black font-semibold text-xs tracking-widest uppercase px-6 py-3 rounded-sm hover:brightness-95 transition-all"
                  >
                    {updatingProfile ? 'Executing...' : 'Save Profile Changes'}
                  </button>
                </form>
              </div>
            )}
          </div>

        </div>
      </div>

      {/* Invoice receipt Modal overlay */}
      {activeInvoiceBookingId && (
        <InvoiceModal
          bookingId={activeInvoiceBookingId}
          onClose={() => setActiveInvoiceBookingId(null)}
        />
      )}

    </div>
  );
};

export default Dashboard;
