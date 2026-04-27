import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

export const formatCurrency = (amount) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount)

export const formatDate = (date) =>
  new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(date))

export const formatDateShort = (date) =>
  new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium' }).format(new Date(date))

export const getStatusColor = (status) => {
  const map = {
    confirmed: 'badge-success',
    pending: 'badge-warning',
    cancelled: 'badge-danger',
    completed: 'badge-info',
    success: 'badge-success',
    failed: 'badge-danger',
    refunded: 'badge-info',
    active: 'badge-success',
    inactive: 'badge-danger',
    'on-trip': 'badge-info',
  }
  return map[status] || 'badge-info'
}

export const downloadTicketPDF = (booking, vehicle, route, user) => {
  const doc = new jsPDF()
  const primaryColor = [37, 99, 235]

  // Header
  doc.setFillColor(...primaryColor)
  doc.rect(0, 0, 210, 45, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(20)
  doc.setFont('helvetica', 'bold')
  doc.text('RTVTBS', 14, 18)
  doc.setFontSize(11)
  doc.setFont('helvetica', 'normal')
  doc.text('Real Time Vehicle Tracking & Seat Booking System', 14, 28)
  doc.setFontSize(9)
  doc.text('E-TICKET / BOOKING RECEIPT', 14, 38)

  // Booking ID
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(10)
  doc.setFont('helvetica', 'bold')
  doc.text(`Booking ID: ${booking.bookingId || booking._id}`, 140, 18)
  doc.text(`Date: ${formatDate(booking.createdAt)}`, 140, 28)

  doc.setTextColor(30, 30, 30)
  doc.setFontSize(12)
  doc.setFont('helvetica', 'bold')
  doc.text('Passenger Details', 14, 60)

  autoTable(doc, {
    startY: 65,
    head: [['Field', 'Details']],
    body: [
      ['Passenger Name', user?.name || 'N/A'],
      ['Email', user?.email || 'N/A'],
      ['Phone', user?.phone || 'N/A'],
    ],
    theme: 'grid',
    headStyles: { fillColor: primaryColor },
    styles: { fontSize: 10 },
  })

  const y1 = doc.lastAutoTable.finalY + 10
  doc.setFontSize(12)
  doc.setFont('helvetica', 'bold')
  doc.text('Journey Details', 14, y1)

  autoTable(doc, {
    startY: y1 + 5,
    head: [['Field', 'Details']],
    body: [
      ['Vehicle Number', vehicle?.vehicleNumber || 'N/A'],
      ['Vehicle Type', vehicle?.type || 'N/A'],
      ['Driver Name', vehicle?.driverName || 'N/A'],
      ['Route', route ? `${route.source} → ${route.destination}` : 'N/A'],
      ['Seats Booked', booking.seatNumbers?.join(', ') || 'N/A'],
      ['Amount Paid', formatCurrency(booking.amount)],
      ['Status', booking.status?.toUpperCase()],
    ],
    theme: 'grid',
    headStyles: { fillColor: primaryColor },
    styles: { fontSize: 10 },
  })

  const y2 = doc.lastAutoTable.finalY + 15
  doc.setFillColor(240, 247, 255)
  doc.roundedRect(14, y2, 182, 20, 3, 3, 'F')
  doc.setTextColor(...primaryColor)
  doc.setFontSize(11)
  doc.setFont('helvetica', 'bold')
  doc.text('Thank you for choosing RTVTBS! Have a safe journey.', 105, y2 + 13, { align: 'center' })

  doc.save(`RTVTBS_Ticket_${booking.bookingId || booking._id}.pdf`)
}
