import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Spinner from '../components/Spinner'
import API from '../utils/api'
import toast from 'react-hot-toast'
import { CreditCard, CheckCircle, Download, Loader2, ChevronLeft, Bus, Lock } from 'lucide-react'

const PAYMENT_METHODS = [
  { id: 'upi', label: 'UPI / QR Pay', icon: '📱' },
  { id: 'card', label: 'Credit / Debit Card', icon: '💳' },
  { id: 'netbanking', label: 'Net Banking', icon: '🏦' },
  { id: 'wallet', label: 'Wallets', icon: '👛' },
]

export default function PaymentPage() {
  const { bookingId } = useParams()
  const navigate = useNavigate()
  const [booking, setBooking] = useState(null)
  const [loading, setLoading] = useState(true)
  const [method, setMethod] = useState('upi')
  const [paying, setPaying] = useState(false)
  const [success, setSuccess] = useState(false)
  const [receipt, setReceipt] = useState(null)
  const [cardDetails, setCardDetails] = useState({ number: '', expiry: '', cvv: '', name: '' })
  const [upi, setUpi] = useState('')

  useEffect(() => {
    API.get(`/bookings/user/me`).then(r => {
      const b = r.data?.find ? r.data.find(x => x._id === bookingId) : null
      setBooking(b)
    }).catch(() => {}).finally(() => setLoading(false))

    // Fallback: try getting booking another way
    if (!booking) {
      API.get('/bookings/user/me').then(r => {
        const found = Array.isArray(r.data) ? r.data.find(x => x._id === bookingId) : null
        if (found) setBooking(found)
      }).catch(() => {}).finally(() => setLoading(false))
    }
  }, [bookingId])

  const handlePay = async () => {
    setPaying(true)
    try {
      await new Promise(r => setTimeout(r, 2200))
      const { data } = await API.post('/payments/create', {
        bookingId,
        amount: booking?.amount || 0,
        paymentMethod: method,
      })
      setReceipt(data)
      setSuccess(true)
      toast.success('Payment Successful! 🎉')
    } catch {
      toast.error('Payment failed. Please retry.')
    } finally {
      setPaying(false)
    }
  }

  const downloadReceipt = () => {
    import('jspdf').then(({ jsPDF }) => {
      const doc = new jsPDF()
      doc.setFontSize(20)
      doc.setTextColor(37, 99, 235)
      doc.text('RTVTBS - Booking Receipt', 20, 25)
      doc.setFontSize(11)
      doc.setTextColor(0, 0, 0)
      const lines = [
        ['Booking ID', bookingId],
        ['Payment ID', receipt?._id || 'PAY-' + Date.now()],
        ['Amount Paid', `INR ${booking?.amount || receipt?.amount}`],
        ['Payment Method', method.toUpperCase()],
        ['Status', 'SUCCESS'],
        ['Seats', booking?.seatNumbers?.join(', ') || '—'],
        ['Date', new Date().toLocaleString()],
      ]
      lines.forEach(([k, v], i) => {
        doc.text(`${k}: ${v}`, 20, 50 + i * 12)
      })
      doc.save(`Receipt-${bookingId}.pdf`)
    })
  }

  if (loading) return <div className="min-h-screen bg-slate-50 dark:bg-slate-950"><Navbar /><Spinner text="Loading payment..." /></div>

  if (success) return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center">
      <div className="card max-w-md w-full mx-4 text-center animate-slide-up shadow-2xl">
        <div className="w-20 h-20 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center mx-auto mb-5">
          <CheckCircle size={40} className="text-emerald-500" />
        </div>
        <h2 className="text-2xl font-black text-slate-800 dark:text-white mb-2">Payment Successful!</h2>
        <p className="text-slate-500 mb-6 text-sm">Your seats are confirmed. Have a great journey! 🚌</p>
        <div className="bg-slate-50 dark:bg-slate-800 rounded-2xl p-4 text-left text-sm space-y-2 mb-6">
          <div className="flex justify-between"><span className="text-slate-500">Booking ID</span><span className="font-semibold truncate max-w-36 text-right">{bookingId}</span></div>
          <div className="flex justify-between"><span className="text-slate-500">Amount</span><span className="font-black text-emerald-600">₹{booking?.amount}</span></div>
          <div className="flex justify-between"><span className="text-slate-500">Seats</span><span className="font-semibold">{booking?.seatNumbers?.join(', ')}</span></div>
          <div className="flex justify-between"><span className="text-slate-500">Method</span><span className="font-semibold uppercase">{method}</span></div>
        </div>
        <div className="flex gap-3">
          <button onClick={downloadReceipt} className="btn-secondary flex-1 flex items-center justify-center gap-2 text-sm">
            <Download size={15} /> Receipt
          </button>
          <Link to="/my-bookings" className="btn-primary flex-1 text-center text-sm">My Bookings</Link>
        </div>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Navbar />
      <div className="max-w-3xl mx-auto px-4 py-8">
        <Link to="/dashboard" className="inline-flex items-center gap-2 text-sm text-primary-600 font-semibold mb-5 hover:underline">
          <ChevronLeft size={16} /> Cancel
        </Link>
        <h1 className="text-2xl font-black text-slate-800 dark:text-white mb-6 flex items-center gap-2">
          <CreditCard size={24} className="text-primary-600" /> Secure Payment
        </h1>

        <div className="grid md:grid-cols-5 gap-6">
          {/* Payment form */}
          <div className="md:col-span-3 space-y-5">
            {/* Method selector */}
            <div className="card">
              <h3 className="font-bold text-slate-800 dark:text-white mb-3 text-sm">Select Payment Method</h3>
              <div className="grid grid-cols-2 gap-2">
                {PAYMENT_METHODS.map(m => (
                  <button key={m.id} onClick={() => setMethod(m.id)}
                    className={`flex items-center gap-2 p-3 rounded-xl border-2 text-sm font-semibold transition-all ${
                      method === m.id ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300' : 'border-slate-200 dark:border-slate-700 hover:border-primary-300'
                    }`}>
                    <span>{m.icon}</span>{m.label}
                  </button>
                ))}
              </div>
            </div>

            {method === 'upi' && (
              <div className="card">
                <label className="label">UPI ID</label>
                <input value={upi} onChange={e => setUpi(e.target.value)}
                  placeholder="yourname@upi" className="input-field" />
                <div className="mt-4 flex justify-center">
                  <div className="w-32 h-32 bg-slate-100 dark:bg-slate-800 rounded-xl flex items-center justify-center text-slate-400 text-xs border-2 border-dashed border-slate-300">
                    QR Code Demo
                  </div>
                </div>
              </div>
            )}

            {method === 'card' && (
              <div className="card space-y-3">
                <div>
                  <label className="label">Card Number</label>
                  <input value={cardDetails.number} onChange={e => setCardDetails(d => ({...d, number: e.target.value}))}
                    placeholder="1234 5678 9012 3456" maxLength={19} className="input-field" />
                </div>
                <div>
                  <label className="label">Cardholder Name</label>
                  <input value={cardDetails.name} onChange={e => setCardDetails(d => ({...d, name: e.target.value}))}
                    placeholder="RAMESH KUMAR" className="input-field" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="label">Expiry</label>
                    <input value={cardDetails.expiry} onChange={e => setCardDetails(d => ({...d, expiry: e.target.value}))}
                      placeholder="MM/YY" maxLength={5} className="input-field" />
                  </div>
                  <div>
                    <label className="label">CVV</label>
                    <input value={cardDetails.cvv} onChange={e => setCardDetails(d => ({...d, cvv: e.target.value}))}
                      placeholder="•••" maxLength={3} type="password" className="input-field" />
                  </div>
                </div>
              </div>
            )}

            <button onClick={handlePay} disabled={paying}
              className="btn-primary w-full flex items-center justify-center gap-2 py-4">
              {paying ? <Loader2 size={18} className="animate-spin" /> : <Lock size={18} />}
              {paying ? 'Processing Payment...' : `Pay ₹${booking?.amount || 0} Securely`}
            </button>
            <p className="text-center text-xs text-slate-400 flex items-center justify-center gap-1">
              <Lock size={11} /> 256-bit SSL encrypted · Demo payment gateway
            </p>
          </div>

          {/* Order Summary */}
          <div className="md:col-span-2">
            <div className="card sticky top-20">
              <h3 className="font-bold text-slate-800 dark:text-white mb-4">Order Summary</h3>
              <div className="w-14 h-14 bg-primary-100 dark:bg-primary-900/30 rounded-2xl flex items-center justify-center text-primary-600 mb-4">
                <Bus size={28} />
              </div>
              <div className="space-y-2 text-sm mb-4">
                <div className="flex justify-between">
                  <span className="text-slate-500">Booking ID</span>
                  <span className="font-semibold text-xs truncate max-w-28 text-right">{bookingId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Seats</span>
                  <span className="font-semibold">{booking?.seatNumbers?.join(', ') || '—'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Qty</span>
                  <span className="font-semibold">{booking?.seatNumbers?.length || 1} seat(s)</span>
                </div>
              </div>
              <div className="border-t border-slate-100 dark:border-slate-800 pt-3 flex justify-between items-center">
                <span className="font-bold">Total</span>
                <span className="font-black text-2xl text-primary-600 dark:text-primary-400">₹{booking?.amount || 0}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
