import React, { useState, useEffect } from 'react';
import { paymentAPI } from '../services/api';
import { X, Printer, Loader2, Award } from 'lucide-react';
import { motion } from 'framer-motion';

const InvoiceModal = ({ bookingId, onClose }) => {
  const [invoiceData, setInvoiceData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchInvoice = async () => {
      try {
        const res = await paymentAPI.getInvoice(bookingId);
        if (res.data && res.data.success) {
          setInvoiceData(res.data.data);
        }
      } catch (err) {
        console.error('Error fetching invoice:', err.message);
        setError('Failed to retrieve invoice specifications from payment service.');
      } finally {
        setLoading(false);
      }
    };

    if (bookingId) {
      fetchInvoice();
    }
  }, [bookingId]);

  const handlePrint = () => {
    window.print();
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const calculateNights = (start, end) => {
    if (!start || !end) return 0;
    const diff = new Date(end).getTime() - new Date(start).getTime();
    return Math.ceil(diff / (1000 * 3600 * 24));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/90 backdrop-blur-sm print:bg-white print:p-0">
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="glass-panel max-w-2xl w-full p-8 rounded-sm shadow-2xl relative flex flex-col max-h-[90vh] print:border-none print:shadow-none print:bg-white print:text-black print:max-h-none print:p-8 overflow-y-auto"
      >
        
        {/* Controls (Hidden in Print) */}
        <div className="flex justify-between items-center border-b border-white/5 pb-4 mb-6 print:hidden">
          <span className="font-serif text-lg text-white">Invoice details</span>
          <div className="flex items-center space-x-4">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 text-xs text-luxury-champagne hover:text-luxury-gold transition-colors"
            >
              <Printer size={15} /> Print Invoice
            </button>
            <button
              onClick={onClose}
              className="text-zinc-500 hover:text-white transition-colors"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col justify-center items-center py-20 space-y-4">
            <Loader2 className="animate-spin text-luxury-gold" size={32} />
            <span className="text-xs text-zinc-500 tracking-wider">Generating Invoice...</span>
          </div>
        ) : error ? (
          <div className="text-center py-12 text-red-400 text-xs">
            {error}
          </div>
        ) : !invoiceData ? (
          <div className="text-center py-12 text-zinc-500 text-xs">
            No invoice data found for this reservation.
          </div>
        ) : (
          <div className="space-y-8 print:text-black">
            
            {/* Invoice Header */}
            <div className="flex justify-between items-start">
              <div>
                <div className="flex flex-col">
                  <span className="font-manrope text-2xl font-light tracking-[0.2em] text-white print:text-black">
                    AURELIA
                  </span>
                  <span className="text-[7px] tracking-[0.5em] text-luxury-champagne mt-0.5 uppercase print:text-zinc-600">
                    Hotels & Resorts
                  </span>
                </div>
                <p className="text-[10px] text-zinc-500 print:text-zinc-600 mt-2 font-light">
                  Aurelia Concierge Invoicing Systems
                </p>
              </div>
              <div className="text-right space-y-1">
                <span className="text-xs font-semibold uppercase tracking-widest text-luxury-gold print:text-luxury-gold">
                  {invoiceData.transaction.status === 'Success' ? 'PAID IN FULL' : 'VOID / FAILED'}
                </span>
                <p className="text-xs font-manrope font-semibold text-white print:text-black">
                  Invoice: {invoiceData.transaction.transactionId}
                </p>
                <p className="text-[10px] text-zinc-500 print:text-zinc-500">
                  Date: {formatDate(invoiceData.transaction.createdAt)}
                </p>
              </div>
            </div>

            <div className="h-px bg-white/5 print:bg-zinc-200" />

            {/* Bill To & Details */}
            <div className="grid grid-cols-2 gap-8 text-xs font-light">
              <div className="space-y-2">
                <span className="text-[9px] tracking-widest text-zinc-500 uppercase block font-semibold">Billed To</span>
                <p className="font-medium text-white print:text-black">{invoiceData.booking?.guestName || 'Valued Guest'}</p>
                <p className="text-zinc-400 print:text-zinc-600">{invoiceData.booking?.guestEmail}</p>
                <p className="text-[10px] text-zinc-500 print:text-zinc-500 mt-1">User Reference ID: {invoiceData.booking?.userId}</p>
              </div>
              <div className="space-y-2">
                <span className="text-[9px] tracking-widest text-zinc-500 uppercase block font-semibold">Resort & Suite</span>
                <p className="font-medium text-white print:text-black">{invoiceData.booking?.hotelName || 'Luxury Hotel'}</p>
                <p className="text-zinc-400 print:text-zinc-600">{invoiceData.booking?.roomName || 'Preserve Suite'}</p>
                <p className="text-zinc-400 print:text-zinc-600">
                  {formatDate(invoiceData.booking?.checkInDate)} – {formatDate(invoiceData.booking?.checkOutDate)}
                </p>
              </div>
            </div>

            {/* Billing Items Table */}
            <div className="space-y-4">
              <div className="border border-white/5 print:border-zinc-200 rounded-sm overflow-hidden">
                <table className="w-full text-left text-xs font-light">
                  <thead className="bg-white/[0.02] print:bg-zinc-100 text-[10px] tracking-widest uppercase text-zinc-500 print:text-zinc-600 border-b border-white/5 print:border-zinc-200">
                    <tr>
                      <th className="py-3 px-4">Description</th>
                      <th className="py-3 px-4 text-center">Nights</th>
                      <th className="py-3 px-4 text-right">Price per Night</th>
                      <th className="py-3 px-4 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 print:divide-zinc-200 text-zinc-300 print:text-black">
                    <tr>
                      <td className="py-4 px-4">
                        <span className="font-medium text-white print:text-black block">{invoiceData.booking?.roomName} Suite Class</span>
                        <span className="text-[10px] text-zinc-500 block mt-0.5">Resort lock ref: {invoiceData.booking?.roomId}</span>
                      </td>
                      <td className="py-4 px-4 text-center">
                        {calculateNights(invoiceData.booking?.checkInDate, invoiceData.booking?.checkOutDate)}
                      </td>
                      <td className="py-4 px-4 text-right">
                        ${invoiceData.booking?.totalPrice / calculateNights(invoiceData.booking?.checkInDate, invoiceData.booking?.checkOutDate)}
                      </td>
                      <td className="py-4 px-4 text-right font-medium">
                        ${invoiceData.booking?.totalPrice}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-4 px-4" colSpan="2">
                        <span className="font-light block">Luxury Butler Services</span>
                        <span className="text-[10px] text-zinc-500 block mt-0.5">Complementary elite lounge and valet logs</span>
                      </td>
                      <td className="py-4 px-4 text-right text-zinc-500">Included</td>
                      <td className="py-4 px-4 text-right font-medium text-green-400 print:text-green-600">$0.00</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Total summary */}
            <div className="flex justify-end pt-4">
              <div className="w-64 space-y-2 text-xs">
                <div className="flex justify-between text-zinc-500">
                  <span>Subtotal</span>
                  <span className="text-white print:text-black font-medium">${invoiceData.booking?.totalPrice}</span>
                </div>
                <div className="flex justify-between text-zinc-500">
                  <span>Surcharge / Tax</span>
                  <span className="text-white print:text-black font-medium">$0.00</span>
                </div>
                <div className="h-px bg-white/5 print:bg-zinc-200 my-2" />
                <div className="flex justify-between text-sm font-semibold text-white print:text-black">
                  <span>Grand Total Paid</span>
                  <span className="text-luxury-gold">${invoiceData.booking?.totalPrice}</span>
                </div>
              </div>
            </div>

            {/* Settlement Details */}
            <div className="bg-white/[0.02] print:bg-zinc-50 border border-white/5 print:border-zinc-200 p-4 rounded-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4 text-[10px] text-zinc-500 tracking-wider">
              <div className="flex items-center gap-2">
                <Award className="text-luxury-gold" size={16} />
                <span>Authorized via Aurelia Secure Gateway. Card Type: {invoiceData.transaction.cardBrand}</span>
              </div>
              <div>
                <span>Transaction Ref: {invoiceData.transaction._id}</span>
              </div>
            </div>

          </div>
        )}

      </motion.div>
    </div>
  );
};

export default InvoiceModal;
