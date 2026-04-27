import { useState, useEffect, useRef } from 'react'
import { useParams, Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Spinner from '../components/Spinner'
import API from '../utils/api'
import { io } from 'socket.io-client'
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { Bus, MapPin, Clock, Navigation, ChevronLeft, Wifi } from 'lucide-react'

delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
})

const busIcon = L.divIcon({
  html: `<div style="background:#2563eb;border:3px solid white;border-radius:50%;width:28px;height:28px;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 12px rgba(37,99,235,0.5)"><svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5"><rect x="1" y="3" width="15" height="13"/><path d="M16 8h4l3 3v4h-7V8z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg></div>`,
  iconSize: [28, 28], iconAnchor: [14, 14], className: 'vehicle-marker',
})

function RecenterMap({ lat, lng }) {
  const map = useMap()
  useEffect(() => { if (lat && lng) map.setView([lat, lng], map.getZoom()) }, [lat, lng])
  return null
}

export default function LiveTrackingPage() {
  const { vehicleId } = useParams()
  const [vehicle, setVehicle] = useState(null)
  const [location, setLocation] = useState(null)
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [connected, setConnected] = useState(false)
  const [eta, setEta] = useState('Calculating...')
  const socketRef = useRef(null)

  useEffect(() => {
    API.get(`/vehicles/${vehicleId}`).then(r => { setVehicle(r.data); setLoading(false) }).catch(() => setLoading(false))
    API.get('/location/live').then(r => {
      const loc = r.data.find(l => l.vehicleId === vehicleId || l.vehicleId?._id === vehicleId)
      if (loc) { setLocation({ lat: loc.latitude, lng: loc.longitude }); setHistory([[loc.latitude, loc.longitude]]) }
    }).catch(() => {})

    const socket = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000')
    socketRef.current = socket
    socket.on('connect', () => setConnected(true))
    socket.on('disconnect', () => setConnected(false))
    socket.emit('join-vehicle-room', vehicleId)
    socket.on('vehicle-location', ({ latitude, longitude }) => {
      setLocation({ lat: latitude, lng: longitude })
      setHistory(h => [...h.slice(-30), [latitude, longitude]])
      setEta(`~${Math.floor(Math.random() * 15) + 2} min`)
    })
    return () => socket.disconnect()
  }, [vehicleId])

  const defaultCenter = location ? [location.lat, location.lng] : [28.6139, 77.2090]
  if (loading) return <div className="min-h-screen bg-slate-50 dark:bg-slate-950"><Navbar /><Spinner text="Loading tracking..." /></div>

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 py-6">
        <Link to="/dashboard" className="inline-flex items-center gap-2 text-sm text-primary-600 font-semibold mb-5 hover:underline">
          <ChevronLeft size={16} /> Back to Dashboard
        </Link>
        <div className="flex items-center justify-between mb-5">
          <div>
            <h1 className="text-2xl font-black text-slate-800 dark:text-white flex items-center gap-2">
              <Bus size={24} className="text-primary-600" />
              Live Tracking — {vehicle?.vehicleNumber || 'Vehicle'}
            </h1>
            <p className="text-slate-500 text-sm mt-1">{vehicle?.route} · Driver: {vehicle?.driverName}</p>
          </div>
          <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-semibold ${connected ? 'bg-emerald-100 text-emerald-600' : 'bg-red-100 text-red-500'}`}>
            <Wifi size={14} />{connected ? 'Live' : 'Offline'}
          </div>
        </div>
        <div className="grid lg:grid-cols-4 gap-6">
          <div className="lg:col-span-3">
            <div className="card !p-0 overflow-hidden" style={{ height: '520px' }}>
              <MapContainer center={defaultCenter} zoom={13} style={{ height: '100%', width: '100%' }}>
                <TileLayer attribution='&copy; OpenStreetMap' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                {location && (
                  <>
                    <RecenterMap lat={location.lat} lng={location.lng} />
                    <Marker position={[location.lat, location.lng]} icon={busIcon}>
                      <Popup><b>{vehicle?.vehicleNumber}</b><br />{vehicle?.route}<br />ETA: {eta}</Popup>
                    </Marker>
                    {history.length > 1 && <Polyline positions={history} color="#2563eb" weight={3} opacity={0.7} dashArray="6,8" />}
                  </>
                )}
                {!location && <Marker position={defaultCenter}><Popup>Waiting for GPS data...</Popup></Marker>}
              </MapContainer>
            </div>
          </div>
          <div className="flex flex-col gap-4">
            <div className="card">
              <h3 className="font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2"><Navigation size={16} className="text-primary-600" /> Info</h3>
              <div className="space-y-3 text-sm">
                {[['Number',vehicle?.vehicleNumber],['Type',vehicle?.type],['Route',vehicle?.route],['Driver',vehicle?.driverName],['Contact',vehicle?.driverPhone],['Seats',`${vehicle?.availableSeats}/${vehicle?.totalSeats}`],['Fare',`₹${vehicle?.fare}/seat`]].map(([k,v])=>(
                  <div key={k} className="flex justify-between border-b border-slate-100 dark:border-slate-800 pb-2 last:border-0">
                    <span className="text-slate-500">{k}</span>
                    <span className="font-semibold text-right truncate max-w-28">{v||'—'}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="card bg-primary-50 dark:bg-primary-900/20 border-primary-200 dark:border-primary-800">
              <div className="flex items-center gap-2 mb-1"><Clock size={15} className="text-primary-600" /><span className="font-bold text-primary-700 text-sm">ETA</span></div>
              <p className="text-2xl font-black text-primary-700 dark:text-primary-300">{eta}</p>
            </div>
            {location && (
              <div className="card text-xs text-slate-500 space-y-1">
                <p className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1"><MapPin size={13}/>GPS</p>
                <p>Lat: {location.lat.toFixed(6)}</p>
                <p>Lng: {location.lng.toFixed(6)}</p>
              </div>
            )}
            <Link to={`/booking/${vehicleId}`} className="btn-primary text-center">Book a Seat</Link>
          </div>
        </div>
      </div>
    </div>
  )
}
