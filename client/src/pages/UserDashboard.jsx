import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Spinner from '../components/Spinner'
import { useAuth } from '../context/AuthContext'
import API from '../utils/api'
import toast from 'react-hot-toast'
import {
  Bus, Search, MapPin, Bell, BookOpen,
  ChevronRight, Clock, Users, DollarSign, Filter, Star
} from 'lucide-react'

export default function UserDashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [vehicles, setVehicles] = useState([])
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [v, b] = await Promise.all([
          API.get('/vehicles'),
          API.get(`/bookings/user/${user._id}`),
        ])
        setVehicles(v.data)
        setBookings(b.data)
      } catch {
        toast.error('Failed to load data')
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [user._id])

  const filtered = vehicles.filter(v => {
    const q = search.toLowerCase()
    const matchSearch = v.vehicleNumber?.toLowerCase().includes(q) ||
      v.route?.toLowerCase().includes(q) || v.type?.toLowerCase().includes(q)
    const matchFilter = filter === 'all' || v.type === filter
    return matchSearch && matchFilter
  })

  const types = ['all', ...new Set(vehicles.map(v => v.type).filter(Boolean))]

  if (loading) return <div className="min-h-screen bg-slate-50 dark:bg-slate-950"><Navbar /><Spinner text="Loading dashboard..." /></div>

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome */}
        <div className="hero-gradient rounded-3xl p-7 mb-8 text-white relative overflow-hidden">
          <div className="absolute right-0 top-0 w-64 h-full opacity-10">
            <Bus size={200} className="absolute -right-10 top-1/2 -translate-y-1/2" />
          </div>
          <p className="text-blue-200 font-medium mb-1">Welcome back 👋</p>
          <h1 className="text-3xl font-black mb-2">{user.name}</h1>
          <p className="text-blue-100 text-sm">{user.email} · Passenger Account</p>
          <div className="flex gap-4 mt-5">
            <div className="bg-white/20 backdrop-blur rounded-xl px-4 py-2 text-center">
              <p className="text-xl font-black">{bookings.length}</p>
              <p className="text-xs text-blue-100">Bookings</p>
            </div>
            <div className="bg-white/20 backdrop-blur rounded-xl px-4 py-2 text-center">
              <p className="text-xl font-black">
                ₹{bookings.filter(b => b.status === 'confirmed').reduce((s, b) => s + (b.amount || 0), 0)}
              </p>
              <p className="text-xs text-blue-100">Spent</p>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          {[
            { icon: Search, label: 'Search Vehicles', to: '#vehicles', color: 'blue' },
            { icon: BookOpen, label: 'My Bookings', to: '/my-bookings', color: 'green' },
            { icon: MapPin, label: 'Live Tracking', to: '#vehicles', color: 'orange' },
            { icon: Bell, label: 'Notifications', to: '#', color: 'purple' },
          ].map(({ icon: Icon, label, to, color }) => (
            <Link key={label} to={to}
              className={`card-hover text-center group ${
                color === 'blue' ? 'hover:border-blue-200' :
                color === 'green' ? 'hover:border-emerald-200' :
                color === 'orange' ? 'hover:border-orange-200' : 'hover:border-purple-200'
              }`}>
              <div className={`w-12 h-12 rounded-2xl mx-auto mb-3 flex items-center justify-center group-hover:scale-110 transition-transform ${
                color === 'blue' ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-600' :
                color === 'green' ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600' :
                color === 'orange' ? 'bg-orange-100 dark:bg-orange-900/30 text-orange-600' :
                'bg-purple-100 dark:bg-purple-900/30 text-purple-600'
              }`}>
                <Icon size={22} />
              </div>
              <p className="font-semibold text-sm text-slate-700 dark:text-slate-200">{label}</p>
            </Link>
          ))}
        </div>

        {/* Recent Bookings */}
        {bookings.length > 0 && (
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2">
                <BookOpen size={20} className="text-primary-600" /> Recent Bookings
              </h2>
              <Link to="/my-bookings" className="text-sm text-primary-600 dark:text-primary-400 font-semibold hover:underline flex items-center gap-1">
                View all <ChevronRight size={14} />
              </Link>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              {bookings.slice(0, 4).map(b => (
                <div key={b._id} className="card flex items-center gap-4">
                  <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center text-primary-600 shrink-0">
                    <Bus size={22} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm text-slate-800 dark:text-white truncate">
                      {b.vehicleId?.vehicleNumber || 'Vehicle'}
                    </p>
                    <p className="text-xs text-slate-500">Seats: {b.seatNumbers?.join(', ')}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-bold text-primary-600 dark:text-primary-400 text-sm">₹{b.amount}</p>
                    <span className={`badge text-[10px] ${
                      b.status === 'confirmed' ? 'badge-success' :
                      b.status === 'cancelled' ? 'badge-danger' : 'badge-warning'
                    }`}>{b.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Nearby Vehicles / Search */}
        <div id="vehicles">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
            <h2 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2">
              <Bus size={20} className="text-primary-600" /> Available Vehicles
              <span className="badge badge-info">{filtered.length}</span>
            </h2>
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-56">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input value={search} onChange={e => setSearch(e.target.value)}
                  placeholder="Search route, number..."
                  className="input-field pl-9 !py-2 text-sm" />
              </div>
              <select value={filter} onChange={e => setFilter(e.target.value)}
                className="input-field !py-2 !w-auto text-sm">
                {types.map(t => <option key={t} value={t}>{t === 'all' ? 'All Types' : t}</option>)}
              </select>
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="card text-center py-16">
              <Bus size={48} className="mx-auto text-slate-300 dark:text-slate-600 mb-3" />
              <p className="font-semibold text-slate-500">No vehicles found</p>
              <p className="text-sm text-slate-400 mt-1">Try a different search or filter</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filtered.map(v => (
                <div key={v._id} className="card-hover group">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center text-primary-600">
                        <Bus size={20} />
                      </div>
                      <div>
                        <p className="font-bold text-slate-800 dark:text-white text-sm">{v.vehicleNumber}</p>
                        <p className="text-xs text-slate-500 capitalize">{v.type}</p>
                      </div>
                    </div>
                    <span className={`badge text-[10px] ${v.availableSeats > 0 ? 'badge-success' : 'badge-danger'}`}>
                      {v.availableSeats > 0 ? `${v.availableSeats} seats` : 'Full'}
                    </span>
                  </div>
                  <div className="space-y-1.5 mb-4 text-sm">
                    <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                      <MapPin size={13} className="text-slate-400" />
                      <span>{v.route || 'Route TBD'}</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                      <Users size={13} className="text-slate-400" />
                      <span>{v.availableSeats}/{v.totalSeats} available</span>
                    </div>
                    <div className="flex items-center gap-2 font-bold text-primary-600 dark:text-primary-400">
                      <DollarSign size={13} />
                      <span>₹{v.fare} per seat</span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Link to={`/vehicle/${v._id}`}
                      className="flex-1 py-2 text-center text-sm font-semibold rounded-xl border border-slate-200 dark:border-slate-700 hover:border-primary-400 hover:text-primary-600 transition">
                      Details
                    </Link>
                    <Link to={`/tracking/${v._id}`}
                      className="flex-1 py-2 text-center text-sm font-semibold rounded-xl border border-emerald-200 dark:border-emerald-800 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 transition">
                      Track
                    </Link>
                    <Link to={`/booking/${v._id}`}
                      className="flex-1 py-2 text-center text-sm font-semibold rounded-xl bg-primary-600 hover:bg-primary-700 text-white transition">
                      Book
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
