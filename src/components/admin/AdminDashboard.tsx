import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  LogOut, 
  RefreshCw, 
  Search, 
  Filter, 
  CheckCircle2, 
  Clock, 
  XCircle, 
  Download, 
  FileText, 
  DollarSign, 
  Calendar, 
  UserCheck, 
  Ticket,
  AlertTriangle,
  ArrowUpRight,
  X
} from 'lucide-react';
import { Booking, BookingStatus, AdminUser, DashboardStats } from '../../types';
import { fetchBookings, verifyBookingApi, cancelBookingApi, rejectBookingApi } from '../../lib/api';
import { generatePDFReceipt } from '../../lib/pdfReceipt';
import { BookingTrendsChart } from './BookingTrendsChart';

interface AdminDashboardProps {
  adminUser: AdminUser;
  onLogout: () => void;
  onViewReceipt: (booking: Booking) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  adminUser,
  onLogout,
  onViewReceipt,
}) => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string>('');

  // Interactive Modal & Toast States
  const [verifyingBooking, setVerifyingBooking] = useState<Booking | null>(null);
  const [editingMpesaCode, setEditingMpesaCode] = useState<string>('');
  const [cancelingBooking, setCancelingBooking] = useState<Booking | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // Auto-dismiss toast
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  // Load bookings and set up Realtime SSE / Polling
  const loadData = async () => {
    try {
      const data = await fetchBookings();
      setBookings(data);
      setLastUpdated(new Date().toLocaleTimeString());
    } catch (err) {
      console.error('Failed to load admin bookings:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();

    // SSE Realtime Subscription Setup
    let eventSource: EventSource | null = null;
    try {
      eventSource = new EventSource('/api/stream');
      eventSource.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data);
          if (payload.type === 'NEW_BOOKING' || payload.type === 'BOOKING_VERIFIED' || payload.type === 'BOOKING_CANCELLED') {
            loadData();
          }
        } catch (e) {
          // ignore
        }
      };
    } catch (err) {
      console.warn('SSE stream unavailable, relying on polling fallback');
    }

    // Polling fallback every 4 seconds
    const interval = setInterval(() => {
      loadData();
    }, 4000);

    return () => {
      if (eventSource) eventSource.close();
      clearInterval(interval);
    };
  }, []);

  // Compute Dashboard Stats & Filter Counts
  const pendingVerificationCount = bookings.filter((b) => b.status === 'pending_verification').length;
  const payLaterCount = bookings.filter((b) => b.status === 'pending').length;
  const pendingTotalCount = pendingVerificationCount + payLaterCount;
  const paidCount = bookings.filter((b) => b.status === 'paid' || b.status === 'approved').length;
  const rejectedCount = bookings.filter((b) => b.status === 'cancelled' || b.status === 'rejected').length;
  
  const todayStr = new Date().toISOString().split('T')[0];
  const paidTodayKES = bookings
    .filter((b) => (b.status === 'paid' || b.status === 'approved') && b.createdAt.startsWith(todayStr))
    .reduce((sum, b) => sum + b.amountKES, 0);

  const totalPaidKES = bookings
    .filter((b) => b.status === 'paid' || b.status === 'approved')
    .reduce((sum, b) => sum + b.amountKES, 0);

  // Filter logic
  const filteredBookings = bookings.filter((b) => {
    // Status filter
    if (statusFilter === 'pending') {
      if (b.status !== 'pending' && b.status !== 'pending_verification') return false;
    } else if (statusFilter === 'pending_verification') {
      if (b.status !== 'pending_verification') return false;
    } else if (statusFilter === 'pay_later') {
      if (b.status !== 'pending') return false;
    } else if (statusFilter === 'paid' || statusFilter === 'approved') {
      if (b.status !== 'paid' && b.status !== 'approved') return false;
    } else if (statusFilter === 'rejected' || statusFilter === 'cancelled') {
      if (b.status !== 'cancelled' && b.status !== 'rejected') return false;
    } else if (statusFilter !== 'all' && b.status !== statusFilter) {
      return false;
    }

    // Type filter
    if (typeFilter !== 'all' && b.bookingType !== typeFilter) return false;

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = b.guestName.toLowerCase().includes(q);
      const matchPhone = b.phone.toLowerCase().includes(q);
      const matchRef = b.referenceCode.toLowerCase().includes(q);
      const matchCode = b.mpesaCode ? b.mpesaCode.toLowerCase().includes(q) : false;
      const matchItem = b.itemTitle.toLowerCase().includes(q);
      return matchName || matchPhone || matchRef || matchCode || matchItem;
    }
    return true;
  });

  // Modal Action Handlers
  const openVerifyModal = (booking: Booking) => {
    setVerifyingBooking(booking);
    setEditingMpesaCode(booking.mpesaCode || '');
  };

  const handleQuickVerify = async (booking: Booking) => {
    setProcessingId(booking.id);
    try {
      const updated = await verifyBookingApi(
        booking.id,
        `Admin (${adminUser.email})`,
        booking.mpesaCode
      );
      setToast({
        message: `Status set to APPROVED / PAID for ${updated.guestName} (${updated.referenceCode})!`,
        type: 'success',
      });
      await loadData();
    } catch (err: any) {
      setToast({
        message: err.message || 'Failed to verify payment in database.',
        type: 'error',
      });
    } finally {
      setProcessingId(null);
    }
  };

  const handleRejectOrder = async (booking: Booking) => {
    setProcessingId(booking.id);
    try {
      const updated = await rejectBookingApi(booking.id, 'Rejected by Admin');
      setToast({
        message: `Order ${updated.referenceCode} for ${updated.guestName} has been REJECTED.`,
        type: 'success',
      });
      await loadData();
    } catch (err: any) {
      setToast({
        message: err.message || 'Failed to reject order in database.',
        type: 'error',
      });
    } finally {
      setProcessingId(null);
    }
  };

  const confirmVerifyPayment = async () => {
    if (!verifyingBooking) return;
    setProcessingId(verifyingBooking.id);
    try {
      const updated = await verifyBookingApi(
        verifyingBooking.id,
        `Admin (${adminUser.email})`,
        editingMpesaCode
      );
      setToast({
        message: `Payment for ${updated.guestName} (${updated.referenceCode}) successfully verified!`,
        type: 'success',
      });
      setVerifyingBooking(null);
      await loadData();
    } catch (err: any) {
      setToast({
        message: err.message || 'Failed to verify payment.',
        type: 'error',
      });
    } finally {
      setProcessingId(null);
    }
  };

  const openCancelModal = (booking: Booking) => {
    setCancelingBooking(booking);
  };

  const confirmCancelBooking = async () => {
    if (!cancelingBooking) return;
    setProcessingId(cancelingBooking.id);
    try {
      const updated = await cancelBookingApi(cancelingBooking.id);
      setToast({
        message: `Reservation ${updated.referenceCode} for ${updated.guestName} cancelled.`,
        type: 'success',
      });
      setCancelingBooking(null);
      await loadData();
    } catch (err: any) {
      setToast({
        message: err.message || 'Failed to cancel booking.',
        type: 'error',
      });
    } finally {
      setProcessingId(null);
    }
  };

  // Export CSV Handler
  const handleExportCSV = () => {
    if (bookings.length === 0) return;

    const headers = [
      'Reference Code',
      'Guest Name',
      'Phone',
      'Email',
      'Booking Type',
      'Item Description',
      'Date',
      'Time',
      'Amount (KES)',
      'Payment Method',
      'M-Pesa Code',
      'Status',
      'Created At',
      'Verified By',
      'Verified At',
    ];

    const rows = bookings.map((b) => [
      b.referenceCode,
      `"${b.guestName}"`,
      `"${b.phone}"`,
      `"${b.email || ''}"`,
      b.bookingType,
      `"${b.itemTitle}"`,
      b.date,
      b.time || '',
      b.amountKES,
      b.paymentMethod,
      b.mpesaCode || '',
      b.status,
      b.createdAt,
      `"${b.verifiedBy || ''}"`,
      b.verifiedAt || '',
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Supreme_Bookings_Report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div id="admin-dashboard" className="min-h-screen bg-[#0D1B14] text-[#F3EFE4] font-mono-ledger py-10 px-4 sm:px-6 lg:px-8 border-b border-[#B8923D]/30">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Admin Top Banner */}
        <div className="bg-[#142A1F] rounded-lg p-6 border-2 border-[#6B1E2B] shadow-2xl flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-lg bg-[#6B1E2B] flex items-center justify-center text-[#D4AF5E] font-bold text-xl border border-[#B8923D]">
              <ShieldCheck className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-serif-display font-extrabold text-2xl text-[#F3EFE4] tracking-tight">
                  Admin Control Panel
                </h1>
                <span className="bg-[#6B1E2B] text-[#F3EFE4] text-[10px] px-2 py-0.5 rounded font-bold uppercase border border-[#B8923D]/40">
                  CONFIDENTIAL
                </span>
              </div>
              <p className="text-xs text-[#F3EFE4]/70 mt-0.5">
                Logged in as: <strong className="text-[#D4AF5E]">{adminUser.name}</strong> ({adminUser.email})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={loadData}
              className="bg-[#0D1B14] hover:bg-[#0D1B14]/80 text-[#D4AF5E] px-3.5 py-2 rounded border border-[#B8923D]/40 transition-colors text-xs flex items-center gap-1.5"
              title="Refresh Data"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Synced {lastUpdated}</span>
            </button>

            <button
              onClick={handleExportCSV}
              className="bg-[#142A1F] hover:bg-[#0D1B14] text-[#F3EFE4] px-3.5 py-2 rounded border border-[#B8923D] transition-colors text-xs flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5 text-[#D4AF5E]" />
              <span>Export CSV</span>
            </button>

            <button
              onClick={onLogout}
              className="bg-[#6B1E2B] hover:bg-[#6B1E2B]/80 text-[#F3EFE4] px-4 py-2 rounded border border-[#B8923D] transition-colors text-xs font-bold flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Summary Stat Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          
          {/* Card 1: Pending Verification */}
          <button
            type="button"
            onClick={() => setStatusFilter('pending_verification')}
            className={`ticket-stub bg-[#142A1F] p-5 rounded-lg border shadow-xl relative overflow-hidden text-left transition-all cursor-pointer hover:border-[#D4AF5E] hover:scale-[1.02] ${
              statusFilter === 'pending_verification' ? 'border-[#D4AF5E] ring-1 ring-[#D4AF5E]' : 'border-[#B8923D]/40'
            }`}
          >
            <div className="flex items-center justify-between pb-2 border-b border-[#B8923D]/20">
              <span className="text-xs text-[#B8923D] uppercase font-bold">Pending M-Pesa Checks</span>
              <AlertTriangle className={`w-4 h-4 ${pendingVerificationCount > 0 ? 'text-[#D4AF5E] animate-pulse' : 'text-[#F3EFE4]/40'}`} />
            </div>
            <div className="pt-3 flex items-baseline justify-between">
              <span className="text-3xl font-extrabold text-[#D4AF5E]">
                {pendingVerificationCount}
              </span>
              <span className="text-[10px] text-[#F3EFE4]/60">Needs Admin Verify</span>
            </div>
          </button>

          {/* Card 2: Today's Paid Earnings */}
          <button
            type="button"
            onClick={() => setStatusFilter('paid')}
            className={`ticket-stub bg-[#142A1F] p-5 rounded-lg border shadow-xl relative overflow-hidden text-left transition-all cursor-pointer hover:border-[#5B6B4F] hover:scale-[1.02] ${
              statusFilter === 'paid' ? 'border-[#5B6B4F] ring-1 ring-[#5B6B4F]' : 'border-[#B8923D]/40'
            }`}
          >
            <div className="flex items-center justify-between pb-2 border-b border-[#B8923D]/20">
              <span className="text-xs text-[#B8923D] uppercase font-bold">Today's Paid Revenue</span>
              <DollarSign className="w-4 h-4 text-[#5B6B4F]" />
            </div>
            <div className="pt-3 flex items-baseline justify-between">
              <span className="text-2xl font-extrabold text-[#5B6B4F]">
                KES {paidTodayKES.toLocaleString()}
              </span>
              <span className="text-[10px] text-[#F3EFE4]/60">Verified Today</span>
            </div>
          </button>

          {/* Card 3: Pay Later Reservations */}
          <button
            type="button"
            onClick={() => setStatusFilter('pay_later')}
            className={`ticket-stub bg-[#142A1F] p-5 rounded-lg border shadow-xl relative overflow-hidden text-left transition-all cursor-pointer hover:border-[#D4AF5E] hover:scale-[1.02] ${
              statusFilter === 'pay_later' ? 'border-[#D4AF5E] ring-1 ring-[#D4AF5E]' : 'border-[#B8923D]/40'
            }`}
          >
            <div className="flex items-center justify-between pb-2 border-b border-[#B8923D]/20">
              <span className="text-xs text-[#B8923D] uppercase font-bold">Active Pay-Later</span>
              <Clock className="w-4 h-4 text-[#D4AF5E]" />
            </div>
            <div className="pt-3 flex items-baseline justify-between">
              <span className="text-3xl font-extrabold text-[#F3EFE4]">
                {payLaterCount}
              </span>
              <span className="text-[10px] text-[#F3EFE4]/60">Held 24 Hours</span>
            </div>
          </button>

          {/* Card 4: Total Bookings */}
          <button
            type="button"
            onClick={() => setStatusFilter('all')}
            className={`ticket-stub bg-[#142A1F] p-5 rounded-lg border shadow-xl relative overflow-hidden text-left transition-all cursor-pointer hover:border-[#B8923D] hover:scale-[1.02] ${
              statusFilter === 'all' ? 'border-[#B8923D] ring-1 ring-[#B8923D]' : 'border-[#B8923D]/40'
            }`}
          >
            <div className="flex items-center justify-between pb-2 border-b border-[#B8923D]/20">
              <span className="text-xs text-[#B8923D] uppercase font-bold">Total Ledger Records</span>
              <Ticket className="w-4 h-4 text-[#B8923D]" />
            </div>
            <div className="pt-3 flex items-baseline justify-between">
              <span className="text-3xl font-extrabold text-[#F3EFE4]">
                {bookings.length}
              </span>
              <span className="text-[10px] text-[#D4AF5E] font-bold">KES {totalPaidKES.toLocaleString()} Total</span>
            </div>
          </button>

        </div>

        {/* 7-Day Booking Trends & Traffic Chart */}
        <BookingTrendsChart bookings={bookings} />

        {/* Filter Controls & Search Bar */}
        <div className="bg-[#142A1F] p-4 rounded-lg border border-[#B8923D]/30 shadow-xl space-y-4">
          <div className="flex flex-col md:flex-row gap-4 justify-between items-center">
            
            {/* Search Input */}
            <div className="relative w-full md:w-96">
              <Search className="w-4 h-4 absolute left-3 top-3 text-[#B8923D]" />
              <input
                id="admin-search-input"
                type="text"
                placeholder="Search guest name or M-Pesa transaction code..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#0D1B14] border border-[#B8923D]/50 rounded-lg pl-9 pr-8 py-2 text-xs text-[#F3EFE4] placeholder-gray-400 focus:outline-none focus:border-[#D4AF5E] focus:ring-1 focus:ring-[#D4AF5E] shadow-inner transition-all"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-2.5 text-[#F3EFE4]/60 hover:text-[#D4AF5E] transition-colors cursor-pointer"
                  title="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Filter Buttons: All, Pending, Paid */}
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono-ledger">
              <span className="text-gray-400 font-sans font-medium text-[11px] hidden sm:inline mr-1">Filter Status:</span>
              
              {/* All Button */}
              <button
                type="button"
                onClick={() => setStatusFilter('all')}
                className={`px-3.5 py-1.5 rounded-lg border font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-sm ${
                  statusFilter === 'all'
                    ? 'bg-[#B8923D] text-[#0D1B14] border-[#D4AF5E] ring-1 ring-[#D4AF5E]'
                    : 'bg-[#0D1B14] text-[#F3EFE4]/80 border-[#B8923D]/30 hover:border-[#D4AF5E]/60 hover:text-[#F3EFE4]'
                }`}
              >
                <span>All Bookings</span>
                <span className={`px-2 py-0.2 text-[10px] rounded-full font-bold ${
                  statusFilter === 'all' ? 'bg-[#0D1B14]/20 text-[#0D1B14]' : 'bg-[#142A1F] text-[#B8923D]'
                }`}>
                  {bookings.length}
                </span>
              </button>

              {/* Pending Button */}
              <button
                type="button"
                onClick={() => setStatusFilter('pending')}
                className={`px-3.5 py-1.5 rounded-lg border font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-sm ${
                  statusFilter === 'pending'
                    ? 'bg-[#D4AF5E] text-[#0D1B14] border-[#F3EFE4] ring-1 ring-[#F3EFE4]'
                    : 'bg-[#0D1B14] text-[#D4AF5E] border-[#B8923D]/30 hover:border-[#D4AF5E]/60'
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                <span>Pending</span>
                <span className={`px-2 py-0.2 text-[10px] rounded-full font-bold ${
                  statusFilter === 'pending' ? 'bg-[#0D1B14]/20 text-[#0D1B14]' : 'bg-[#142A1F] text-[#D4AF5E]'
                }`}>
                  {pendingTotalCount}
                </span>
              </button>

              {/* Paid Button */}
              <button
                type="button"
                onClick={() => setStatusFilter('paid')}
                className={`px-3.5 py-1.5 rounded-lg border font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-sm ${
                  statusFilter === 'paid'
                    ? 'bg-[#5B6B4F] text-[#F3EFE4] border-[#D4AF5E] ring-1 ring-[#D4AF5E]'
                    : 'bg-[#0D1B14] text-[#5B6B4F] border-[#B8923D]/30 hover:border-[#5B6B4F]/60'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Paid</span>
                <span className={`px-2 py-0.2 text-[10px] rounded-full font-bold ${
                  statusFilter === 'paid' ? 'bg-[#0D1B14]/30 text-[#F3EFE4]' : 'bg-[#142A1F] text-[#5B6B4F]'
                }`}>
                  {paidCount}
                </span>
              </button>

              {/* Sub-filter Pills for finer breakdown */}
              <div className="hidden xl:flex items-center gap-1 pl-2 border-l border-[#B8923D]/20">
                <button
                  type="button"
                  onClick={() => setStatusFilter('pending_verification')}
                  className={`px-2.5 py-1 rounded text-[11px] font-medium transition-all cursor-pointer ${
                    statusFilter === 'pending_verification'
                      ? 'bg-[#D4AF5E]/20 text-[#D4AF5E] border border-[#D4AF5E]'
                      : 'text-[#F3EFE4]/60 hover:text-[#D4AF5E]'
                  }`}
                  title="Only show M-Pesa check required"
                >
                  Verification ({pendingVerificationCount})
                </button>

                <button
                  type="button"
                  onClick={() => setStatusFilter('pay_later')}
                  className={`px-2.5 py-1 rounded text-[11px] font-medium transition-all cursor-pointer ${
                    statusFilter === 'pay_later'
                      ? 'bg-[#B8923D]/20 text-[#B8923D] border border-[#B8923D]'
                      : 'text-[#F3EFE4]/60 hover:text-[#B8923D]'
                  }`}
                  title="Only show pay-later reservations"
                >
                  Pay Later ({payLaterCount})
                </button>
              </div>
            </div>

          </div>
        </div>

        {/* Live Ledger Bookings & Payments Table */}
        <div className="bg-[#142A1F] rounded-lg border border-[#B8923D]/40 shadow-2xl overflow-hidden">
          
          <div className="px-6 py-4 bg-[#0D1B14] border-b border-[#B8923D]/30 flex justify-between items-center">
            <h2 className="font-serif-display font-bold text-lg text-[#F3EFE4]">
              Live Ledger & M-Pesa Verifications
            </h2>
            <span className="text-xs text-[#D4AF5E]">
              Showing {filteredBookings.length} of {bookings.length} Records
            </span>
          </div>

          {loading ? (
            <div className="p-12 text-center text-xs text-[#F3EFE4]/60">
              Loading Supreme database ledger...
            </div>
          ) : filteredBookings.length === 0 ? (
            <div className="p-12 text-center text-xs text-[#F3EFE4]/70 space-y-3">
              <p className="font-semibold text-[#F3EFE4]">
                {searchQuery
                  ? `No booking records match "${searchQuery}".`
                  : 'No matching booking records found.'}
              </p>
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="px-3 py-1 bg-[#0D1B14] hover:bg-[#142A1F] border border-[#B8923D]/50 text-[#D4AF5E] text-xs font-bold rounded transition-colors cursor-pointer"
                >
                  Clear Search Filter
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#0D1B14]/80 border-b border-[#B8923D]/30 text-[#B8923D] uppercase text-[10px] tracking-wider">
                    <th className="p-3.5">Ref Code</th>
                    <th className="p-3.5">Guest & Phone</th>
                    <th className="p-3.5">Item / Reservation</th>
                    <th className="p-3.5">Date & Time</th>
                    <th className="p-3.5">Amount KES</th>
                    <th className="p-3.5">Method</th>
                    <th className="p-3.5">M-Pesa Code</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#B8923D]/10">
                  {filteredBookings.map((b) => {
                    const isProcessing = processingId === b.id;

                    return (
                      <tr key={b.id} className="hover:bg-[#0D1B14]/40 transition-colors">
                        
                        {/* Ref Code */}
                        <td className="p-3.5 font-bold text-[#D4AF5E] whitespace-nowrap">
                          {b.referenceCode}
                        </td>

                        {/* Guest Name & Phone */}
                        <td className="p-3.5 whitespace-nowrap">
                          <div className="font-bold text-[#F3EFE4]">{b.guestName}</div>
                          <div className="text-[10px] text-[#F3EFE4]/60">{b.phone}</div>
                        </td>

                        {/* Item Description */}
                        <td className="p-3.5">
                          <div className="font-bold text-[#F3EFE4] max-w-[200px] truncate">{b.itemTitle}</div>
                          <div className="text-[10px] text-[#B8923D] capitalize">{b.bookingType} &bull; {b.guestsCount} Guest(s)</div>
                        </td>

                        {/* Date & Time */}
                        <td className="p-3.5 whitespace-nowrap">
                          <div>{b.date}</div>
                          <div className="text-[10px] text-[#F3EFE4]/60">{b.time || '12:00'}</div>
                        </td>

                        {/* Amount KES */}
                        <td className="p-3.5 font-bold text-[#D4AF5E] whitespace-nowrap">
                          KES {b.amountKES.toLocaleString()}
                        </td>

                        {/* Payment Method */}
                        <td className="p-3.5 whitespace-nowrap uppercase text-[10px] text-[#F3EFE4]/80">
                          {b.paymentMethod.replace('_', ' ')}
                        </td>

                        {/* M-Pesa Code */}
                        <td className="p-3.5 font-bold text-[#F3EFE4] underline whitespace-nowrap">
                          {b.mpesaCode || 'N/A'}
                        </td>

                        {/* Status Tag */}
                        <td className="p-3.5 whitespace-nowrap">
                          {b.status === 'pending_verification' && (
                            <span className="bg-[#D4AF5E]/20 text-[#D4AF5E] px-2.5 py-1 rounded font-bold text-[10px] border border-[#D4AF5E]/40 inline-flex items-center gap-1 animate-pulse">
                              <AlertTriangle className="w-3 h-3" />
                              Pending Verification
                            </span>
                          )}

                          {(b.status === 'paid' || b.status === 'approved') && (
                            <span className="bg-[#5B6B4F]/30 text-green-300 px-2.5 py-1 rounded font-bold text-[10px] border border-[#5B6B4F] inline-flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3 text-[#D4AF5E]" />
                              Order Approved & Paid
                            </span>
                          )}

                          {b.status === 'pending' && (
                            <span className="bg-[#B8923D]/20 text-[#B8923D] px-2.5 py-1 rounded font-bold text-[10px] border border-[#B8923D]/40 inline-flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              Pay Later (Held)
                            </span>
                          )}

                          {(b.status === 'cancelled' || b.status === 'rejected') && (
                            <span className="bg-[#6B1E2B]/80 text-red-200 px-2.5 py-1 rounded font-bold text-[10px] border border-red-500 inline-flex items-center gap-1">
                              <XCircle className="w-3 h-3 text-red-300" />
                              Order Rejected
                            </span>
                          )}
                        </td>

                        {/* Actions */}
                        <td className="p-3.5 text-right whitespace-nowrap space-x-2">
                          
                          {/* Approve / Reject Buttons for Pending items */}
                          {(b.status === 'pending_verification' || b.status === 'pending') && (
                            <div className="inline-flex items-center gap-1.5">
                              {/* Approve Button */}
                              <button
                                onClick={() => handleQuickVerify(b)}
                                disabled={isProcessing}
                                className="bg-[#5B6B4F] hover:bg-[#5B6B4F]/80 text-[#F3EFE4] px-2.5 py-1 rounded font-bold text-[10px] border border-[#D4AF5E] transition-colors inline-flex items-center gap-1 shadow cursor-pointer"
                                title="Approve order & flip status to PAID in database"
                              >
                                {isProcessing ? (
                                  <span className="inline-block animate-spin font-bold text-[#D4AF5E]">↻</span>
                                ) : (
                                  <CheckCircle2 className="w-3 h-3 text-[#D4AF5E]" />
                                )}
                                <span>{isProcessing ? 'Updating...' : 'Approve'}</span>
                              </button>

                              {/* Reject Button */}
                              <button
                                onClick={() => handleRejectOrder(b)}
                                disabled={isProcessing}
                                className="bg-[#6B1E2B] hover:bg-[#6B1E2B]/80 text-[#F3EFE4] px-2.5 py-1 rounded font-bold text-[10px] border border-red-400 transition-colors inline-flex items-center gap-1 shadow cursor-pointer"
                                title="Reject order & notify customer"
                              >
                                <XCircle className="w-3 h-3 text-red-200" />
                                <span>Reject</span>
                              </button>

                              <button
                                onClick={() => openVerifyModal(b)}
                                disabled={isProcessing}
                                className="bg-[#0D1B14] hover:bg-[#142A1F] text-[#D4AF5E] px-2 py-1 rounded text-[10px] font-mono-ledger border border-[#B8923D]/40 transition-colors cursor-pointer"
                                title="Edit M-Pesa Code & Confirm Verification Modal"
                              >
                                Edit Code
                              </button>
                            </div>
                          )}

                          {/* PDF Receipt Button (Enabled ONLY when status is paid or approved) */}
                          {(b.status === 'paid' || b.status === 'approved') && (
                            <button
                              onClick={() => generatePDFReceipt(b)}
                              className="bg-[#B8923D] hover:bg-[#D4AF5E] text-[#0D1B14] px-2.5 py-1 rounded font-bold text-[10px] border border-[#D4AF5E] transition-colors inline-flex items-center gap-1 shadow cursor-pointer"
                              title="Download PDF Receipt"
                            >
                              <Download className="w-3 h-3" />
                              <span>Receipt</span>
                            </button>
                          )}

                          {/* View Stub Button */}
                          <button
                            onClick={() => onViewReceipt(b)}
                            className="bg-[#0D1B14] hover:bg-[#142A1F] text-[#F3EFE4] px-2 py-1 rounded text-[10px] border border-[#B8923D]/30 transition-colors inline-flex items-center gap-1 cursor-pointer"
                            title="View Receipt Stub"
                          >
                            <FileText className="w-3 h-3 text-[#D4AF5E]" />
                            <span>View</span>
                          </button>

                          {/* Cancel Button */}
                          {b.status !== 'cancelled' && (
                            <button
                              onClick={() => openCancelModal(b)}
                              disabled={processingId === b.id}
                              className="bg-[#6B1E2B]/50 hover:bg-[#6B1E2B] text-[#F3EFE4] px-2 py-1 rounded text-[10px] border border-[#B8923D]/20 transition-colors inline-flex items-center gap-1 cursor-pointer"
                              title="Cancel Reservation"
                            >
                              <XCircle className="w-3 h-3" />
                              <span>Cancel</span>
                            </button>
                          )}

                        </td>

                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Toast Notification Banner */}
        {toast && (
          <div className="fixed bottom-6 right-6 z-50 animate-bounce">
            <div className={`px-4 py-3 rounded-lg shadow-2xl border text-xs font-bold flex items-center gap-2 ${
              toast.type === 'success'
                ? 'bg-[#142A1F] border-[#5B6B4F] text-[#F3EFE4]'
                : 'bg-[#6B1E2B] border-[#B8923D] text-[#F3EFE4]'
            }`}>
              {toast.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-[#D4AF5E]" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-[#D4AF5E]" />
              )}
              <span>{toast.message}</span>
            </div>
          </div>
        )}

        {/* Interactive Payment Verification Modal */}
        {verifyingBooking && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-[#142A1F] border-2 border-[#B8923D] rounded-xl max-w-lg w-full p-6 text-[#F3EFE4] space-y-5 shadow-2xl animate-in fade-in zoom-in-95">
              
              {/* Modal Header */}
              <div className="flex items-center justify-between border-b border-[#B8923D]/30 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-lg bg-[#5B6B4F] flex items-center justify-center text-[#D4AF5E]">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-serif-display font-bold text-lg text-[#F3EFE4]">
                      Verify M-Pesa Transaction
                    </h3>
                    <p className="text-[11px] text-[#B8923D]">
                      Ref Code: <strong className="text-[#F3EFE4]">{verifyingBooking.referenceCode}</strong>
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setVerifyingBooking(null)}
                  className="text-[#F3EFE4]/60 hover:text-[#F3EFE4] p-1 text-lg font-bold"
                >
                  ✕
                </button>
              </div>

              {/* Guest & Reservation Details */}
              <div className="bg-[#0D1B14] p-4 rounded-lg border border-[#B8923D]/20 space-y-2.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#F3EFE4]/60">Guest Name:</span>
                  <span className="font-bold text-[#F3EFE4]">{verifyingBooking.guestName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#F3EFE4]/60">Phone Number:</span>
                  <span className="font-bold text-[#D4AF5E]">{verifyingBooking.phone}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#F3EFE4]/60">Item / Reservation:</span>
                  <span className="font-bold text-[#F3EFE4] text-right max-w-[220px] truncate">
                    {verifyingBooking.itemTitle}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#F3EFE4]/60">Date & Time:</span>
                  <span>{verifyingBooking.date} {verifyingBooking.time && `(${verifyingBooking.time})`}</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-[#B8923D]/20 text-sm font-bold">
                  <span className="text-[#B8923D]">Total Amount:</span>
                  <span className="text-[#5B6B4F]">KES {verifyingBooking.amountKES.toLocaleString()}</span>
                </div>
              </div>

              {/* M-Pesa Code Verification Field */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-[#D4AF5E]">
                  Confirm / Edit M-Pesa Transaction Code:
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={editingMpesaCode}
                    onChange={(e) => setEditingMpesaCode(e.target.value.toUpperCase())}
                    placeholder="e.g. QK7X9ABCDE"
                    className="w-full bg-[#0D1B14] border-2 border-[#B8923D] rounded-lg px-3 py-2.5 text-sm font-mono-ledger text-[#F3EFE4] focus:outline-none focus:border-[#D4AF5E] uppercase tracking-wider"
                  />
                </div>
                <p className="text-[10px] text-[#F3EFE4]/60">
                  Verify that this transaction code matches Supreme's M-Pesa till/paybill statement.
                </p>
              </div>

              {/* Modal Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setVerifyingBooking(null)}
                  className="px-4 py-2 rounded-lg text-xs border border-[#B8923D]/30 text-[#F3EFE4]/80 hover:bg-[#0D1B14] transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={confirmVerifyPayment}
                  disabled={processingId === verifyingBooking.id}
                  className="px-5 py-2 rounded-lg text-xs font-bold bg-[#5B6B4F] hover:bg-[#5B6B4F]/80 text-[#F3EFE4] border border-[#D4AF5E] shadow-lg transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#D4AF5E]" />
                  <span>{processingId === verifyingBooking.id ? 'Verifying...' : 'Approve & Mark as Paid'}</span>
                </button>
              </div>

            </div>
          </div>
        )}

        {/* Cancellation Confirmation Modal */}
        {cancelingBooking && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-[#142A1F] border-2 border-[#6B1E2B] rounded-xl max-w-md w-full p-6 text-[#F3EFE4] space-y-5 shadow-2xl">
              <div className="flex items-center gap-3 border-b border-[#6B1E2B]/50 pb-3">
                <div className="w-9 h-9 rounded-lg bg-[#6B1E2B] flex items-center justify-center text-[#F3EFE4]">
                  <XCircle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-serif-display font-bold text-base text-[#F3EFE4]">
                    Cancel Reservation
                  </h3>
                  <p className="text-[11px] text-[#B8923D]">{cancelingBooking.referenceCode}</p>
                </div>
              </div>

              <p className="text-xs text-[#F3EFE4]/80 leading-relaxed">
                Are you sure you want to cancel the reservation for <strong className="text-[#F3EFE4]">{cancelingBooking.guestName}</strong> ({cancelingBooking.itemTitle})?
              </p>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setCancelingBooking(null)}
                  className="px-4 py-2 rounded-lg text-xs border border-[#B8923D]/30 text-[#F3EFE4]/80 hover:bg-[#0D1B14] cursor-pointer"
                >
                  Keep Reservation
                </button>
                <button
                  type="button"
                  onClick={confirmCancelBooking}
                  disabled={processingId === cancelingBooking.id}
                  className="px-4 py-2 rounded-lg text-xs font-bold bg-[#6B1E2B] hover:bg-[#6B1E2B]/80 text-[#F3EFE4] border border-[#B8923D] shadow cursor-pointer"
                >
                  {processingId === cancelingBooking.id ? 'Cancelling...' : 'Confirm Cancellation'}
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
