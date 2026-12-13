import { useEffect, useState } from 'react';
import axios from 'axios';
import { Calendar, MapPin, Ticket, Wallet, CheckCircle2, XCircle } from 'lucide-react';
import { api } from '../api/client';
import type { Booking } from '../types';
import Navbar from '../components/Navbar';

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancellingId, setCancellingId] = useState<number | null>(null);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await api.get('/bookings/me');
      setBookings(res.data.bookings || []);
    } catch {
      setError('Failed to load your bookings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleCancel = async (bookingId: number) => {
    setError('');
    try {
      setCancellingId(bookingId);
      await api.post(`/bookings/${bookingId}/cancel`, {});
      await fetchBookings();
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.error || 'Could not cancel booking.');
      } else {
        setError('Something went wrong.');
      }
    } finally {
      setCancellingId(null);
    }
  };

  const activeBookings = bookings.filter((b) => b.status === 'CONFIRMED');
  const totalTickets = activeBookings.reduce((sum, b) => sum + b.tickets, 0);
  const totalSpent = activeBookings.reduce((sum, b) => sum + b.totalPrice, 0);

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">My Bookings</h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage your upcoming tickets, passes, and cancellations.
          </p>
        </div>

        {/* Summary KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Ticket className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">Total Bookings</p>
              <p className="text-2xl font-extrabold text-slate-900">{bookings.length}</p>
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">Active Tickets</p>
              <p className="text-2xl font-extrabold text-slate-900">{totalTickets}</p>
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center">
              <Wallet className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">Total Spent</p>
              <p className="text-2xl font-extrabold text-slate-900">
                ₹{totalSpent.toLocaleString('en-IN')}
              </p>
            </div>
          </div>
        </div>

        {error && (
          <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <p className="text-slate-500 text-sm">Loading bookings...</p>
        ) : bookings.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-14 text-center text-slate-500">
            You haven&apos;t booked any tickets yet.
          </div>
        ) : (
          <div className="space-y-4">
            {bookings.map((b) => {
              const isCancelled = b.status === 'CANCELLED';
              const isPast = new Date(b.event.dateTime) <= new Date();

              return (
                <div
                  key={b.id}
                  className="bg-white rounded-2xl shadow-sm border border-slate-200/80 overflow-hidden flex flex-col sm:flex-row"
                >
                  {/* Left Ticket Info */}
                  <div className="flex-1 p-5 sm:p-6">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
                        {b.event.category}
                      </span>
                      <span className="text-xs font-mono text-slate-400">
                        {b.event.eventCode}
                      </span>
                    </div>

                    <h2 className="text-lg font-extrabold text-slate-900">{b.event.name}</h2>

                    <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-600 mt-3">
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="w-4 h-4 text-indigo-500" />
                        {b.event.venue}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="w-4 h-4 text-indigo-500" />
                        {new Date(b.event.dateTime).toLocaleString()}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Ticket className="w-4 h-4 text-indigo-500" />
                        {b.tickets} ticket{b.tickets > 1 ? 's' : ''}
                      </span>
                    </div>
                  </div>

                  {/* Right Ticket Stub (Perforated Divider) */}
                  <div className="sm:w-56 bg-slate-50/70 border-t sm:border-t-0 sm:border-l border-dashed border-slate-300 p-5 sm:p-6 flex sm:flex-col items-center sm:items-end justify-between gap-3">
                    <div className="sm:text-right">
                      <p className="text-xl font-extrabold text-slate-900">
                        ₹{b.totalPrice.toLocaleString('en-IN')}
                      </p>
                      <span
                        className={`mt-1 inline-flex items-center gap-1 text-xs font-bold px-2.5 py-0.5 rounded-full ${
                          isCancelled
                            ? 'bg-red-100 text-red-700'
                            : 'bg-emerald-100 text-emerald-700'
                        }`}
                      >
                        {isCancelled ? (
                          <XCircle className="w-3.5 h-3.5" />
                        ) : (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        )}
                        {b.status}
                      </span>
                    </div>

                    {!isCancelled && !isPast && (
                      <button
                        onClick={() => handleCancel(b.id)}
                        disabled={cancellingId === b.id}
                        className="rounded-xl border border-red-200 bg-white px-4 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50 cursor-pointer transition"
                      >
                        {cancellingId === b.id ? 'Cancelling...' : 'Cancel Booking'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}