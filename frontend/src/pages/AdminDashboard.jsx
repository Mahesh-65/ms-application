import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { hotelAPI, bookingAPI } from '../services/api';
import { motion, AnimatePresence } from 'framer-motion';
import { Building, ClipboardList, Shield, Plus, Edit, Trash2, X, PlusCircle, CheckCircle, AlertTriangle, HelpCircle } from 'lucide-react';

const AdminDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('hotels');
  const [hotels, setHotels] = useState([]);
  const [bookings, setBookings] = useState([]);
  
  const [loadingHotels, setLoadingHotels] = useState(true);
  const [loadingBookings, setLoadingBookings] = useState(true);
  
  // Hotel form modal state
  const [showHotelModal, setShowHotelModal] = useState(false);
  const [editingHotel, setEditingHotel] = useState(null);
  
  // Form fields
  const [hotelName, setHotelName] = useState('');
  const [hotelDesc, setHotelDesc] = useState('');
  const [hotelCity, setHotelCity] = useState('');
  const [hotelAddress, setHotelAddress] = useState('');
  const [hotelRating, setHotelRating] = useState('5');
  const [hotelImages, setHotelImages] = useState('');
  const [hotelAmenities, setHotelAmenities] = useState('');
  const [hotelRooms, setHotelRooms] = useState([]);

  // Room input helper inside Hotel Modal
  const [roomName, setRoomName] = useState('');
  const [roomType, setRoomType] = useState('Deluxe');
  const [roomPrice, setRoomPrice] = useState('');
  const [roomCapacity, setRoomCapacity] = useState('2');
  const [roomInventory, setRoomInventory] = useState('5');
  const [roomDesc, setRoomDesc] = useState('');

  const fetchAdminData = async () => {
    setLoadingHotels(true);
    setLoadingBookings(true);
    try {
      const hotelsRes = await hotelAPI.getAll();
      if (hotelsRes.data && hotelsRes.data.success) {
        setHotels(hotelsRes.data.data);
      }

      const bookingsRes = await bookingAPI.getAll();
      if (bookingsRes.data && bookingsRes.data.success) {
        setBookings(bookingsRes.data.data);
      }
    } catch (err) {
      console.error('Failed to load admin dataset:', err.message);
    } finally {
      setLoadingHotels(false);
      setLoadingBookings(false);
    }
  };

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/');
      return;
    }
    fetchAdminData();
  }, [user]);

  const handleOpenCreateModal = () => {
    setEditingHotel(null);
    setHotelName('');
    setHotelDesc('');
    setHotelCity('');
    setHotelAddress('');
    setHotelRating('5');
    setHotelImages('');
    setHotelAmenities('');
    setHotelRooms([]);
    setShowHotelModal(true);
  };

  const handleOpenEditModal = (hotel) => {
    setEditingHotel(hotel);
    setHotelName(hotel.name);
    setHotelDesc(hotel.description);
    setHotelCity(hotel.city);
    setHotelAddress(hotel.address);
    setHotelRating(hotel.rating.toString());
    setHotelImages(hotel.images.join(', '));
    setHotelAmenities(hotel.amenities.join(', '));
    setHotelRooms(hotel.rooms);
    setShowHotelModal(true);
  };

  const handleAddRoomToForm = () => {
    if (!roomName || !roomPrice) return;
    const newRoom = {
      name: roomName,
      type: roomType,
      pricePerNight: Number(roomPrice),
      capacity: Number(roomCapacity),
      totalRooms: Number(roomInventory),
      description: roomDesc,
      amenities: []
    };
    setHotelRooms([...hotelRooms, newRoom]);
    setRoomName('');
    setRoomPrice('');
    setRoomDesc('');
  };

  const handleRemoveRoomFromForm = (idx) => {
    setHotelRooms(hotelRooms.filter((_, i) => i !== idx));
  };

  const handleSubmitHotel = async (e) => {
    e.preventDefault();
    const payload = {
      name: hotelName,
      description: hotelDesc,
      city: hotelCity,
      address: hotelAddress,
      rating: Number(hotelRating),
      images: hotelImages.split(',').map((img) => img.trim()).filter(Boolean),
      amenities: hotelAmenities.split(',').map((am) => am.trim()).filter(Boolean),
      rooms: hotelRooms
    };

    try {
      if (editingHotel) {
        await hotelAPI.update(editingHotel._id, payload);
      } else {
        await hotelAPI.create(payload);
      }
      setShowHotelModal(false);
      fetchAdminData();
    } catch (err) {
      alert(err.response?.data?.message || 'Error saving hotel details.');
    }
  };

  const handleDeleteHotel = async (id) => {
    if (!window.confirm('Delete this hotel registry? This action is permanent.')) return;
    try {
      await hotelAPI.delete(id);
      fetchAdminData();
    } catch (err) {
      alert('Failed to delete property.');
    }
  };

  // Stats Calculations
  const revenue = bookings
    .filter((b) => b.status === 'Confirmed')
    .reduce((sum, b) => sum + b.totalPrice, 0);

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Confirmed':
        return <CheckCircle size={14} className="text-green-500" />;
      case 'Pending':
        return <AlertTriangle size={14} className="text-yellow-500 animate-pulse" />;
      case 'Cancelled':
        return <X className="text-red-500" size={14} />;
      default:
        return <HelpCircle size={14} className="text-zinc-500" />;
    }
  };

  return (
    <div className="min-h-screen bg-luxury-charcoal pt-32 pb-20">
      <div className="max-w-7xl mx-auto px-6 space-y-10">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border-b border-white/5 pb-8">
          <div>
            <span className="text-xs font-semibold tracking-[0.25em] text-luxury-champagne flex items-center gap-1.5 uppercase">
              <Shield size={12} /> Aurelia Executive Command
            </span>
            <h1 className="font-serif text-3xl md:text-4xl text-white font-light mt-1">
              Concierge Management Panel
            </h1>
          </div>

          <div className="flex space-x-6">
            <div className="bg-luxury-bronze/40 border border-white/5 p-4 rounded-sm min-w-[100px] text-center shadow-lg">
              <span className="text-[9px] tracking-widest text-zinc-500 uppercase font-semibold">Resorts</span>
              <div className="text-2xl font-serif text-white font-light mt-1">{hotels.length}</div>
            </div>
            <div className="bg-luxury-bronze/40 border border-white/5 p-4 rounded-sm min-w-[120px] text-center shadow-lg">
              <span className="text-[9px] tracking-widest text-zinc-500 uppercase font-semibold">Bookings Logged</span>
              <div className="text-2xl font-serif text-white font-light mt-1">{bookings.length}</div>
            </div>
            <div className="bg-luxury-bronze/40 border border-white/5 p-4 rounded-sm min-w-[150px] text-center shadow-lg">
              <span className="text-[9px] tracking-widest text-zinc-500 uppercase font-semibold">Estimated Gross</span>
              <div className="text-2xl font-serif text-luxury-gold font-light mt-1">${revenue}</div>
            </div>
          </div>
        </div>

        {/* Layout Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
          
          {/* Navigation panel */}
          <div className="lg:col-span-1 glass-panel p-4 rounded-sm space-y-2">
            <button
              onClick={() => setActiveTab('hotels')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-sm text-xs font-semibold tracking-widest uppercase transition-colors duration-300 ${
                activeTab === 'hotels'
                  ? 'bg-luxury-gold/5 border border-luxury-gold text-luxury-gold'
                  : 'border border-transparent text-zinc-400 hover:text-white hover:bg-white/[0.02]'
              }`}
            >
              <Building size={15} /> Properties
            </button>
            <button
              onClick={() => setActiveTab('bookings')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-sm text-xs font-semibold tracking-widest uppercase transition-colors duration-300 ${
                activeTab === 'bookings'
                  ? 'bg-luxury-gold/5 border border-luxury-gold text-luxury-gold'
                  : 'border border-transparent text-zinc-400 hover:text-white hover:bg-white/[0.02]'
              }`}
            >
              <ClipboardList size={15} /> Bookings Log
            </button>
          </div>

          {/* Table list sheets */}
          <div className="lg:col-span-4 space-y-6">
            
            {activeTab === 'hotels' ? (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h3 className="font-serif text-xl text-white font-light">Hotel Directories</h3>
                  <button
                    onClick={handleOpenCreateModal}
                    className="bg-gold-gradient text-black text-xs font-semibold tracking-widest uppercase px-4 py-2.5 rounded-sm hover:brightness-95 transition-all flex items-center gap-2"
                  >
                    <Plus size={14} /> Add Hotel
                  </button>
                </div>

                {loadingHotels ? (
                  <div className="h-40 bg-luxury-bronze/10 border border-white/5 rounded-sm animate-pulse" />
                ) : (
                  <div className="border border-white/5 rounded-sm overflow-hidden bg-luxury-bronze/10">
                    <table className="w-full text-left text-xs font-light">
                      <thead className="bg-white/[0.02] text-[10px] tracking-widest uppercase text-zinc-500 border-b border-white/5">
                        <tr>
                          <th className="py-3.5 px-6">Hotel Detail</th>
                          <th className="py-3.5 px-6">Location</th>
                          <th className="py-3.5 px-6 text-center">Suite Classes</th>
                          <th className="py-3.5 px-6 text-center">Rating</th>
                          <th className="py-3.5 px-6 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5 text-zinc-300">
                        {hotels.map((h) => (
                          <tr key={h._id} className="hover:bg-white/[0.01] transition-colors">
                            <td className="py-4 px-6">
                              <span className="font-serif text-sm font-medium text-white block">{h.name}</span>
                              <span className="text-[10px] text-zinc-500 font-light block line-clamp-1 mt-0.5 max-w-sm">{h.description}</span>
                            </td>
                            <td className="py-4 px-6">{h.city}</td>
                            <td className="py-4 px-6 text-center font-manrope">{h.rooms?.length || 0} classes</td>
                            <td className="py-4 px-6 text-center font-manrope font-medium text-luxury-gold">{h.rating.toFixed(1)} ★</td>
                            <td className="py-4 px-6 text-right">
                              <div className="flex justify-end gap-3">
                                <button
                                  onClick={() => handleOpenEditModal(h)}
                                  className="text-zinc-500 hover:text-luxury-gold transition-colors"
                                  title="Edit Hotel"
                                >
                                  <Edit size={14} />
                                </button>
                                <button
                                  onClick={() => handleDeleteHotel(h._id)}
                                  className="text-zinc-500 hover:text-red-400 transition-colors"
                                  title="Delete Hotel"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-6">
                <h3 className="font-serif text-xl text-white font-light">Global Reserves Registry</h3>

                {loadingBookings ? (
                  <div className="h-40 bg-luxury-bronze/10 border border-white/5 rounded-sm animate-pulse" />
                ) : (
                  <div className="border border-white/5 rounded-sm overflow-hidden bg-luxury-bronze/10">
                    <table className="w-full text-left text-xs font-light">
                      <thead className="bg-white/[0.02] text-[10px] tracking-widest uppercase text-zinc-500 border-b border-white/5">
                        <tr>
                          <th className="py-3.5 px-6">Resort / Suite</th>
                          <th className="py-3.5 px-6">Guest Details</th>
                          <th className="py-3.5 px-6">Dates Logged</th>
                          <th className="py-3.5 px-6 text-center">Status</th>
                          <th className="py-3.5 px-6 text-right">Price Paid</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5 text-zinc-300">
                        {bookings.map((b) => (
                          <tr key={b._id} className="hover:bg-white/[0.01] transition-colors">
                            <td className="py-4 px-6">
                              <span className="font-medium text-white block">{b.hotelName}</span>
                              <span className="text-[10px] text-zinc-500 block mt-0.5">{b.roomName}</span>
                            </td>
                            <td className="py-4 px-6">
                              <span className="block text-white font-light">{b.guestName}</span>
                              <span className="text-[9px] text-zinc-500 block">{b.guestEmail}</span>
                            </td>
                            <td className="py-4 px-6 text-[10px]">
                              {new Date(b.checkInDate).toLocaleDateString()} – {new Date(b.checkOutDate).toLocaleDateString()}
                            </td>
                            <td className="py-4 px-6">
                              <span className="flex items-center justify-center gap-1.5">
                                {getStatusIcon(b.status)}
                                <span className="text-[10px] uppercase font-semibold tracking-wider">{b.status}</span>
                              </span>
                            </td>
                            <td className="py-4 px-6 text-right font-manrope font-semibold text-luxury-gold">
                              ${b.totalPrice}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

          </div>

        </div>
      </div>

      {/* Hotel Create/Edit Modal */}
      <AnimatePresence>
        {showHotelModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/85 backdrop-blur-sm overflow-y-auto">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="glass-panel max-w-3xl w-full p-8 rounded-sm shadow-2xl relative max-h-[90vh] overflow-y-auto space-y-6"
            >
              <button
                onClick={() => setShowHotelModal(false)}
                className="absolute top-4 right-4 text-zinc-500 hover:text-white transition-colors"
              >
                <X size={20} />
              </button>

              <h3 className="font-serif text-2xl text-white">
                {editingHotel ? 'Edit Property Record' : 'Register New Luxury Property'}
              </h3>

              <form onSubmit={handleSubmitHotel} className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] tracking-widest text-zinc-400 uppercase font-semibold">Resort Name</label>
                    <input
                      type="text"
                      required
                      value={hotelName}
                      onChange={(e) => setHotelName(e.target.value)}
                      className="bg-zinc-950 border border-white/10 rounded-sm py-2 px-3 text-xs text-white w-full focus:outline-none focus:border-luxury-gold"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] tracking-widest text-zinc-400 uppercase font-semibold">City</label>
                    <input
                      type="text"
                      required
                      value={hotelCity}
                      onChange={(e) => setHotelCity(e.target.value)}
                      className="bg-zinc-950 border border-white/10 rounded-sm py-2 px-3 text-xs text-white w-full focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="col-span-2 space-y-1">
                    <label className="text-[10px] tracking-widest text-zinc-400 uppercase font-semibold">Full Address</label>
                    <input
                      type="text"
                      required
                      value={hotelAddress}
                      onChange={(e) => setHotelAddress(e.target.value)}
                      className="bg-zinc-950 border border-white/10 rounded-sm py-2 px-3 text-xs text-white w-full focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] tracking-widest text-zinc-400 uppercase font-semibold">Rating (1-5)</label>
                    <select
                      value={hotelRating}
                      onChange={(e) => setHotelRating(e.target.value)}
                      className="bg-zinc-950 border border-white/10 rounded-sm py-2 px-3 text-xs text-white w-full focus:outline-none"
                    >
                      <option value="5">5 Stars</option>
                      <option value="4">4 Stars</option>
                      <option value="3">3 Stars</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] tracking-widest text-zinc-400 uppercase font-semibold">Description</label>
                  <textarea
                    required
                    value={hotelDesc}
                    onChange={(e) => setHotelDesc(e.target.value)}
                    rows="3"
                    className="bg-zinc-950 border border-white/10 rounded-sm py-2 px-3 text-xs text-white w-full focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] tracking-widest text-zinc-400 uppercase font-semibold">Image URLs (comma separated)</label>
                    <input
                      type="text"
                      value={hotelImages}
                      onChange={(e) => setHotelImages(e.target.value)}
                      placeholder="url1, url2"
                      className="bg-zinc-950 border border-white/10 rounded-sm py-2 px-3 text-xs text-white w-full focus:outline-none placeholder-zinc-700"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] tracking-widest text-zinc-400 uppercase font-semibold">Resort Amenities (comma separated)</label>
                    <input
                      type="text"
                      value={hotelAmenities}
                      onChange={(e) => setHotelAmenities(e.target.value)}
                      placeholder="Spa, Beachfront, Infinity Pool"
                      className="bg-zinc-950 border border-white/10 rounded-sm py-2 px-3 text-xs text-white w-full focus:outline-none placeholder-zinc-700"
                    />
                  </div>
                </div>

                {/* Rooms Inventory Configuration nested forms */}
                <div className="border border-white/5 p-4 rounded-sm space-y-4 bg-white/[0.01]">
                  <h4 className="font-serif text-sm text-white font-medium">Suite Classes Inventory</h4>
                  
                  {/* List of currently added rooms */}
                  {hotelRooms.length === 0 ? (
                    <p className="text-[10px] text-zinc-500 italic">No suite classes declared. Add at least one suite class.</p>
                  ) : (
                    <div className="space-y-2">
                      {hotelRooms.map((rm, i) => (
                        <div key={i} className="flex justify-between items-center text-xs bg-zinc-950 p-2.5 rounded-sm border border-white/5">
                          <div>
                            <span className="font-medium text-white">{rm.name}</span>
                            <span className="text-[9px] text-luxury-gold uppercase tracking-widest ml-2">({rm.type})</span>
                            <span className="text-[10px] text-zinc-500 block">Rate: ${rm.pricePerNight} • Limit: {rm.totalRooms} rooms</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemoveRoomFromForm(i)}
                            className="text-zinc-500 hover:text-red-400 transition-colors"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Add Room input interface */}
                  <div className="h-px bg-white/5 my-2" />
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 items-end">
                    <div className="space-y-1">
                      <label className="text-[9px] tracking-widest text-zinc-500 uppercase block font-semibold">Room Name</label>
                      <input
                        type="text"
                        value={roomName}
                        onChange={(e) => setRoomName(e.target.value)}
                        placeholder="Presidential Suite"
                        className="bg-zinc-950 border border-white/10 rounded-sm py-1.5 px-2 text-[11px] text-white w-full focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9px] tracking-widest text-zinc-500 uppercase block font-semibold">Room Class</label>
                      <select
                        value={roomType}
                        onChange={(e) => setRoomType(e.target.value)}
                        className="bg-zinc-950 border border-white/10 rounded-sm py-1.5 px-2 text-[11px] text-white w-full focus:outline-none"
                      >
                        <option value="Single">Single</option>
                        <option value="Double">Double</option>
                        <option value="Deluxe">Deluxe</option>
                        <option value="Presidential Suite">Presidential</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9px] tracking-widest text-zinc-500 uppercase block font-semibold">Price/Night</label>
                      <input
                        type="number"
                        value={roomPrice}
                        onChange={(e) => setRoomPrice(e.target.value)}
                        placeholder="$1200"
                        className="bg-zinc-950 border border-white/10 rounded-sm py-1.5 px-2 text-[11px] text-white w-full focus:outline-none"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleAddRoomToForm}
                      className="bg-zinc-900 border border-white/10 hover:border-luxury-gold text-white text-[10px] tracking-widest font-semibold uppercase py-2 rounded-sm transition-all"
                    >
                      Add Suite
                    </button>
                  </div>
                </div>

                <div className="pt-4 border-t border-white/5 flex gap-4">
                  <button
                    type="submit"
                    className="flex-1 bg-gold-gradient text-black font-semibold text-xs tracking-widest uppercase py-3.5 rounded-sm hover:brightness-95 transition-all duration-300"
                  >
                    Confirm Resort Log
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowHotelModal(false)}
                    className="flex-1 bg-zinc-900 border border-white/10 hover:border-zinc-700 text-white font-semibold text-xs tracking-widest uppercase py-3.5 rounded-sm transition-all"
                  >
                    Cancel Changes
                  </button>
                </div>
              </form>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};

export default AdminDashboard;
