import { useEffect, useState, type FormEvent } from 'react';
import { Calendar, MapPin, Search, RotateCcw } from 'lucide-react';
import { api } from '../api/client';
import type { EventItem } from '../types';
import Navbar from '../components/Navbar';
import BookingModal from '../components/BookingModal';

const CATEGORIES = ['concert', 'conference', 'sports', 'theatre'];

export default function EventsPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);
  const [successMsg, setSuccessMsg] = useState('');

  const [name, setName] = useState('');
  const [venue, setVenue] = useState('');
  const [category, setCategory] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  const fetchUpcomingEvents = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await api.get('/events');
      setEvents(res.data.events || []);
    } catch {
      setError('Failed to load events.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUpcomingEvents();
  }, []);

  const handleSearch = async (e?: FormEvent) => {
    if (e) e.preventDefault();
    const params: Record<string, string> = {};
    if (name.trim()) params.name = name.trim();
    if (venue.trim()) params.venue = venue.trim();
    if (category) params.category = category;
    if (startDate) params.startDate = startDate;
    if (endDate) params.endDate = endDate;
    if (minPrice) params.minPrice = minPrice;
    if (maxPrice) params.maxPrice = maxPrice;

    if (Object.keys(params).length === 0) {
      fetchUpcomingEvents();
      return;
    }

    try {
      setLoading(true);
      setError('');
      const res = await api.get('/events/search', { params });
      setEvents(res.data.events || []);
    } catch {
      setError('Search failed. Please check your filters.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setName('');
    setVenue('');
    setCategory('');
    setStartDate('');
    setEndDate('');
    setMinPrice('');
    setMaxPrice('');
    fetchUpcomingEvents();
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-2xl font-bold text-slate-800 mb-6">Upcoming Events</h1>

        {successMsg && (
          <div className="mb-4 rounded-lg bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-700">
            {successMsg}
          </div>
        )}

        <form
          onSubmit={handleSearch}
          className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 mb-8"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <input
              type="text"
              placeholder="Event name..."
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Venue..."
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
            >
              <option value="">All Categories</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat.charAt(0).toUpperCase() + cat.slice(1)}
                </option>
              ))}
            </select>
            <div className="flex gap-2">
              <input
                type="number"
                placeholder="Min ₹"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                className="w-1/2 rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="number"
                placeholder="Max ₹"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className="w-1/2 rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              title="Start Date"
            />
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              title="End Date"
            />
            <div className="sm:col-span-2 flex gap-2">
              <button
                type="submit"
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 cursor-pointer"
              >
                <Search className="w-4 h-4" />
                Search
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Reset
              </button>
            </div>
          </div>
        </form>

        {error && (
          <div className="mb-4 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <p className="text-slate-500 text-sm">Loading events...</p>
        ) : events.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-10 text-center text-slate-500">
            No events found.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((event) => {
              const isStarted = new Date(event.dateTime) <= new Date();
              const isSoldOut = event.seatsAvailable === 0;
              const isDisabled = isStarted || isSoldOut;

              return (
                <div
                  key={event.id}
                  className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-xs font-mono text-slate-500">
                        {event.eventCode}
                      </span>
                      <span className="text-xs font-semibold capitalize px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
                        {event.category}
                      </span>
                    </div>

                    <h2 className="text-lg font-bold text-slate-800 mb-3">
                      {event.name}
                    </h2>

                    <div className="space-y-1.5 text-sm text-slate-600 mb-4">
                      <p className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                        <span>{event.venue}</span>
                      </p>
                      <p className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
                        <span>{new Date(event.dateTime).toLocaleString()}</span>
                      </p>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                    <div>
                      <p className="text-lg font-bold text-slate-900">₹{event.ticketPrice}</p>
                      <p className="text-xs text-slate-500">
                        {event.seatsAvailable} seats left
                      </p>
                    </div>

                    <button
                      disabled={isDisabled}
                      onClick={() => {
                        setSuccessMsg('');
                        setSelectedEvent(event);
                      }}
                      className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${
                        isDisabled
                          ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                          : 'bg-indigo-600 text-white hover:bg-indigo-700 cursor-pointer'
                      }`}
                    >
                      {isStarted ? 'Event Started' : isSoldOut ? 'Sold Out' : 'Book'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {selectedEvent && (
        <BookingModal
          event={selectedEvent}
          onClose={() => setSelectedEvent(null)}
          onSuccess={() => {
            setSuccessMsg(`Tickets booked for "${selectedEvent.name}"!`);
            handleSearch();
          }}
        />
      )}
    </div>
  );
}