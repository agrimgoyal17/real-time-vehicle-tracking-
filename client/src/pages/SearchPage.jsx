import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import { Search, MapPin, Calendar, Users } from 'lucide-react'
import toast from 'react-hot-toast'
import API from '../utils/api'

export default function SearchPage() {
  const navigate = useNavigate()
  const [source, setSource] = useState('')
  const [destination, setDestination] = useState('')
  const [journeyDate, setJourneyDate] = useState('')
  const [passengers, setPassengers] = useState(1)
  const [loading, setLoading] = useState(false)
  const [vehicles, setVehicles] = useState([])
  const [searched, setSearched] = useState(false)
  const [sort, setSort] = useState('recommended')

  const handleSearch = async (e) => {
    e.preventDefault()
    if (!source || !destination) {
      toast.error('Please enter source and destination')
      return
    }

    setLoading(true)
    try {
      const { data } = await API.post('/vehicles/search', { source, destination })
      setVehicles(data)
      setSearched(true)
      if (data.length === 0) {
        toast.info('No vehicles found for this route')
      } else {
        toast.success(`Found ${data.length} vehicles! 🚍`)
      }
    } catch (err) {
      toast.error('Search failed')
    } finally {
      setLoading(false)
    }
  }

  const getSortedVehicles = () => {
    let sorted = [...vehicles]
    if (sort === 'cheapest') sorted.sort((a, b) => a.fare - b.fare)
    else if (sort === 'fastest') sorted.sort((a, b) => parseInt(a.estimatedTime) - parseInt(b.estimatedTime))
    else if (sort === 'rated') sorted.sort((a, b) => b.rating - a.rating)
    return sorted
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search Form */}
        <div className="bg-white dark:bg-slate-900 rounded-xl shadow-lg p-6 mb-8 border border-slate-200 dark:border-slate-800">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">Search Vehicles</h2>
          
          <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">From</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3 w-5 h-5 text-blue-500" />
                <input
                  type="text"
                  placeholder="Source city"
                  value={source}
                  onChange={(e) => setSource(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg dark:bg-slate-800 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">To</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3 w-5 h-5 text-blue-500" />
                <input
                  type="text"
                  placeholder="Destination city"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg dark:bg-slate-800 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Date</label>
              <div className="relative">
                <Calendar className="absolute left-3 top-3 w-5 h-5 text-blue-500" />
                <input
                  type="date"
                  value={journeyDate}
                  onChange={(e) => setJourneyDate(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg dark:bg-slate-800 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Passengers</label>
              <div className="relative">
                <Users className="absolute left-3 top-3 w-5 h-5 text-blue-500" />
                <select
                  value={passengers}
                  onChange={(e) => setPassengers(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg dark:bg-slate-800 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                >
                  {[1,2,3,4,5,6].map(n => <option key={n} value={n}>{n}</option>)}
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg transition flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Search className="w-5 h-5" />
              {loading ? 'Searching...' : 'Search'}
            </button>
          </form>
        </div>

        {/* Results */}
        {searched && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                {vehicles.length} Vehicles Found
              </h3>
              
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg dark:bg-slate-800 dark:text-white"
              >
                <option value="recommended">Recommended</option>
                <option value="cheapest">Cheapest First</option>
                <option value="fastest">Fastest First</option>
                <option value="rated">Best Rated</option>
              </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {getSortedVehicles().map(vehicle => (
                <div
                  key={vehicle._id}
                  className="bg-white dark:bg-slate-900 rounded-xl shadow hover:shadow-lg transition overflow-hidden border border-slate-200 dark:border-slate-800"
                >
                  {/* Vehicle Image */}
                  <div className="bg-gradient-to-r from-blue-500 to-blue-600 h-32 flex items-center justify-center">
                    <div className="text-white text-center">
                      <p className="text-2xl font-bold">{vehicle.type}</p>
                      <p className="text-sm opacity-90">{vehicle.vehicleNumber}</p>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-4 space-y-3">
                    <div>
                      <h4 className="font-bold text-slate-900 dark:text-white">{vehicle.vehicleName}</h4>
                      <p className="text-sm text-slate-600 dark:text-slate-400">Driver: {vehicle.driverName}</p>
                    </div>

                    {/* Tags */}
                    {vehicle.tags && vehicle.tags.length > 0 && (
                      <div className="flex gap-2 flex-wrap">
                        {vehicle.tags.map(tag => (
                          <span key={tag} className="text-xs font-semibold bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 px-2 py-1 rounded">
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Details */}
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div className="bg-blue-50 dark:bg-blue-900/30 p-2 rounded">
                        <p className="text-xs text-slate-600 dark:text-slate-400">Fare</p>
                        <p className="font-bold text-blue-600 dark:text-blue-400">₹{vehicle.fare}</p>
                      </div>
                      <div className="bg-emerald-50 dark:bg-emerald-900/30 p-2 rounded">
                        <p className="text-xs text-slate-600 dark:text-slate-400">Seats</p>
                        <p className="font-bold text-emerald-600 dark:text-emerald-400">{vehicle.availableSeats}</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-sm">
                      <span className="flex items-center text-amber-500">
                        <span>⭐ {vehicle.rating.toFixed(1)}</span>
                      </span>
                      <span className="text-slate-600 dark:text-slate-400">{vehicle.estimatedTime}</span>
                    </div>

                    <button
                      onClick={() => navigate(`/vehicle-details/${vehicle._id}`, { state: { journeyDate, passengers } })}
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg transition"
                    >
                      View Details
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {vehicles.length === 0 && (
              <div className="text-center py-12">
                <p className="text-slate-600 dark:text-slate-400 text-lg">No vehicles found. Try different search parameters.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
