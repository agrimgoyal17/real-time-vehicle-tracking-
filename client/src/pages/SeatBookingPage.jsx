import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Spinner from '../components/Spinner'
import API from '../utils/api'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'
import { Bus, ChevronLeft, DollarSign, Users, Loader2 } from 'lucide-react'

function SeatButton({ num, status, onClick }) {
  const cls = status === 'booked' ? 'seat-booked' : status === 'selected' ? 'seat-selected' : status === 'driver' ? 'seat-driver' : 'seat-available'
  return (
    <button
      className={cls}
      disabled={status === 'booked' || status === 'driver'}
      onClick={() => onClick(num)}
      title={`Seat ${num} - ${status}`}
    >
      {num}
    </button>
  )
}

export default function SeatBookingPage() {
  const { vehicleId } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [vehicle, setVehicle] = useState(null)
  const [booking, setBooking] = useState(null)
  const [selected, setSelected] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    Promise.all([
      API.get(`/vehicles/${vehicleId}`),
      API.get(`/bookings/user/${user._id}`),
    ]).then(([v, b]) => {
      setVehicle(v.data)
      setBooking(b.data.find(bk => bk.vehicleId?._id === vehicleId || bk.vehicleId === vehicleId))
    }).catch(() => toast.error('Failed to load')).finally(() => setLoading(false))
  }, [vehicleId, user._id])

  if (loading) return <div className="min-h-screen bg-slate-50 dark:bg-slate-950"><Navbar /><Spinner text="Loading seats..." /></div>
  if (!vehicle) return <div className="min-h-screen bg-slate-50 dark:bg-slate-950"><Navbar /><div className="text-center py-24">Vehicle not found</div></div>

  const totalSeats = vehicle.totalSeats || 40
  const bookedSeats = booking?.seatNumbers || []
  const fare = vehicle.fare || 0
  const totalFare = selected.length * fare

  const getSeatStatus = (n) => {
    if (n === 1) return 'driver'
    if (bookedSeats.includes(n)) return 'booked'
    if (selected.includes(n)) return 'selected'
    return 'available'
  }

  const toggleSeat = (n) => {
    if (bookedSeats.includes(n) || n === 1) return
    setSelected(s => s.includes(n) ? s.filter(x => x !== n) : [...s, n])
  }

  const confirmBooking = async () => {
    if (selected.length === 0) { toast.error('Select at least one seat'); return }
    setSubmitting(true)
    try {
      const { data } = await API.post('/bookings/create', {
        vehicleId, seatNumbers: selected, amount: totalFare,
      })
      toast.success('Booking created! Proceeding to payment...')
      navigate(`/payment/${data._id}`)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed')
    } finally {
      setSubmitting(false)
    }
  }

  // Build rows of 4
  const rows = []
  for (let i = 1; i <= totalSeats; i += 4) {
    rows.push([i, i+1, i+2, i+3].filter(n => n <= totalSeats))
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-8">
        <Link to={`/vehicle/${vehicleId}`} className="inline-flex items-center gap-2 text-sm text-primary-600 font-semibold mb-5 hover:underline">
          <ChevronLeft size={16} /> Vehicle Details
        </Link>

        <h1 className="text-2xl font-black text-slate-800 dark:text-white mb-1 flex items-center gap-2">
          <Bus size={24} className="text-primary-600" /> Seat Booking
        </h1>
        <p className="text-slate-500 text-sm mb-6">{vehicle.vehicleNumber} · {vehicle.route} · ₹{fare}/seat</p>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Seat Map */}
          <div className="lg:col-span-2 card">
            {/* Legend */}
            <div className="flex flex-wrap gap-3 mb-6 pb-4 border-b border-slate-100 dark:border-slate-800">
              {[
                ['seat-available', 'Available'],
                ['seat-booked', 'Booked'],
                ['seat-selected', 'Selected'],
                ['seat-driver', 'Driver'],
              ].map(([cls, lbl]) => (
                <div key={lbl} className="flex items-center gap-2">
                  <div className={`${cls} w-7 h-7 text-[10px]`}></div>
                  <span className="text-xs text-slate-600 dark:text-slate-400">{lbl}</span>
                </div>
              ))}
            </div>

            {/* Bus layout */}
            <div className="flex flex-col items-center gap-2">
              {/* Driver row */}
              <div className="w-full flex justify-start mb-2">
                <div className="seat-driver w-10 h-10 text-xs">D</div>
                <span className="ml-3 text-xs text-slate-400 self-center">← Driver</span>
              </div>
              {/* Seats */}
              {rows.map((row, ri) => (
                <div key={ri} className="flex gap-2 w-full">
                  {row.slice(0,2).map(n => (
                    <SeatButton key={n} num={n} status={getSeatStatus(n)} onClick={toggleSeat} />
                  ))}
                  <div className="flex-1" />
                  {row.slice(2).map(n => (
                    <SeatButton key={n} num={n} status={getSeatStatus(n)} onClick={toggleSeat} />
                  ))}
                </div>
              ))}
            </div>
          </div>

          {/* Summary */}
          <div className="flex flex-col gap-4">
            <div className="card">
              <h3 className="font-bold text-slate-800 dark:text-white mb-4">Booking Summary</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-500">Vehicle</span>
                  <span className="font-semibold">{vehicle.vehicleNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Route</span>
                  <span className="font-semibold text-right max-w-28 truncate">{vehicle.route}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Fare/Seat</span>
                  <span className="font-semibold">₹{fare}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Selected</span>
                  <div className="flex flex-wrap gap-1 justify-end max-w-32">
                    {selected.length > 0 ? selected.map(s => (
                      <span key={s} className="badge badge-info text-[10px]">{s}</span>
                    )) : <span className="text-slate-400 text-xs">None</span>}
                  </div>
                </div>
                <div className="border-t border-slate-100 dark:border-slate-800 pt-3 flex justify-between">
                  <span className="font-bold text-slate-800 dark:text-white">Total</span>
                  <span className="font-black text-primary-600 dark:text-primary-400 text-lg">₹{totalFare}</span>
                </div>
              </div>
            </div>

            <div className="card bg-slate-50 dark:bg-slate-800/50 text-xs text-slate-500 space-y-1">
              <div className="flex justify-between"><span>Total Seats</span><span>{vehicle.totalSeats}</span></div>
              <div className="flex justify-between"><span>Available</span><span className="text-emerald-600 font-semibold">{vehicle.availableSeats}</span></div>
              <div className="flex justify-between"><span>Booked</span><span className="text-red-500 font-semibold">{vehicle.totalSeats - vehicle.availableSeats}</span></div>
            </div>

            <button
              onClick={confirmBooking}
              disabled={submitting || selected.length === 0}
              className="btn-primary w-full flex items-center justify-center gap-2"
            >
              {submitting ? <Loader2 size={16} className="animate-spin" /> : <DollarSign size={16} />}
              {submitting ? 'Processing...' : `Pay ₹${totalFare}`}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
