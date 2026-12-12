import { useState } from 'react';
import axios from 'axios';
import { X } from 'lucide-react';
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
      <div className="w-full max-w-md bg-white rounded-xl shadow-xl p-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-800">{event.name}</h2>
            <p className="text-xs text-slate-500">{event.venue}</p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Number of Tickets (Max: {event.seatsAvailable})
            </label>
            <input
              type="number"
              min={1}
              max={event.seatsAvailable}
              value={tickets}
              onChange={(e) => {
                const val = Math.max(1, Math.min(event.seatsAvailable, Number(e.target.value) || 1));
                setTickets(val);
              }}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="rounded-lg bg-slate-50 p-4 flex items-center justify-between">
            <span className="text-sm text-slate-600">
              Total ({tickets} × ₹{event.ticketPrice})
            </span>
            <span className="text-lg font-bold text-indigo-700">₹{totalPrice}</span>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-lg border border-slate-300 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleBook}
              disabled={loading}
              className="flex-1 rounded-lg bg-indigo-600 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50 cursor-pointer"
            >
              {loading ? 'Booking...' : 'Confirm Booking'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}