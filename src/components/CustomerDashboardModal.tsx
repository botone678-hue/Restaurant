import React, { useState, useEffect, useRef } from 'react';
import { 
  X, Search, CheckCircle2, XCircle, Clock, FileText, 
  RefreshCw, ShoppingBag, Phone, Tag, Calendar, AlertCircle, ArrowRight,
  Bell, BellOff, Volume2, Sparkles
} from 'lucide-react';
import { Booking, BookingStatus } from '../types';
import { fetchBookings } from '../lib/api';

interface CustomerDashboardModalProps {
  onClose: () => void;
  onViewReceipt: (booking: Booking) => void;
  initialSearchQuery?: string;
}

interface NotificationToast {
  id: string;
  title: string;
  message: string;
  type: 'approved' | 'rejected';
  refCode: string;
  timestamp: string;
}

// Web Audio API chime generator for status updates
const playNotificationChime = (type: 'approved' | 'rejected') => {
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();

    if (type === 'approved') {
      // Pleasant double ascending chord chime
      const now = ctx.currentTime;
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();

      osc1.type = 'sine';
      osc2.type = 'sine';

      osc1.frequency.setValueAtTime(523.25, now); // C5
      osc1.frequency.exponentialRampToValueAtTime(659.25, now + 0.15); // E5
      osc1.frequency.exponentialRampToValueAtTime(783.99, now + 0.3); // G5

      osc2.frequency.setValueAtTime(659.25, now + 0.15);
      osc2.frequency.exponentialRampToValueAtTime(1046.5, now + 0.35); // C6

      gain.gain.setValueAtTime(0.3, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.6);

      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(ctx.destination);

      osc1.start(now);
      osc2.start(now + 0.15);
      osc1.stop(now + 0.6);
      osc2.stop(now + 0.6);
    } else {
      // Gentle descending warning chime
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(440, now); // A4
      osc.frequency.exponentialRampToValueAtTime(311.13, now + 0.25); // D#4

      gain.gain.setValueAtTime(0.3, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.5);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.5);
    }
  } catch (e) {
    console.warn('Audio chime unsupported or blocked:', e);
  }
};

