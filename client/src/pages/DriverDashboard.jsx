import { useState, useEffect, useRef } from 'react'
import Navbar from '../components/Navbar'
import Spinner from '../components/Spinner'
import API from '../utils/api'
import { useAuth } from '../context/AuthContext'
import { io } from 'socket.io-client'
import toast from 'react-hot-toast'
import { Bus, MapPin, Play, Square, Users, Navigation, Loader2, RefreshCw } from 'lucide-react'

export default function DriverDashboard() {
  const { user } = useAuth()
  const [vehicle, setVehicle] = useState(null)
  const [passengers, setPassengers] = useState([])
  const [loading, setLoading] = useState(true)
  const [tripActive, setTripActive] = useState(false)
  const [updating, setUpdating] = useState(false)
  const [currentLoc, setCurrentLoc] = useState(null)
  const socketRef = useRef(null)
  const watchRef = useRef(null)

  useEffect(() => {
    API.get('/vehicles').then(r => {
      const v = r.data.find(v => v.driverPhone === user.phone || v.driverName === user.name)
      if (v) {
        setVehicle(v)
        API.get(`/bookings/user/${user._id}`).then(b => setPassengers(b.data)).catch(() => {})
      }
    }).catch(() => toast.error('Failed to load vehicle'))
    .finally(() => setLoading(false))

    const socket = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000')
    socketRef.current = socket
    socket.on('connect', () => console.log('Driver socket connected'))
    return () => { socket.disconnect(); if (watchRef.current) navigator.geolocation.clearWatch(watchRef.current) }
  }, [user])

  const startTrip = () => {
    setTripActive(true)
    toast.success('Trip started! Broadcasting location...')
    if (!navigator.geolocation) { toast.error('Geolocation not supported'); return }
    watchRef.current = navigator.geolocation.watchPosition(
      async ({ coords }) => {
        const { latitude, longitude } = coords
        setCurrentLoc({ lat: latitude, lng: longitude })
        socketRef.current?.emit('driver-location-update', { vehicleId: vehicle._id, latitude, longitude })
        try {
          await API.post('/location/update', { vehicleId: vehicle._id, latitude, longitude })
        } catch {}
      },
      () => {
        // Fallback: simulate movement in India
        const interval = setInterval(() => {
          const lat = 28.6139 + (Math.random() - 0.5) * 0.01
          const lng = 77.2090 + (Math.random() - 0.5) * 0.01
          setCurrentLoc({ lat, lng })
          socketRef.current?.emit('driver-location-update', { vehicleId: vehicle?._id, latitude: lat, longitude: lng })
          API.post('/location/update', { vehicleId: vehicle?._id, latitude: lat, longitude: lng }).catch(() => {})
        }, 3000)
        watchRef.current = interval
      },
      { enableHighAccuracy: true, maximumAge: 5000 }
    )
  }

  const endTrip = () => {
    setTripActive(false)
    if (typeof watchRef.current === 'number') clearInterval(watchRef.current)
    else if (watchRef.current) navigator.geolocation.clearWatch(watchRef.current)
    toast.success('Trip ended.')
  }

  const manualUpdate = async () => {
    setUpdating(true)
    const lat = 28.6139 + (Math.random() - 0.5) * 0.05
    const lng = 77.2090 + (Math.random() - 0.5) * 0.05
    try {
      await API.post('/location/update', { vehicleId: vehicle?._id, latitude: lat, longitude: lng })
      socketRef.current?.emit('driver-location-update', { vehicleId: vehicle?._id, latitude: lat, longitude: lng })
      setCurrentLoc({ lat, lng })
      toast.success('Location updated!')
    } catch { toast.error('Update failed') }
    finally { setUpdating(false) }
  }

  if (loading) return <div className="min-h-screen bg-slate-50 dark:bg-slate-950"><Navbar /><Spinner text="Loading driver panel..." /></div>

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="hero-gradient rounded-3xl p-7 mb-8 text-white">
          <p className="text-blue-200 text-sm mb-1">Driver Dashboard</p>
          <h1 className="text-3xl font-black mb-1">{user.name}</h1>
          <p className="text-blue-100 text-sm">{user.phone} · {user.email}</p>
          <div className="flex gap-4 mt-4">
            <div className="bg-white/20 backdrop-blur rounded-xl px-4 py-2 text-center">
              <p className="text-xl font-black">{vehicle?.vehicleNumber || '—'}</p>
              <p className="text-xs text-blue-100">My Vehicle</p>
            </div>
            <div className="bg-white/20 backdrop-blur rounded-xl px-4 py-2 text-center">
              <p className="text-xl font-black">{vehicle?.availableSeats ?? '—'}</p>
              <p className="text-xs text-blue-100">Available Seats</p>
            </div>
            <div className={`backdrop-blur rounded-xl px-4 py-2 text-center ${tripActive ? 'bg-emerald-500/80' : 'bg-white/20'}`}>
              <p className="text-xl font-black">{tripActive ? '🟢' : '🔴'}</p>
              <p className="text-xs text-blue-100">{tripActive ? 'On Trip' : 'Idle'}</p>
            </div>
          </div>
        </div>

        {!vehicle && (
          <div className="card text-center py-12 mb-6">
            <Bus size={48} className="mx-auto text-slate-300 mb-3" />
            <p className="font-semibold text-slate-500">No vehicle assigned to your account yet.</p>
            <p className="text-xs text-slate-400 mt-1">Contact admin to assign a vehicle.</p>
          </div>
        )}

        {vehicle && (
          <div className="grid md:grid-cols-2 gap-6">
            {/* Vehicle Info */}
            <div className="card">
              <h2 className="font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
                <Bus size={18} className="text-primary-600" /> My Vehicle
              </h2>
              <div className="space-y-3 text-sm">
                {[['Number', vehicle.vehicleNumber], ['Type', vehicle.type], ['Route', vehicle.route], ['Total Seats', vehicle.totalSeats], ['Available', vehicle.availableSeats], ['Fare', `₹${vehicle.fare}/seat`]].map(([k,v]) => (
                  <div key={k} className="flex justify-between border-b border-slate-100 dark:border-slate-800 pb-2 last:border-0">
                    <span className="text-slate-500">{k}</span>
                    <span className="font-semibold">{v}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Trip Controls */}
            <div className="card">
              <h2 className="font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
                <Navigation size={18} className="text-primary-600" /> Trip Controls
              </h2>
              <div className="space-y-3">
                {!tripActive ? (
                  <button onClick={startTrip} className="btn-success w-full flex items-center justify-center gap-2">
                    <Play size={16} /> Start Trip & Broadcast Location
                  </button>
                ) : (
                  <button onClick={endTrip} className="btn-danger w-full flex items-center justify-center gap-2">
                    <Square size={16} /> End Trip
                  </button>
                )}
                <button onClick={manualUpdate} disabled={updating || !vehicle}
                  className="btn-secondary w-full flex items-center justify-center gap-2">
                  {updating ? <Loader2 size={16} className="animate-spin" /> : <RefreshCw size={16} />}
                  {updating ? 'Updating...' : 'Manual Location Update'}
                </button>

                {currentLoc && (
                  <div className="bg-emerald-50 dark:bg-emerald-900/20 rounded-xl p-3 text-xs">
                    <p className="font-semibold text-emerald-700 dark:text-emerald-300 flex items-center gap-1 mb-1">
                      <MapPin size={12} /> Current GPS
                    </p>
                    <p className="text-emerald-600">Lat: {currentLoc.lat.toFixed(6)}</p>
                    <p className="text-emerald-600">Lng: {currentLoc.lng.toFixed(6)}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Passengers */}
            <div className="card md:col-span-2">
              <h2 className="font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
                <Users size={18} className="text-primary-600" /> Passengers ({passengers.length})
              </h2>
              {passengers.length === 0 ? (
                <p className="text-slate-400 text-sm text-center py-6">No passengers yet on this trip</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-slate-100 dark:border-slate-800">
                        {['#', 'Booking ID', 'Seats', 'Amount', 'Status'].map(h => (
                          <th key={h} className="text-left py-2 px-3 text-xs font-semibold text-slate-500">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {passengers.map((p, i) => (
                        <tr key={p._id} className="border-b border-slate-50 dark:border-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-800/30">
                          <td className="py-2.5 px-3 text-slate-500">{i+1}</td>
                          <td className="py-2.5 px-3 font-mono text-xs">{p._id?.slice(-8)}</td>
                          <td className="py-2.5 px-3 font-semibold">{p.seatNumbers?.join(', ')}</td>
                          <td className="py-2.5 px-3 font-bold text-primary-600">₹{p.amount}</td>
                          <td className="py-2.5 px-3">
                            <span className={`badge text-[10px] ${p.status === 'confirmed' ? 'badge-success' : 'badge-danger'}`}>{p.status}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
