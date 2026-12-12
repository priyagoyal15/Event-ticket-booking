import { useState } from 'react';
import axios from 'axios';
import { X, Minus, Plus, Calendar, MapPin, Ticket } from 'lucide-react';
import { api } from '../api/client';
import type { EventItem } from '../types';

interface BookingModalProps {
  event: EventItem;
  onClose: () => void;
  onSuccess: () => void;
}

export default function BookingModal({ event, onClose, onSuccess }: BookingModalProps) {
  const [tickets, setTickets] = useState(1);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const totalPrice = event.ticketPrice * tickets;

  const handleBook = async () => {
    setError('');
    try {
      setLoading(true);
      await api.post(`/events/${event.id}/book`, { tickets });
      onSuccess();
      onClose();
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.error || 'Booking failed.');
      } else {
        setError('Something went wrong.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
        {/* Top Gradient Header */}
        <div className="bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-5 text-white flex items-start justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider bg-white/20 px-2.5 py-0.5 rounded-full">
              {event.category}
            </span>
            <h2 className="text-lg font-bold mt-2 leading-snug">{event.name}</h2>
          </div>
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white p-1 rounded-lg hover:bg-white/10 cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="space-y-1.5 text-sm text-slate-600">
            <p className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-indigo-500 shrink-0" />
              <span>{event.venue}</span>
            </p>
            <p className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-indigo-500 shrink-0" />
              <span>{new Date(event.dateTime).toLocaleString()}</span>
            </p>
          </div>

          {error && (
            <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-sm text-red-700">
              {error}
            </div>
          )}

          {/* Ticket Stepper */}
          <div className="flex items-center justify-between rounded-xl border border-slate-200 p-4">
            <div>
              <p className="text-sm font-semibold text-slate-800">Select Tickets</p>
              <p className="text-xs text-slate-500">{event.seatsAvailable} seats available</p>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setTickets((t) => Math.max(1, t - 1))}
                className="w-8 h-8 rounded-lg border border-slate-300 flex items-center justify-center text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-8 text-center font-bold text-slate-900">{tickets}</span>
              <button
                type="button"
                onClick={() => setTickets((t) => Math.min(event.seatsAvailable, t + 1))}
                className="w-8 h-8 rounded-lg border border-slate-300 flex items-center justify-center text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Summary */}
          <div className="rounded-xl bg-indigo-50/70 border border-indigo-100 p-4 flex items-center justify-between">
            <span className="text-sm font-medium text-slate-700 flex items-center gap-1.5">
              <Ticket className="w-4 h-4 text-indigo-600" />
              {tickets} × ₹{event.ticketPrice.toLocaleString('en-IN')}
            </span>
            <span className="text-xl font-extrabold text-indigo-700">
              ₹{totalPrice.toLocaleString('en-IN')}
            </span>
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl border border-slate-300 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleBook}
              disabled={loading}
              className="flex-1 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-200 hover:from-indigo-700 hover:to-violet-700 disabled:opacity-50 cursor-pointer"
            >
              {loading ? 'Booking...' : 'Confirm Booking'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}