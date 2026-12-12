import { useEffect, useState, type FormEvent } from 'react';
import axios from 'axios';
import { Plus, Trash2, Calendar, Users, IndianRupee } from 'lucide-react';
import { api } from '../api/client';
import type { EventItem } from '../types';
import Navbar from '../components/Navbar';

const CATEGORIES = ['concert', 'conference', 'sports', 'theatre'];

export default function AdminPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [eventCode, setEventCode] = useState('');
  const [name, setName] = useState('');
  const [venue, setVenue] = useState('');
  const [category, setCategory] = useState('concert');
  const [dateTime, setDateTime] = useState('');
  const [ticketPrice, setTicketPrice] = useState('');
  const [seatsAvailable, setSeatsAvailable] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const res = await api.get('/events');
      setEvents(res.data.events || []);
    } catch {
      setError('Failed to load events.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    try {
      setSubmitting(true);
      await api.post('/events', {
        eventCode: eventCode.trim(),
        name: name.trim(),
        venue: venue.trim(),
        category,
        dateTime: new Date(dateTime).toISOString(),
        ticketPrice: Number(ticketPrice),
        seatsAvailable: Number(seatsAvailable),
      });
      setSuccessMsg('Event created successfully!');
      setEventCode('');
      setName('');
      setVenue('');
      setDateTime('');
      setTicketPrice('');
      setSeatsAvailable('');
      fetchEvents();
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.error || 'Failed to create event.');
      } else {
        setError('Something went wrong.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    setError('');
    setSuccessMsg('');
    try {
      await api.delete(`/events/${id}`);
      setSuccessMsg('Event deleted.');
      fetchEvents();
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.error || 'Failed to delete event.');
      }
    }
  };

  const totalSeats = events.reduce((sum, e) => sum + e.seatsAvailable, 0);
  const avgPrice =
    events.length > 0
      ? Math.round(events.reduce((sum, e) => sum + e.ticketPrice, 0) / events.length)
      : 0;

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Admin Panel</h1>
          <p className="text-sm text-slate-500 mt-1">
            Create, monitor, and manage platform events.
          </p>
        </div>

        {/* Executive KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">Total Events</p>
              <p className="text-2xl font-extrabold text-slate-900">{events.length}</p>
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">Available Seats</p>
              <p className="text-2xl font-extrabold text-slate-900">
                {totalSeats.toLocaleString('en-IN')}
              </p>
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center">
              <IndianRupee className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">Avg. Ticket Price</p>
              <p className="text-2xl font-extrabold text-slate-900">
                ₹{avgPrice.toLocaleString('en-IN')}
              </p>
            </div>
          </div>
        </div>

        {error && (
          <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}
        {successMsg && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-700">
            {successMsg}
          </div>
        )}

        {/* Create Event Form */}
        <form
          onSubmit={handleCreate}
          className="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-6"
        >
          <h2 className="text-lg font-bold text-slate-900 mb-1">Create New Event</h2>
          <p className="text-xs text-slate-500 mb-5">
            Publish a new event directly to the live catalog.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <input
              type="text"
              placeholder="Event Code (e.g. EVT-101)"
              value={eventCode}
              onChange={(e) => setEventCode(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              required
            />
            <input
              type="text"
              placeholder="Event Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              required
            />
            <input
              type="text"
              placeholder="Venue"
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              required
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat.charAt(0).toUpperCase() + cat.slice(1)}
                </option>
              ))}
            </select>
            <input
              type="datetime-local"
              value={dateTime}
              onChange={(e) => setDateTime(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              required
            />
            <div className="flex gap-2">
              <input
                type="number"
                min={0}
                placeholder="Price (₹)"
                value={ticketPrice}
                onChange={(e) => setTicketPrice(e.target.value)}
                className="w-1/2 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                required
              />
              <input
                type="number"
                min={1}
                placeholder="Seats"
                value={seatsAvailable}
                onChange={(e) => setSeatsAvailable(e.target.value)}
                className="w-1/2 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-200 hover:from-indigo-700 hover:to-violet-700 disabled:opacity-50 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            {submitting ? 'Creating...' : 'Create Event'}
          </button>
        </form>

        {/* Manage Events Table */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">Manage Events</h2>
            <span className="text-xs font-medium text-slate-500">
              {events.length} total
            </span>
          </div>

          {loading ? (
            <p className="p-6 text-sm text-slate-500">Loading events...</p>
          ) : events.length === 0 ? (
            <p className="p-6 text-sm text-slate-500">No events yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-3.5 font-semibold">Code</th>
                    <th className="px-6 py-3.5 font-semibold">Event Name</th>
                    <th className="px-6 py-3.5 font-semibold">Venue</th>
                    <th className="px-6 py-3.5 font-semibold">Price</th>
                    <th className="px-6 py-3.5 font-semibold">Seats</th>
                    <th className="px-6 py-3.5 font-semibold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {events.map((ev) => (
                    <tr key={ev.id} className="hover:bg-slate-50/80 transition">
                      <td className="px-6 py-4 font-mono text-xs text-slate-500">
                        {ev.eventCode}
                      </td>
                      <td className="px-6 py-4 font-semibold text-slate-900">{ev.name}</td>
                      <td className="px-6 py-4 text-slate-600">{ev.venue}</td>
                      <td className="px-6 py-4 font-semibold text-slate-900">
                        ₹{ev.ticketPrice.toLocaleString('en-IN')}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                            ev.seatsAvailable <= 20
                              ? 'bg-amber-50 text-amber-700'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {ev.seatsAvailable} left
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => handleDelete(ev.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 cursor-pointer transition"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}