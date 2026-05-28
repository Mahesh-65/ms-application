import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { hotelAPI, bookingAPI, paymentAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { HotelDetailsSkeleton } from '../components/Skeleton';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, MapPin, Calendar, Users, Check, X, ShieldAlert, CreditCard, Loader2 } from 'lucide-react';

const HotelDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [hotel, setHotel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Booking Widget State
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guestName, setGuestName] = useState(user ? user.name : '');
  const [guestEmail, setGuestEmail] = useState(user ? user.email : '');
  
  // Availability status
  const [checkingAvailability, setCheckingAvailability] = useState(false);
  const [availabilityMessage, setAvailabilityMessage] = useState(null);
  const [isAvailable, setIsAvailable] = useState(false);

  // Payment flow
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [createdBooking, setCreatedBooking] = useState(null);
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [processingPayment, setProcessingPayment] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(null);
  const [transactionDetails, setTransactionDetails] = useState(null);

  useEffect(() => {
    const fetchHotelDetails = async () => {
      setLoading(true);
      try {
        const res = await hotelAPI.getOne(id);
        if (res.data && res.data.success) {
          setHotel(res.data.data);
          // Auto select first room if available
          if (res.data.data.rooms && res.data.data.rooms.length > 0) {
            setSelectedRoom(res.data.data.rooms[0]);
          }
        }
      } catch (err) {
        console.error('Error fetching hotel details:', err.message);
        setError('Failed to load hotel specifications. Please check hotel-service status.');
      } finally {
        setLoading(false);
      }
    };
    fetchHotelDetails();
  }, [id]);

  // Sync user details when they log in
  useEffect(() => {
    if (user) {
      setGuestName(user.name);
      setGuestEmail(user.email);
    }
  }, [user]);

  const handleCheckAvailability = async () => {
    if (!checkIn || !checkOut || !selectedRoom) {
      setAvailabilityMessage({ type: 'error', text: 'Select dates and suite class first' });
      return;
    }

    setCheckingAvailability(true);
    setAvailabilityMessage(null);
    setIsAvailable(false);

    try {
      const res = await bookingAPI.checkAvailability({
        hotelId: id,
        roomId: selectedRoom._id,
        checkInDate: checkIn,
        checkOutDate: checkOut
      });

      if (res.data && res.data.success && res.data.data.available) {
        setIsAvailable(true);
        setAvailabilityMessage({
          type: 'success',
          text: `Suite Available! Inventory remaining: ${res.data.data.availableRooms} rooms.`
        });
      } else {
        setIsAvailable(false);
        setAvailabilityMessage({
          type: 'error',
          text: 'This suite class is fully booked for the selected dates.'
        });
      }
    } catch (err) {
      setAvailabilityMessage({
        type: 'error',
        text: 'Failed to verify availability over booking service API.'
      });
    } finally {
      setCheckingAvailability(false);
    }
  };

  const handleTriggerBooking = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/auth?redirect=' + encodeURIComponent(window.location.pathname));
      return;
    }

    if (!isAvailable) {
      await handleCheckAvailability();
      return;
    }

    try {
      const res = await bookingAPI.create({
        hotelId: id,
        roomId: selectedRoom._id,
        checkInDate: checkIn,
        checkOutDate: checkOut,
        guestName,
        guestEmail
      });

      if (res.data && res.data.success) {
        setCreatedBooking(res.data.data);
        setShowPaymentModal(true);
      }
    } catch (err) {
      setAvailabilityMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to submit reservation request.'
      });
    }
  };

  const handleProcessPayment = async (e) => {
    e.preventDefault();
    if (!createdBooking) return;

    setProcessingPayment(true);
    try {
      // Simulate API call to payment service
      const res = await paymentAPI.process({
        bookingId: createdBooking._id,
        amount: createdBooking.totalPrice,
        cardNumber,
        cardBrand: 'Visa'
      });

      if (res.data && res.data.success) {
        setPaymentSuccess(true);
        setTransactionDetails(res.data.data);
      } else {
        setPaymentSuccess(false);
      }
    } catch (err) {
      setPaymentSuccess(false);
    } finally {
      setProcessingPayment(false);
    }
  };

  const calculateNights = () => {
    if (!checkIn || !checkOut) return 0;
    const start = new Date(checkIn);
    const end = new Date(checkOut);
    const diff = end.getTime() - start.getTime();
    const days = Math.ceil(diff / (1000 * 3600 * 24));
    return days > 0 ? days : 0;
  };

  if (loading) return <HotelDetailsSkeleton />;
  if (error) {
    return (
      <div className="min-h-screen bg-luxury-charcoal flex items-center justify-center">
        <div className="glass-panel p-8 max-w-md text-center rounded-sm border-red-500/20 space-y-4">
          <ShieldAlert className="text-red-500 mx-auto" size={40} />
          <h3 className="font-serif text-lg text-white">Service Error</h3>
          <p className="text-xs text-zinc-400 font-light leading-relaxed">{error}</p>
          <button
            onClick={() => navigate('/hotels')}
            className="text-xs text-luxury-gold uppercase tracking-widest font-semibold hover:underline"
          >
            Return to Destinations
          </button>
        </div>
      </div>
    );
  }

  const nights = calculateNights();

  return (
    <div className="min-h-screen bg-luxury-charcoal pt-32 pb-20">
      <div className="max-w-7xl mx-auto px-6 space-y-12">
        
        {/* Header Title details */}
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2 text-[9px] font-semibold text-luxury-champagne uppercase tracking-widest">
            <span className="flex items-center gap-1"><MapPin size={11} /> {hotel.city}</span>
            <span>•</span>
            <span>{hotel.address}</span>
          </div>
          <h1 className="font-serif text-3xl md:text-5xl text-white font-light">{hotel.name}</h1>
          <div className="flex items-center gap-1.5 text-xs text-zinc-400">
            <Star size={14} className="text-luxury-gold fill-luxury-gold" />
            <span className="text-white font-medium text-sm">{hotel.rating.toFixed(1)}</span>
            <span>•</span>
            <span>Official Aurelia Signature Property</span>
          </div>
        </div>

        {/* Gallery Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 h-[480px]">
          <div className="md:col-span-2 overflow-hidden rounded-sm group relative">
            <img
              src={hotel.images[0] || 'https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80'}
              alt={hotel.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000"
            />
          </div>
          <div className="overflow-hidden rounded-sm group relative">
            <img
              src={hotel.images[1] || 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=800&q=80'}
              alt={hotel.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000"
            />
          </div>
          <div className="grid grid-rows-2 gap-4">
            <div className="overflow-hidden rounded-sm group relative">
              <img
                src={hotel.images[2] || 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80'}
                alt={hotel.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000"
              />
            </div>
            <div className="overflow-hidden rounded-sm group relative">
              <img
                src={hotel.images[3] || 'https://images.unsplash.com/photo-1502784444187-359ac186c5bb?auto=format&fit=crop&w=800&q=80'}
                alt={hotel.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000"
              />
            </div>
          </div>
        </div>

        {/* Main Details and Booking panel grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 pt-4">
          
          {/* Details Column */}
          <div className="lg:col-span-2 space-y-8">
            <div className="space-y-4">
              <h3 className="font-serif text-2xl text-white font-light">The Residence</h3>
              <p className="text-xs text-zinc-400 leading-relaxed font-light whitespace-pre-line">
                {hotel.description}
              </p>
            </div>

            <div className="h-px bg-white/5" />

            {/* Amenities Grid */}
            <div className="space-y-4">
              <h3 className="font-serif text-xl text-white font-light">Resort Conveniences</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {hotel.amenities.map((am, idx) => (
                  <div key={idx} className="flex items-center gap-3 bg-white/[0.02] border border-white/5 p-3 rounded-sm">
                    <span className="w-1.5 h-1.5 bg-luxury-gold rounded-full" />
                    <span className="text-[11px] uppercase tracking-wider text-zinc-300 font-light">{am}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="h-px bg-white/5" />

            {/* Room Selector list */}
            <div className="space-y-6">
              <h3 className="font-serif text-xl text-white font-light">Select Suite Type</h3>
              <div className="space-y-4">
                {hotel.rooms.map((room) => {
                  const isSelected = selectedRoom?._id === room._id;
                  return (
                    <div
                      key={room._id}
                      onClick={() => {
                        setSelectedRoom(room);
                        setIsAvailable(false);
                        setAvailabilityMessage(null);
                      }}
                      className={`cursor-pointer border p-6 rounded-sm transition-all duration-300 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 ${
                        isSelected
                          ? 'border-luxury-gold bg-luxury-gold/5 shadow-lg shadow-luxury-gold/5'
                          : 'border-white/5 bg-luxury-bronze/10 hover:border-white/20'
                      }`}
                    >
                      <div className="space-y-2">
                        <div className="flex items-center gap-3">
                          <h4 className="font-serif text-lg text-white font-medium">{room.name}</h4>
                          <span className="text-[9px] bg-luxury-champagne/10 border border-luxury-champagne/30 text-luxury-champagne px-2 py-0.5 rounded-sm uppercase tracking-widest font-semibold">
                            {room.type}
                          </span>
                        </div>
                        <p className="text-xs text-zinc-400 font-light leading-relaxed max-w-lg">{room.description}</p>
                        <div className="flex flex-wrap gap-4 text-[10px] text-zinc-500 font-light uppercase tracking-wider pt-1">
                          <span>Capacity: Max {room.capacity} Guests</span>
                          <span>•</span>
                          <span>Available Units: {room.totalRooms}</span>
                        </div>
                      </div>
                      
                      <div className="text-left md:text-right space-y-2 w-full md:w-auto">
                        <div className="text-[10px] tracking-widest text-zinc-500 uppercase font-medium">Nightly Rate</div>
                        <span className="text-xl font-manrope font-semibold text-white">
                          $<span className="text-luxury-gold">{room.pricePerNight}</span>
                        </span>
                        <div className={`text-[10px] tracking-wide font-medium ${isSelected ? 'text-luxury-gold' : 'text-zinc-500'}`}>
                          {isSelected ? 'Suite Selected' : 'Tap to Select'}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>

          {/* Sticky Booking Widget Column */}
          <div className="lg:col-span-1">
            <div className="glass-panel p-6 rounded-sm space-y-6 sticky top-28 shadow-xl shadow-black/30">
              <div className="border-b border-white/5 pb-4">
                <span className="text-[10px] tracking-widest uppercase font-semibold text-zinc-500">Selected Reservation Suite</span>
                <h4 className="font-serif text-lg text-white font-medium mt-1">
                  {selectedRoom ? selectedRoom.name : 'Choose a Suite Class'}
                </h4>
                <div className="mt-2 text-xl font-manrope font-semibold text-white">
                  ${selectedRoom ? selectedRoom.pricePerNight : 0} <span className="text-xs font-light text-zinc-500">/ night</span>
                </div>
              </div>

              {/* Date selection forms */}
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[9px] tracking-widest uppercase text-zinc-400 font-medium mb-1.5">Check-In</label>
                    <input
                      type="date"
                      value={checkIn}
                      onChange={(e) => {
                        setCheckIn(e.target.value);
                        setIsAvailable(false);
                        setAvailabilityMessage(null);
                      }}
                      className="bg-zinc-950/80 border border-white/10 rounded-sm py-2 px-2.5 text-xs text-white w-full focus:outline-none focus:border-luxury-gold"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] tracking-widest uppercase text-zinc-400 font-medium mb-1.5">Check-Out</label>
                    <input
                      type="date"
                      value={checkOut}
                      onChange={(e) => {
                        setCheckOut(e.target.value);
                        setIsAvailable(false);
                        setAvailabilityMessage(null);
                      }}
                      className="bg-zinc-950/80 border border-white/10 rounded-sm py-2 px-2.5 text-xs text-white w-full focus:outline-none focus:border-luxury-gold"
                    />
                  </div>
                </div>

                {/* User validation names */}
                <div>
                  <label className="block text-[9px] tracking-widest uppercase text-zinc-400 font-medium mb-1.5">Guest Full Name</label>
                  <input
                    type="text"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="Guest Name"
                    className="bg-zinc-950/80 border border-white/10 rounded-sm py-2.5 px-3 text-xs text-white w-full focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[9px] tracking-widest uppercase text-zinc-400 font-medium mb-1.5">Email Address</label>
                  <input
                    type="email"
                    value={guestEmail}
                    onChange={(e) => setGuestEmail(e.target.value)}
                    placeholder="guest@mail.com"
                    className="bg-zinc-950/80 border border-white/10 rounded-sm py-2.5 px-3 text-xs text-white w-full focus:outline-none"
                  />
                </div>
              </div>

              {/* Display Total Price */}
              {nights > 0 && selectedRoom && (
                <div className="bg-white/[0.02] border border-white/5 p-4 rounded-sm space-y-2">
                  <div className="flex justify-between text-xs font-light text-zinc-400">
                    <span>${selectedRoom.pricePerNight} × {nights} Nights</span>
                    <span>${selectedRoom.pricePerNight * nights}</span>
                  </div>
                  <div className="flex justify-between text-xs font-light text-zinc-400">
                    <span>Aurelia Service Fee</span>
                    <span>Complimentary</span>
                  </div>
                  <div className="h-px bg-white/5 my-2" />
                  <div className="flex justify-between text-sm font-semibold text-white font-manrope">
                    <span>Total Estimate</span>
                    <span className="text-luxury-gold">${selectedRoom.pricePerNight * nights}</span>
                  </div>
                </div>
              )}

              {/* Status responses */}
              {availabilityMessage && (
                <div
                  className={`p-3 text-xs rounded-sm border ${
                    availabilityMessage.type === 'success'
                      ? 'bg-green-950/15 border-green-500/20 text-green-400'
                      : 'bg-red-950/15 border-red-500/20 text-red-400'
                  }`}
                >
                  {availabilityMessage.text}
                </div>
              )}

              {/* Submission button */}
              {!isAvailable ? (
                <button
                  type="button"
                  disabled={checkingAvailability || !checkIn || !checkOut}
                  onClick={handleCheckAvailability}
                  className="w-full bg-zinc-950 border border-luxury-champagne/40 hover:border-luxury-gold hover:text-luxury-gold text-luxury-champagne font-semibold text-xs tracking-widest uppercase py-3.5 rounded-sm transition-all duration-300 flex justify-center items-center gap-2"
                >
                  {checkingAvailability ? <Loader2 className="animate-spin" size={14} /> : null}
                  Verify Availability
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleTriggerBooking}
                  className="w-full bg-gold-gradient text-black font-semibold text-xs tracking-widest uppercase py-3.5 rounded-sm hover:brightness-95 transition-all duration-300"
                >
                  {user ? 'Request Luxury Lock' : 'Login to Lock Booking'}
                </button>
              )}
            </div>
          </div>

        </div>
      </div>

      {/* Floating Glassmorphic Payment Modal */}
      <AnimatePresence>
        {showPaymentModal && createdBooking && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/85 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="glass-panel max-w-md w-full p-8 rounded-sm shadow-2xl relative space-y-6"
            >
              
              {/* Close out */}
              <button
                onClick={() => {
                  setShowPaymentModal(false);
                  navigate('/dashboard');
                }}
                className="absolute top-4 right-4 text-zinc-500 hover:text-white transition-colors"
              >
                <X size={20} />
              </button>

              {paymentSuccess === null ? (
                // Step 1: Input credit card details
                <form onSubmit={handleProcessPayment} className="space-y-6">
                  <div className="text-center space-y-2">
                    <CreditCard className="text-luxury-gold mx-auto" size={32} />
                    <h3 className="font-serif text-2xl text-white">Settlement Registry</h3>
                    <p className="text-[10px] text-zinc-500 tracking-widest uppercase">
                      Reference booking: {createdBooking._id.substr(0, 8)}...
                    </p>
                  </div>

                  <div className="bg-white/[0.02] border border-white/5 p-4 rounded-sm flex justify-between items-center text-xs">
                    <div>
                      <span className="text-zinc-500 uppercase tracking-widest block text-[9px] mb-1">Amount Due</span>
                      <span className="font-semibold text-white font-manrope text-base">${createdBooking.totalPrice}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-zinc-500 uppercase tracking-widest block text-[9px] mb-1">Dates</span>
                      <span className="text-zinc-300 font-light">{nights} Nights Stay</span>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-[9px] tracking-widest uppercase text-zinc-400 font-medium mb-1.5">Card Number</label>
                      <input
                        type="text"
                        required
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value)}
                        placeholder="4242 4242 4242 4242 (Use 0000 at end to simulate Failure)"
                        className="bg-zinc-950 border border-white/10 rounded-sm py-2.5 px-3 text-xs text-white w-full focus:outline-none focus:border-luxury-gold placeholder-zinc-700"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[9px] tracking-widest uppercase text-zinc-400 font-medium mb-1.5">Expiry Date</label>
                        <input
                          type="text"
                          required
                          value={expiry}
                          onChange={(e) => setExpiry(e.target.value)}
                          placeholder="MM/YY"
                          className="bg-zinc-950 border border-white/10 rounded-sm py-2.5 px-3 text-xs text-white w-full focus:outline-none focus:border-luxury-gold placeholder-zinc-700 text-center"
                        />
                      </div>
                      <div>
                        <label className="block text-[9px] tracking-widest uppercase text-zinc-400 font-medium mb-1.5">CVV</label>
                        <input
                          type="password"
                          required
                          maxLength="3"
                          value={cvv}
                          onChange={(e) => setCvv(e.target.value)}
                          placeholder="•••"
                          className="bg-zinc-950 border border-white/10 rounded-sm py-2.5 px-3 text-xs text-white w-full focus:outline-none focus:border-luxury-gold placeholder-zinc-700 text-center"
                        />
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={processingPayment}
                    className="w-full bg-gold-gradient text-black font-semibold text-xs tracking-widest uppercase py-3.5 rounded-sm hover:brightness-95 transition-all duration-300 flex justify-center items-center gap-2"
                  >
                    {processingPayment ? (
                      <>
                        <Loader2 className="animate-spin" size={14} /> Settlement Processing...
                      </>
                    ) : (
                      'Authorize Transaction'
                    )}
                  </button>
                </form>
              ) : paymentSuccess === true ? (
                // Step 2: Payment Success Screen
                <div className="text-center space-y-6 py-4">
                  <div className="w-16 h-16 bg-green-950/20 border border-green-500/30 rounded-full flex items-center justify-center mx-auto text-green-400">
                    <Check size={32} />
                  </div>
                  <div className="space-y-2">
                    <h3 className="font-serif text-2xl text-white">Registry Confirmed</h3>
                    <p className="text-xs text-zinc-400 font-light leading-relaxed max-w-sm mx-auto">
                      Your transaction has settled and booking is locked. You will receive invoice details at <span className="text-white">{guestEmail}</span>.
                    </p>
                  </div>

                  {transactionDetails && (
                    <div className="bg-white/[0.02] border border-white/5 p-4 rounded-sm text-left text-xs font-light space-y-1.5">
                      <div className="flex justify-between"><span className="text-zinc-500">Transaction ID:</span><span className="text-white font-manrope font-medium">{transactionDetails.transactionId}</span></div>
                      <div className="flex justify-between"><span className="text-zinc-500">Settled Amount:</span><span className="text-luxury-gold font-semibold">${transactionDetails.amount}</span></div>
                      <div className="flex justify-between"><span className="text-zinc-500">Issuer Type:</span><span className="text-white">{transactionDetails.cardBrand} - Credit</span></div>
                    </div>
                  )}

                  <div className="flex gap-4 pt-2">
                    <button
                      onClick={() => {
                        setShowPaymentModal(false);
                        navigate('/dashboard');
                      }}
                      className="flex-1 py-3 bg-gold-gradient text-black font-semibold text-xs tracking-widest uppercase rounded-sm hover:brightness-95 transition-all"
                    >
                      View Invoice Receipt
                    </button>
                  </div>
                </div>
              ) : (
                // Step 3: Payment Failure Screen
                <div className="text-center space-y-6 py-4">
                  <div className="w-16 h-16 bg-red-950/20 border border-red-500/30 rounded-full flex items-center justify-center mx-auto text-red-400">
                    <X size={32} />
                  </div>
                  <div className="space-y-2">
                    <h3 className="font-serif text-2xl text-white">Transaction Declined</h3>
                    <p className="text-xs text-zinc-400 font-light leading-relaxed max-w-sm mx-auto">
                      The mock credit card processor declined the transaction. Check your simulation card input.
                    </p>
                  </div>
                  <div className="flex gap-4 pt-4">
                    <button
                      onClick={() => setPaymentSuccess(null)}
                      className="flex-1 py-3 bg-zinc-950 border border-white/10 hover:border-luxury-gold text-white text-xs tracking-widest font-semibold uppercase rounded-sm transition-all"
                    >
                      Retry Payment
                    </button>
                    <button
                      onClick={() => {
                        setShowPaymentModal(false);
                        navigate('/dashboard');
                      }}
                      className="flex-1 py-3 border border-red-500/30 text-red-400 text-xs tracking-widest font-semibold uppercase rounded-sm bg-red-950/15 hover:bg-red-950/20 transition-all"
                    >
                      Exit to Space
                    </button>
                  </div>
                </div>
              )}

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};

export default HotelDetails;
