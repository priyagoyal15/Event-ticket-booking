import { useEffect, useState, type FormEvent } from 'react';
import { Calendar, MapPin, Search, RotateCcw, Sparkles, Ticket } from 'lucide-react';
import { api } from '../api/client';
import type { EventItem } from '../types';
import Navbar from '../components/Navbar';
import BookingModal from '../components/BookingModal';

const CATEGORIES = ['concert', 'conference', 'sports', 'theatre'];

const CATEGORY_STYLES: Record<string, { gradient: string; badge: string }> = {
  concert: {
    gradient: 'from-fuchsia-600 via-purple-600 to-indigo-600',
    badge: 'bg-fuchsia-500/90 text-white',
  },
  conference: {
    gradient: 'from-blue-600 via-indigo-600 to-slate-800',
    badge: 'bg-blue-500/90 text-white',
  },
  sports: {
    gradient: 'from-emerald-600 via-teal-600 to-cyan-700',
    badge: 'bg-amber-500/90 text-white',
  },
  theatre: {
    gradient: 'from-rose-600 via-pink-600 to-purple-700',
    badge: 'bg-rose-500/90 text-white',
  },
};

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

      {/* Hero Banner */}
      <section className="bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-700 text-white pt-10 pb-20 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Discover &amp; Book Extraordinary Events
          </h1>
          <p className="mt-2 text-indigo-100 text-sm sm:text-base max-w-xl mx-auto">
            Find concerts, tech conferences, live sports, and theatre shows near you.
          </p>
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-12 pb-16">
        {/* Floating Filter Bar */}
        <form
          onSubmit={handleSearch}
          className="bg-white rounded-2xl shadow-lg shadow-slate-200/70 border border-slate-200/80 p-5 mb-8"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search event name..."
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-9 pr-3 py-2.5 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div className="relative">
              <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Venue or city..."
                value={venue}
                onChange={(e) => setVenue(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-9 pr-3 py-2.5 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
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
                className="w-1/2 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <input
                type="number"
                placeholder="Max ₹"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className="w-1/2 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              title="Start Date"
            />
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              title="End Date"
            />
            <div className="sm:col-span-2 flex gap-2">
              <button
                type="submit"
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-200 hover:from-indigo-700 hover:to-violet-700 cursor-pointer"
              >
                <Search className="w-4 h-4" />
                Search Events
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Reset
              </button>
            </div>
          </div>
        </form>

        {successMsg && (
          <div className="mb-6 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm font-medium text-emerald-700 flex items-center gap-2">
            <Sparkles className="w-4 h-4 shrink-0" />
            {successMsg}
          </div>
        )}

        {error && (
          <div className="mb-6 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl font-bold text-slate-900">Upcoming Events</h2>
          <span className="text-xs font-semibold text-slate-500">
            {events.length} event{events.length === 1 ? '' : 's'} available
          </span>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden animate-pulse"
              >
                <div className="h-32 bg-slate-200" />
                <div className="p-5 space-y-3">
                  <div className="h-5 bg-slate-200 rounded w-3/4" />
                  <div className="h-4 bg-slate-100 rounded w-1/2" />
                  <div className="h-10 bg-slate-200 rounded-xl mt-4" />
                </div>
              </div>
            ))}
          </div>
        ) : events.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-14 text-center">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-3">
              <Ticket className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-800">No events found</h3>
            <p className="text-sm text-slate-500 mt-1">
              Try adjusting your filters or check back later for new listings.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((event) => {
              const isStarted = new Date(event.dateTime) <= new Date();
              const isSoldOut = event.seatsAvailable === 0;
              const isLowSeats = event.seatsAvailable > 0 && event.seatsAvailable <= 20;
              const isDisabled = isStarted || isSoldOut;
              const theme = CATEGORY_STYLES[event.category.toLowerCase()] || {
                gradient: 'from-indigo-600 to-violet-600',
                badge: 'bg-indigo-500/90 text-white',
              };

              return (
                <div
                  key={event.id}
                  className="group bg-white rounded-2xl shadow-sm hover:shadow-xl hover:-translate-y-1 border border-slate-200/80 overflow-hidden flex flex-col justify-between transition-all duration-200"
                >
                  <div>
                    {/* Category Gradient Header */}
                    <div
                      className={`h-28 bg-gradient-to-br ${theme.gradient} p-4 flex flex-col justify-between relative overflow-hidden`}
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className={`text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full backdrop-blur-sm ${theme.badge}`}
                        >
                          {event.category}
                        </span>
                        <span className="text-[11px] font-mono font-semibold text-white/85 bg-black/20 px-2 py-0.5 rounded-md">
                          {event.eventCode}
                        </span>
                      </div>
                      <h3 className="text-lg font-extrabold text-white line-clamp-1 drop-shadow-sm">
                        {event.name}
                      </h3>
                    </div>

                    {/* Card Body */}
                    <div className="p-5 space-y-2.5 text-sm text-slate-600">
                      <p className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-indigo-500 shrink-0" />
                        <span className="truncate">{event.venue}</span>
                      </p>
                      <p className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-indigo-500 shrink-0" />
                        <span>{new Date(event.dateTime).toLocaleString()}</span>
                      </p>
                    </div>
                  </div>

                  {/* Card Footer */}
                  <div className="px-5 pb-5 pt-3 border-t border-slate-100 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xl font-extrabold text-slate-900">
                        ₹{event.ticketPrice.toLocaleString('en-IN')}
                      </span>
                      <span
                        className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                          isSoldOut
                            ? 'bg-slate-100 text-slate-500'
                            : isLowSeats
                            ? 'bg-amber-50 text-amber-700 border border-amber-200'
                            : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        }`}
                      >
                        {isSoldOut ? 'Sold out' : `${event.seatsAvailable} seats left`}
                      </span>
                    </div>

                    <button
                      disabled={isDisabled}
                      onClick={() => {
                        setSuccessMsg('');
                        setSelectedEvent(event);
                      }}
                      className={`w-full py-2.5 rounded-xl text-sm font-semibold transition ${
                        isDisabled
                          ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                          : 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm shadow-indigo-200 hover:from-indigo-700 hover:to-violet-700 cursor-pointer'
                      }`}
                    >
                      {isStarted ? 'Event Started' : isSoldOut ? 'Sold Out' : 'Book Ticket'}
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