import { useState, useEffect } from 'react'
import Navbar from '../components/Navbar'
import Spinner from '../components/Spinner'
import API from '../utils/api'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'
import { Bus, Download, X, RefreshCw, Clock, CheckCircle, AlertCircle, Loader2 } from 'lucide-react'

export default function MyBookingsPage() {
  const { user } = useAuth()
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [cancelling, setCancelling] = useState(null)

  const fetch = async () => {
    try {
      const { data } = await API.get(`/bookings/user/${user._id}`)
      setBookings(data)
    } catch { toast.error('Failed to load bookings') }
    finally { setLoading(false) }
  }

  useEffect(() => { fetch() }, [user._id])

  const cancel = async (id) => {
    if (!confirm('Cancel this booking? A refund will be initiated.')) return
    setCancelling(id)
    try {
      await API.put(`/bookings/cancel/${id}`)
      toast.success('Booking cancelled. Refund initiated in 3-5 business days.')
      fetch()
    } catch { toast.error('Cancellation failed') }
    finally { setCancelling(null) }
  }

  const downloadTicket = (b) => {
    import('jspdf').then(({ jsPDF }) => {
      const doc = new jsPDF()
      doc.setFontSize(18)
      doc.setTextColor(37, 99, 235)
      doc.text('RTVTBS - Travel Ticket', 20, 25)
      doc.setFontSize(10)
      doc.setTextColor(0, 0, 0)
      const lines = [
        ['Booking ID', b._id],
        ['Vehicle', b.vehicleId?.vehicleNumber || '—'],
        ['Route', b.vehicleId?.route || '—'],
        ['Driver', b.vehicleId?.driverName || '—'],
        ['Seats', b.seatNumbers?.join(', ')],
        ['Amount Paid', `INR ${b.amount}`],
        ['Status', b.status?.toUpperCase()],
        ['Date', new Date(b.createdAt).toLocaleString()],
      ]
      lines.forEach(([k, v], i) => { doc.text(`${k}: ${v || '—'}`, 20, 50 + i * 12) })
      doc.save(`Ticket-${b._id}.pdf`)
    })
  }

  const statusIcon = s => s === 'confirmed' ? <CheckCircle size={14} className="text-emerald-500" /> : s === 'cancelled' ? <X size={14} className="text-red-500" /> : <Clock size={14} className="text-amber-500" />
  const statusBadge = s => s === 'confirmed' ? 'badge-success' : s === 'cancelled' ? 'badge-danger' : 'badge-warning'

  if (loading) return <div className="min-h-screen bg-slate-50 dark:bg-slate-950"><Navbar /><Spinner text="Loading bookings..." /></div>

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-black text-slate-800 dark:text-white flex items-center gap-2">
            <Bus size={24} className="text-primary-600" /> My Bookings
            <span className="badge badge-info">{bookings.length}</span>
          </h1>
          <button onClick={fetch} className="btn-secondary flex items-center gap-2 text-sm !px-3 !py-2">
            <RefreshCw size={14} /> Refresh
          </button>
        </div>

        {bookings.length === 0 ? (
          <div className="card text-center py-20">
            <Bus size={52} className="mx-auto text-slate-300 dark:text-slate-600 mb-4" />
            <h3 className="font-bold text-slate-600 dark:text-slate-400 mb-2">No Bookings Yet</h3>
            <p className="text-sm text-slate-400 mb-5">Start your journey by booking a seat</p>
            <a href="/dashboard" className="btn-primary inline-flex">Browse Vehicles</a>
          </div>
        ) : (
          <div className="space-y-4">
            {bookings.map(b => (
              <div key={b._id} className="card animate-fade-in hover:shadow-lg transition-shadow">
                <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                  {/* Icon */}
                  <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/30 rounded-2xl flex items-center justify-center text-primary-600 shrink-0">
                    <Bus size={24} />
                  </div>

                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-bold text-slate-800 dark:text-white">{b.vehicleId?.vehicleNumber || 'Vehicle'}</h3>
                      <span className={`badge ${statusBadge(b.status)} flex items-center gap-1`}>
                        {statusIcon(b.status)} {b.status}
                      </span>
                    </div>
                    <p className="text-sm text-slate-500 mb-3">{b.vehicleId?.route || 'Route'} · Driver: {b.vehicleId?.driverName || '—'}</p>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                      <div>
                        <p className="text-xs text-slate-400">Booking ID</p>
                        <p className="font-semibold text-xs truncate">{b._id?.slice(-8)}</p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-400">Seats</p>
                        <p className="font-semibold">{b.seatNumbers?.join(', ') || '—'}</p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-400">Amount</p>
                        <p className="font-bold text-primary-600">₹{b.amount}</p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-400">Refund</p>
                        <span className={`badge text-[10px] ${b.refundStatus === 'completed' ? 'badge-success' : b.refundStatus === 'pending' ? 'badge-warning' : 'badge-info'}`}>
                          {b.refundStatus || 'N/A'}
                        </span>
                      </div>
                    </div>
                    <p className="text-xs text-slate-400 mt-2">
                      Booked: {new Date(b.createdAt).toLocaleString()}
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex sm:flex-col gap-2 shrink-0">
                    <button onClick={() => downloadTicket(b)}
                      className="btn-secondary flex items-center gap-1 !px-3 !py-2 text-xs">
                      <Download size={13} /> Ticket
                    </button>
                    {b.status === 'confirmed' && (
                      <button
                        onClick={() => cancel(b._id)}
                        disabled={cancelling === b._id}
                        className="btn-danger flex items-center gap-1 !px-3 !py-2 text-xs"
                      >
                        {cancelling === b._id ? <Loader2 size={13} className="animate-spin" /> : <X size={13} />}
                        Cancel
                      </button>
                    )}
                  </div>
                </div>

                {/* Refund notice */}
                {b.status === 'cancelled' && b.refundStatus === 'pending' && (
                  <div className="mt-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl px-4 py-2.5 flex items-center gap-2 text-sm">
                    <RefreshCw size={14} className="text-amber-500 animate-spin" />
                    <span className="text-amber-700 dark:text-amber-300">Refund of <b>₹{b.amount}</b> is being processed (3–5 business days)</span>
                  </div>
                )}
                {b.status === 'cancelled' && b.refundStatus === 'completed' && (
                  <div className="mt-4 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-xl px-4 py-2.5 flex items-center gap-2 text-sm">
                    <CheckCircle size={14} className="text-emerald-500" />
                    <span className="text-emerald-700 dark:text-emerald-300">Refund of <b>₹{b.amount}</b> credited successfully</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