export const CustomerDashboardModal: React.FC<CustomerDashboardModalProps> = ({
  onClose,
  onViewReceipt,
  initialSearchQuery = '',
}) => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>(initialSearchQuery);
  const [statusFilter, setStatusFilter] = useState<'all' | 'approved' | 'pending' | 'rejected'>('all');
  const [lastUpdated, setLastUpdated] = useState<string>('');
  
  // Notification States
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission>(
    typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'denied'
  );
  const [toasts, setToasts] = useState<NotificationToast[]>([]);
  const prevStatusesRef = useRef<Record<string, BookingStatus>>({});
  const isInitialLoadRef = useRef<boolean>(true);

  // Request native browser notification permission
  const requestNotificationPermission = async () => {
    if (!('Notification' in window)) {
      alert('Browser notifications are not supported in your browser.');
      return;
    }

    try {
      const permission = await Notification.requestPermission();
      setNotificationPermission(permission);

      if (permission === 'granted') {
        new Notification('🔔 Notifications Enabled!', {
          body: 'Supreme Annex Eldoret: You will now get instant alerts when your order is approved or rejected.',
          icon: '/favicon.ico',
        });
        playNotificationChime('approved');
      }
    } catch (err) {
      console.error('Error requesting notification permission:', err);
    }
  };

  const loadCustomerBookings = async () => {
    try {
      const data = await fetchBookings();
      setBookings(data);
      setLastUpdated(new Date().toLocaleTimeString());

      // Check for status changes (e.g. pending -> approved or pending -> rejected)
      if (isInitialLoadRef.current) {
        // Record initial statuses
        const initialMap: Record<string, BookingStatus> = {};
        data.forEach((b) => {
          initialMap[b.id] = b.status;
        });
        prevStatusesRef.current = initialMap;
        isInitialLoadRef.current = false;
      } else {
        // Compare new status with previous status
        data.forEach((b) => {
          const prevStatus = prevStatusesRef.current[b.id];

          if (prevStatus && prevStatus !== b.status) {
            const isApprovedNow = b.status === 'paid' || b.status === 'approved';
            const isRejectedNow = b.status === 'cancelled' || b.status === 'rejected';
            const wasPendingBefore = prevStatus === 'pending' || prevStatus === 'pending_verification';

            if (wasPendingBefore && (isApprovedNow || isRejectedNow)) {
              const changeType = isApprovedNow ? 'approved' : 'rejected';
              const title = isApprovedNow 
                ? `🎉 Order APPROVED! (#${b.referenceCode})` 
                : `❌ Order REJECTED (#${b.referenceCode})`;
              
              const message = isApprovedNow
                ? `Your order for "${b.itemTitle}" (KES ${b.amountKES.toLocaleString()}) was approved & verified by admin.`
                : `Your order for "${b.itemTitle}" was rejected by admin.`;

              // 1. Play sound chime
              playNotificationChime(changeType);

              // 2. Add in-app toast
              const newToast: NotificationToast = {
                id: `${b.id}-${Date.now()}`,
                title,
                message,
                type: changeType,
                refCode: b.referenceCode,
                timestamp: new Date().toLocaleTimeString(),
              };

              setToasts((prev) => [newToast, ...prev]);

              // 3. Trigger Browser Native Notification if allowed
              if ('Notification' in window && Notification.permission === 'granted') {
                try {
                  new Notification(title, {
                    body: message,
                    icon: '/favicon.ico',
                    tag: b.id,
                  });
                } catch (err) {
                  console.warn('Native notification failed:', err);
                }
              }
            }
          }

          // Update recorded status
          prevStatusesRef.current[b.id] = b.status;
        });
      }

    } catch (err) {
      console.error('Failed to load bookings for customer dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCustomerBookings();

    // Auto-refresh real-time every 5 seconds so status changes (approved/rejected) reflect immediately!
    const timer = setInterval(() => {
      loadCustomerBookings();
    }, 5000);

    return () => clearInterval(timer);
  }, []);

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Filter bookings for customer search
  const filteredBookings = bookings.filter((b) => {
    // Status Filter logic
    if (statusFilter === 'approved') {
      if (b.status !== 'paid' && b.status !== 'approved') return false;
    } else if (statusFilter === 'rejected') {
      if (b.status !== 'cancelled' && b.status !== 'rejected') return false;
    } else if (statusFilter === 'pending') {
      if (b.status !== 'pending' && b.status !== 'pending_verification') return false;
    }

    // Search Query (Phone, Reference Code, Guest Name, or M-Pesa Code)
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      const matchPhone = b.phone.toLowerCase().includes(q);
      const matchRef = b.referenceCode.toLowerCase().includes(q);
      const matchName = b.guestName.toLowerCase().includes(q);
      const matchCode = b.mpesaCode ? b.mpesaCode.toLowerCase().includes(q) : false;
      const matchItem = b.itemTitle.toLowerCase().includes(q);
      return matchPhone || matchRef || matchName || matchCode || matchItem;
    }

    return true;
  });

  // Helper for Status Badge Rendering
  const renderStatusBadge = (status: BookingStatus) => {
    if (status === 'paid' || status === 'approved') {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono-ledger font-bold bg-[#5B6B4F] text-[#F3EFE4] border border-[#D4AF5E] shadow-sm animate-pulse">
          <CheckCircle2 className="w-3.5 h-3.5 text-[#D4AF5E]" />
          <span>ORDER APPROVED</span>
        </span>
      );
    }

    if (status === 'cancelled' || status === 'rejected') {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono-ledger font-bold bg-[#6B1E2B] text-[#F3EFE4] border border-red-400/50 shadow-sm">
          <XCircle className="w-3.5 h-3.5 text-red-300" />
          <span>ORDER REJECTED</span>
        </span>
      );
    }

    if (status === 'pending_verification') {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono-ledger font-bold bg-[#B8923D]/20 text-[#D4AF5E] border border-[#D4AF5E] shadow-sm">
          <Clock className="w-3.5 h-3.5 text-[#D4AF5E] animate-spin" />
          <span>PENDING VERIFICATION</span>
        </span>
      );
    }

    // Default pending pay later
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono-ledger font-bold bg-[#0D1B14] text-[#D4AF5E] border border-[#B8923D]/50 shadow-sm">
        <Clock className="w-3.5 h-3.5 text-[#B8923D]" />
        <span>PAY LATER HELD (24H)</span>
      </span>
    );
  };

  const approvedCount = bookings.filter((b) => b.status === 'paid' || b.status === 'approved').length;
  const rejectedCount = bookings.filter((b) => b.status === 'cancelled' || b.status === 'rejected').length;
  const pendingCount = bookings.filter((b) => b.status === 'pending' || b.status === 'pending_verification').length;

  return (
    <div className="fixed inset-0 z-50 bg-[#0D1B14]/90 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-[#142A1F] border-2 border-[#D4AF5E] rounded-2xl max-w-4xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="bg-[#0D1B14] p-5 border-b border-[#B8923D]/30 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#B8923D] flex items-center justify-center text-[#0D1B14] font-bold shadow-lg">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-serif-display font-bold text-xl text-[#F3EFE4] flex items-center gap-2">
                <span>Customer Order Status Dashboard</span>
              </h2>
              <p className="font-mono-ledger text-xs text-[#B8923D]">
                Check real-time order approvals, M-Pesa verification & status updates
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[#142A1F] border border-[#B8923D]/40 text-[#F3EFE4]/80 hover:text-[#F3EFE4] hover:bg-[#6B1E2B] flex items-center justify-center transition-colors cursor-pointer"
            title="Close Dashboard"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Browser Notification Prompt Banner */}
        <div className="mx-4 mt-4 sm:mx-6 sm:mt-5 p-3.5 bg-[#0D1B14] rounded-xl border border-[#D4AF5E]/50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 font-mono-ledger text-xs shadow-lg">
          <div className="flex items-center gap-2.5 text-[#F3EFE4]">
            <div className="w-8 h-8 rounded-lg bg-[#B8923D]/20 border border-[#D4AF5E] flex items-center justify-center shrink-0 text-[#D4AF5E]">
              <Bell className="w-4 h-4 animate-bounce" />
            </div>
            <div>
              <div className="font-bold text-[#D4AF5E] flex items-center gap-2">
                <span>Browser & Sound Notifications</span>
                {notificationPermission === 'granted' ? (
                  <span className="text-[10px] bg-[#5B6B4F] text-[#F3EFE4] px-2 py-0.5 rounded-full border border-[#D4AF5E] font-bold">
                    ACTIVE
                  </span>
                ) : (
                  <span className="text-[10px] bg-[#B8923D]/30 text-[#D4AF5E] px-2 py-0.5 rounded-full border border-[#B8923D] font-bold">
                    RECOMMENDED
                  </span>
                )}
              </div>
              <p className="text-[11px] text-[#F3EFE4]/70">
                Receive instant browser alerts and chime sounds whenever Admin approves or rejects your order.
              </p>
            </div>
          </div>

          {notificationPermission !== 'granted' ? (
            <button
              type="button"
              onClick={requestNotificationPermission}
              className="w-full sm:w-auto bg-gradient-to-r from-[#B8923D] to-[#D4AF5E] hover:brightness-110 text-[#0D1B14] font-bold px-3.5 py-2 rounded-lg flex items-center justify-center gap-2 shadow transition-all cursor-pointer whitespace-nowrap active:scale-95 animate-pulse"
            >
              <Bell className="w-4 h-4" />
              <span>Enable Browser Alerts</span>
            </button>
          ) : (
            <div className="flex items-center gap-2 text-xs text-green-300 bg-[#142A1F] px-3 py-1.5 rounded-lg border border-[#5B6B4F] shrink-0">
              <Sparkles className="w-3.5 h-3.5 text-[#D4AF5E]" />
              <span>Live Alerts Enabled</span>
            </div>
          )}
        </div>

        {/* Live Toast Notifications */}
        {toasts.length > 0 && (
          <div className="mx-4 sm:mx-6 mt-3 space-y-2">
            {toasts.map((toast) => (
              <div
                key={toast.id}
                className={`p-4 rounded-xl border shadow-2xl flex items-start justify-between gap-3 transition-all ${
                  toast.type === 'approved'
                    ? 'bg-[#142A1F] border-[#5B6B4F] text-[#F3EFE4] ring-2 ring-[#5B6B4F]'
                    : 'bg-[#6B1E2B]/90 border-red-400 text-white ring-2 ring-red-500'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-[#0D1B14] border border-[#D4AF5E] shrink-0">
                    {toast.type === 'approved' ? (
                      <CheckCircle2 className="w-5 h-5 text-[#D4AF5E] animate-bounce" />
                    ) : (
                      <XCircle className="w-5 h-5 text-red-300 animate-pulse" />
                    )}
                  </div>
                  <div>
                    <div className="font-bold text-sm font-serif-display flex items-center gap-2">
                      <span>{toast.title}</span>
                      <span className="text-[10px] font-mono-ledger opacity-75">({toast.timestamp})</span>
                    </div>
                    <p className="text-xs font-mono-ledger mt-0.5 opacity-90">{toast.message}</p>
                  </div>
                </div>

                <button
                  onClick={() => dismissToast(toast.id)}
                  className="text-white/70 hover:text-white p-1 hover:bg-black/20 rounded-full transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Search & Filter Bar */}
        <div className="p-4 sm:p-5 bg-[#142A1F] border-b border-[#B8923D]/20 space-y-4">
          <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
            {/* Search Box */}
            <div className="relative w-full sm:max-w-md">
              <Search className="w-4 h-4 text-[#B8923D] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search by Phone (e.g. 0712345678) or Ref Code..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#0D1B14] border border-[#B8923D]/40 rounded-xl pl-10 pr-4 py-2.5 text-xs font-mono-ledger text-[#F3EFE4] placeholder-gray-500 focus:outline-none focus:border-[#D4AF5E]"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[#B8923D] hover:text-[#F3EFE4]"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Sync Status / Refresh Indicator */}
            <div className="flex items-center gap-2 text-[11px] font-mono-ledger text-[#B8923D]">
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#D4AF5E]" />
              <span>Live Synced {lastUpdated && `at ${lastUpdated}`}</span>
            </div>
          </div>

          {/* Status Filter Buttons */}
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono-ledger pt-1">
            <span className="text-gray-400 text-[11px]">Filter Orders:</span>

            <button
              onClick={() => setStatusFilter('all')}
              className={`px-3 py-1.5 rounded-lg border font-bold transition-all cursor-pointer ${
                statusFilter === 'all'
                  ? 'bg-[#B8923D] text-[#0D1B14] border-[#D4AF5E]'
                  : 'bg-[#0D1B14] text-[#F3EFE4]/80 border-[#B8923D]/30 hover:border-[#D4AF5E]'
              }`}
            >
              All ({bookings.length})
            </button>

            <button
              onClick={() => setStatusFilter('approved')}
              className={`px-3 py-1.5 rounded-lg border font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                statusFilter === 'approved'
                  ? 'bg-[#5B6B4F] text-[#F3EFE4] border-[#D4AF5E]'
                  : 'bg-[#0D1B14] text-[#5B6B4F] border-[#B8923D]/30 hover:border-[#5B6B4F]'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Approved ({approvedCount})</span>
            </button>

            <button
              onClick={() => setStatusFilter('pending')}
              className={`px-3 py-1.5 rounded-lg border font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                statusFilter === 'pending'
                  ? 'bg-[#D4AF5E] text-[#0D1B14] border-[#F3EFE4]'
                  : 'bg-[#0D1B14] text-[#D4AF5E] border-[#B8923D]/30 hover:border-[#D4AF5E]'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Pending ({pendingCount})</span>
            </button>

            <button
              onClick={() => setStatusFilter('rejected')}
              className={`px-3 py-1.5 rounded-lg border font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                statusFilter === 'rejected'
                  ? 'bg-[#6B1E2B] text-[#F3EFE4] border-red-400'
                  : 'bg-[#0D1B14] text-red-400 border-[#B8923D]/30 hover:border-red-400'
              }`}
            >
              <XCircle className="w-3.5 h-3.5" />
              <span>Rejected ({rejectedCount})</span>
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-4">
          {loading ? (
            <div className="text-center py-12 space-y-3 font-mono-ledger text-xs text-[#D4AF5E]">
              <RefreshCw className="w-8 h-8 animate-spin mx-auto text-[#B8923D]" />
              <p>Fetching your order history & live database statuses...</p>
            </div>
          ) : filteredBookings.length > 0 ? (
            <div className="grid grid-cols-1 gap-4">
              {filteredBookings.map((b) => (
                <div
                  key={b.id}
                  className={`p-5 rounded-xl border transition-all shadow-xl bg-[#0D1B14] space-y-4 ${
                    b.status === 'paid' || b.status === 'approved'
                      ? 'border-[#5B6B4F] shadow-[#5B6B4F]/10 ring-1 ring-[#5B6B4F]/40'
                      : b.status === 'cancelled' || b.status === 'rejected'
                      ? 'border-red-900/80 shadow-red-950/20'
                      : 'border-[#B8923D]/40'
                  }`}
                >
                  {/* Top Bar: Reference & Status Badge */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#B8923D]/20 pb-3">
                    <div className="flex items-center gap-2">
                      <span className="font-mono-ledger font-bold text-sm text-[#D4AF5E] bg-[#142A1F] px-2.5 py-1 rounded border border-[#B8923D]/30">
                        {b.referenceCode}
                      </span>
                      <span className="text-xs font-mono-ledger text-[#F3EFE4]/60 uppercase">
                        {b.bookingType} Order
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      {renderStatusBadge(b.status)}
                    </div>
                  </div>

                  {/* Order Main Details */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono-ledger text-xs">
                    
                    {/* Item & Customer */}
                    <div className="md:col-span-2 space-y-1.5">
                      <div className="text-[#F3EFE4] font-bold text-base font-serif-display">
                        {b.itemTitle}
                      </div>
                      <div className="text-[#F3EFE4]/80 flex flex-wrap gap-x-4 gap-y-1 text-xs">
                        <span>Guest: <strong className="text-[#F3EFE4]">{b.guestName}</strong></span>
                        <span>Phone: <strong className="text-[#D4AF5E]">{b.phone}</strong></span>
                        <span>Guests: {b.guestsCount} Person(s)</span>
                      </div>
                      <div className="text-[11px] text-[#B8923D] flex items-center gap-3">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {b.date} {b.time && `@ ${b.time}`}
                        </span>
                        <span>
                          Placed: {new Date(b.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>

                    {/* Amount & M-Pesa Info */}
                    <div className="bg-[#142A1F] p-3 rounded-lg border border-[#B8923D]/20 flex flex-col justify-between">
                      <div>
                        <div className="text-[10px] text-[#B8923D] uppercase font-bold">Total Amount</div>
                        <div className="text-lg font-bold text-[#D4AF5E]">
                          KES {b.amountKES.toLocaleString()}
                        </div>
                      </div>

                      <div className="pt-2 border-t border-[#B8923D]/20 mt-2 text-[11px] space-y-0.5">
                        <div className="text-[#F3EFE4]/70">
                          Method: <span className="text-[#F3EFE4] font-bold">{b.paymentMethod === 'pay_later' ? 'Pay Later' : 'M-Pesa'}</span>
                        </div>
                        {b.mpesaCode && (
                          <div className="text-[#D4AF5E] font-bold">
                            M-Pesa Code: {b.mpesaCode}
                          </div>
                        )}
                      </div>
                    </div>

                  </div>

                  {/* Order Status Explanation & Action */}
                  <div className="pt-3 border-t border-[#B8923D]/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs font-mono-ledger">
                    
                    {/* Status Message Explanation */}
                    <div className="flex items-center gap-2">
                      {b.status === 'paid' || b.status === 'approved' ? (
                        <div className="flex items-center gap-2 text-green-300 bg-[#142A1F] px-3 py-1.5 rounded border border-[#5B6B4F]">
                          <CheckCircle2 className="w-4 h-4 shrink-0 text-[#D4AF5E]" />
                          <span>Order APPROVED & Verified by Admin. Your reservation is locked in!</span>
                        </div>
                      ) : b.status === 'cancelled' || b.status === 'rejected' ? (
                        <div className="flex items-center gap-2 text-red-300 bg-[#6B1E2B]/40 px-3 py-1.5 rounded border border-red-900">
                          <XCircle className="w-4 h-4 shrink-0 text-red-400" />
                          <span>Order REJECTED or Cancelled by Admin. {b.notes ? `(${b.notes})` : ''}</span>
                        </div>
                      ) : b.status === 'pending_verification' ? (
                        <div className="flex items-center gap-2 text-[#D4AF5E] bg-[#0D1B14] px-3 py-1.5 rounded border border-[#B8923D]/30">
                          <Clock className="w-4 h-4 shrink-0 text-[#B8923D]" />
                          <span>Payment Received. Admin currently reviewing M-Pesa transaction code.</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 text-[#F3EFE4]/70 bg-[#0D1B14] px-3 py-1.5 rounded border border-[#B8923D]/20">
                          <AlertCircle className="w-4 h-4 shrink-0 text-[#B8923D]" />
                          <span>Reserved for 24 Hours. Pay on arrival at Supreme Annex Eldoret.</span>
                        </div>
                      )}
                    </div>

                    {/* Printable Receipt Button for Approved Orders */}
                    {(b.status === 'paid' || b.status === 'approved') && (
                      <button
                        onClick={() => onViewReceipt(b)}
                        className="bg-gradient-to-r from-[#B8923D] to-[#D4AF5E] hover:from-[#D4AF5E] hover:to-[#B8923D] text-[#0D1B14] font-bold px-3.5 py-1.5 rounded flex items-center gap-1.5 shadow transition-all cursor-pointer whitespace-nowrap"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>View Receipt</span>
                      </button>
                    )}

                  </div>

                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 border border-dashed border-[#B8923D]/30 rounded-xl space-y-3 bg-[#0D1B14] p-6">
              <ShoppingBag className="w-10 h-10 text-[#B8923D]/50 mx-auto" />
              <h3 className="font-serif-display font-bold text-lg text-[#F3EFE4]">
                No Orders Found Matching Your Query
              </h3>
              <p className="font-mono-ledger text-xs text-[#F3EFE4]/60 max-w-md mx-auto">
                Try searching using your M-Pesa Phone Number (e.g. 0712345678) or Reference Code.
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-[#0D1B14] p-4 border-t border-[#B8923D]/30 flex items-center justify-between font-mono-ledger text-xs text-[#B8923D]">
          <span>Supreme Annex Eldoret &bull; Order Status Center</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-[#142A1F] hover:bg-[#6B1E2B] text-[#F3EFE4] font-bold rounded border border-[#B8923D]/30 transition-colors cursor-pointer"
          >
            Close Dashboard
          </button>
        </div>

      </div>
    </div>
  );
};
