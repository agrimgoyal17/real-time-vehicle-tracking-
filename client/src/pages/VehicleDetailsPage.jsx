import { useState, useEffect } from 'react'
import { useParams, useLocation, useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import { Star, MapPin, Clock, Users, Phone, CheckCircle } from 'lucide-react'
import toast from 'react-hot-toast'
import API from '../utils/api'
import { formatCurrency } from '../utils/helpers'
import { useAuth } from '../context/AuthContext'

export default function VehicleDetailsPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const { user } = useAuth()
  const [vehicle, setVehicle] = useState(null)
  const [loading, setLoading] = useState(true)
  const [selectedSeats, setSelectedSeats] = useState([])
  const [ratings, setRatings] = useState([])

  useEffect(() => {
    fetchVehicle()
  }, [id])

  const fetchVehicle = async () => {
    try {
      const { data } = await API.get(`/vehicles/${id}`)
      setVehicle(data)
      
      // Fetch ratings
      const { data: ratingsData } = await API.get(`/ratings/vehicle/${id}`)
      setRatings(ratingsData)
    } catch (err) {
      toast.error('Failed to load vehicle details')
      navigate('/')
    } finally {
      setLoading(false)
    }
  }

  const handleSeatToggle = (seatNum) => {
    if (selectedSeats.includes(seatNum)) {
      setSelectedSeats(selectedSeats.filter(s => s !== seatNum))
    } else {
      if (selectedSeats.length < (location.state?.passengers || 1)) {
        setSelectedSeats([...selectedSeats, seatNum])
      } else {
        toast.error('You cannot select more seats than passengers')
      }
    }
  }

  const handleBooking = async () => {
    if (!user) {
      toast.error('Please login to book')
      return navigate('/login')
    }

    if (selectedSeats.length === 0) {
      toast.error('Please select at least one seat')
      return
    }

    try {
      const bookingData = {
        vehicleId: vehicle._id,
        seatNumbers: selectedSeats,
        amount: vehicle.fare * selectedSeats.length,
      }
      
      // Create booking
      const { data } = await API.post('/bookings/create', bookingData)
      
      // Navigate to payment
      navigate('/payment', { 
        state: { 
          booking: data, 
          vehicle,
          totalAmount: bookingData.amount,
          seatCount: selectedSeats.length 
        } 
      })
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed')
    }
  }

  if (loading) return <div className="min-h-screen flex items-center justify-center"><p>Loading...</p></div>
  if (!vehicle) return <div className="min-h-screen flex items-center justify-center"><p>Vehicle not found</p></div>

  const bookedSeats = []
  const totalSeats = vehicle.totalSeats
  const seatsPerRow = 4
  if (!vehicle) return <div className="min-h-screen bg-slate-50 dark:bg-slate-950"><Navbar /><div className="text-center py-24 text-slate-500">Vehicle not found</div></div>

  const details = [
    { icon: Bus, label: 'Vehicle Number', value: vehicle.vehicleNumber, color: 'blue' },
    { icon: Bus, label: 'Vehicle Type', value: vehicle.type, color: 'purple' },
    { icon: User, label: 'Driver Name', value: vehicle.driverName, color: 'green' },
    { icon: Phone, label: 'Driver Contact', value: vehicle.driverPhone, color: 'orange' },
    { icon: Route, label: 'Route', value: vehicle.route, color: 'red' },
    { icon: Users, label: 'Total Seats', value: vehicle.totalSeats, color: 'blue' },
    { icon: Users, label: 'Available Seats', value: vehicle.availableSeats, color: 'green' },
    { icon: DollarSign, label: 'Fare per Seat', value: `₹${vehicle.fare}`, color: 'orange' },
  ]

  const colorMap = {
    blue:'bg-blue-100 dark:bg-blue-900/30 text-blue-600',
    green:'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600',
    purple:'bg-purple-100 dark:bg-purple-900/30 text-purple-600',
    orange:'bg-orange-100 dark:bg-orange-900/30 text-orange-600',
    red:'bg-red-100 dark:bg-red-900/30 text-red-600',
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        <Link to="/dashboard" className="inline-flex items-center gap-2 text-sm text-primary-600 font-semibold mb-5 hover:underline">
          <ChevronLeft size={16} /> Back to Dashboard
        </Link>

        {/* Header */}
        <div className="hero-gradient rounded-3xl p-8 mb-8 text-white">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-white/20 backdrop-blur rounded-2xl flex items-center justify-center">
              <Bus size={32} />
            </div>
            <div>
              <p className="text-blue-200 text-sm font-medium">Vehicle Details</p>
              <h1 className="text-3xl font-black">{vehicle.vehicleNumber}</h1>
              <div className="flex items-center gap-3 mt-2">
                <span className="bg-white/20 backdrop-blur px-3 py-1 rounded-full text-xs font-semibold capitalize">{vehicle.type}</span>
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${vehicle.availableSeats > 0 ? 'bg-emerald-500' : 'bg-red-500'}`}>
                  {vehicle.availableSeats > 0 ? `${vehicle.availableSeats} Seats Available` : 'Fully Booked'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Details Grid */}
        <div className="grid sm:grid-cols-2 gap-4 mb-8">
          {details.map(({ icon: Icon, label, value, color }) => (
            <div key={label} className="card flex items-center gap-4 animate-fade-in">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${colorMap[color]}`}>
                <Icon size={20} />
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">{label}</p>
                <p className="font-bold text-slate-800 dark:text-white text-sm mt-0.5">{value || '—'}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Seat availability bar */}
        <div className="card mb-6">
          <h3 className="font-bold text-slate-800 dark:text-white mb-3">Seat Availability</h3>
          <div className="flex items-center gap-3 mb-2">
            <div className="flex-1 bg-slate-200 dark:bg-slate-700 rounded-full h-3 overflow-hidden">
              <div
                className="h-full bg-primary-600 rounded-full transition-all"
                style={{ width: `${((vehicle.totalSeats - vehicle.availableSeats) / vehicle.totalSeats) * 100}%` }}
              />
            </div>
            <span className="text-sm font-semibold text-slate-600 dark:text-slate-400 shrink-0">
              {vehicle.totalSeats - vehicle.availableSeats}/{vehicle.totalSeats} booked
            </span>
          </div>
          <div className="flex gap-4 text-xs text-slate-500">
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-emerald-400 inline-block"/>Available: {vehicle.availableSeats}</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-red-400 inline-block"/>Booked: {vehicle.totalSeats - vehicle.availableSeats}</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3">
          <Link to={`/tracking/${vehicleId}`} className="btn-secondary flex-1 text-center flex items-center justify-center gap-2">
            <MapPin size={16} /> Track Live
          </Link>
          <Link to={`/booking/${vehicleId}`} className="btn-primary flex-1 text-center flex items-center justify-center gap-2">
            <Bus size={16} /> Book Seats — ₹{vehicle.fare}/seat
          </Link>
        </div>
      </div>
    </div>
  )
}
