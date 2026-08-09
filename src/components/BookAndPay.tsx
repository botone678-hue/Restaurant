import React, { useState, useEffect } from 'react';
import { Calendar, CreditCard, ShieldAlert, CheckCircle2, Clock, Smartphone, Ticket, Copy, Check, Info, FileText, ShoppingCart, Trash2, Plus, Minus, Utensils, X, ArrowRight, ShoppingBag } from 'lucide-react';
import { Booking, BookingType, PaymentMethod, MenuItem, RoomType, ResortActivity, CartItem } from '../types';
import { BUSINESS_INFO } from '../data/initialData';
import { createBookingApi } from '../lib/api';

interface BookAndPayProps {
  selectedPreFillItem?: MenuItem | RoomType | ResortActivity | null;
  onBookingSubmitted?: (booking: Booking) => void;
  onViewReceipt?: (booking: Booking) => void;
  onOpenCustomerDashboard?: () => void;
  cartItems?: CartItem[];
  onUpdateCartQuantity?: (cartItemId: string, newQty: number) => void;
  onRemoveFromCart?: (cartItemId: string) => void;
  onClearCart?: () => void;
  menuItems?: MenuItem[];
  onAddToCart?: (item: MenuItem, qty?: number) => void;
  onNavigateSection?: (sectionId: string) => void;
}

export const BookAndPay: React.FC<BookAndPayProps> = ({
  selectedPreFillItem,
  onBookingSubmitted,
  onViewReceipt,
  onOpenCustomerDashboard,
  cartItems = [],
  onUpdateCartQuantity,
  onRemoveFromCart,
  onClearCart,
  menuItems = [],
  onAddToCart,
  onNavigateSection,
}) => {
  const [bookingType, setBookingType] = useState<BookingType>('room');
  const [itemTitle, setItemTitle] = useState<string>('Standard Executive Room');
  const [amountKES, setAmountKES] = useState<number>(3500);

  // Quick dish selection state inside form
  const [selectedQuickDishId, setSelectedQuickDishId] = useState<string>('');

  // Form Fields
  const [guestName, setGuestName] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [time, setTime] = useState<string>('12:00');
  const [guestsCount, setGuestsCount] = useState<number>(2);
  const [notes, setNotes] = useState<string>('');

  // Payment Tab: 'pay_now' vs 'pay_later'
  const [paymentTab, setPaymentTab] = useState<'pay_now' | 'pay_later'>('pay_now');
  const [selectedMpesaMethod, setSelectedMpesaMethod] = useState<'mpesa_till' | 'mpesa_paybill'>('mpesa_till');
  const [mpesaCode, setMpesaCode] = useState<string>('');

  // UI state
  const [copiedTill, setCopiedTill] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdBooking, setCreatedBooking] = useState<Booking | null>(null);
  const [formError, setFormError] = useState<string>('');

  // Synchronize itemTitle and amountKES with cart items when present
  useEffect(() => {
    if (cartItems && cartItems.length > 0) {
      const computedTotal = cartItems.reduce((acc, c) => acc + (c.unitPriceKES * c.quantity), 0);
      setAmountKES(computedTotal);

      const titleSummary = cartItems
        .map((c) => `${c.quantity}x ${c.title}`)
        .join(', ');
      setItemTitle(titleSummary);

      const hasRoom = cartItems.some((c) => c.type === 'room');
      const hasDish = cartItems.some((c) => c.type === 'dish');
      const hasActivity = cartItems.some((c) => c.type === 'activity');

      if (hasRoom) setBookingType('room');
      else if (hasActivity) setBookingType('event');
      else setBookingType('table');
    } else if (selectedPreFillItem) {
      if ('pricePerNightKES' in selectedPreFillItem) {
        setBookingType('room');
        setItemTitle(selectedPreFillItem.title);
        setAmountKES(selectedPreFillItem.pricePerNightKES);
      } else if ('priceKES' in selectedPreFillItem && 'category' in selectedPreFillItem) {
        setBookingType('table');
        setItemTitle(`Table Reservation + ${selectedPreFillItem.name}`);
        setAmountKES(selectedPreFillItem.priceKES);
      } else if ('priceKES' in selectedPreFillItem && 'badge' in selectedPreFillItem) {
        setBookingType('event');
        setItemTitle(selectedPreFillItem.title);
        setAmountKES(selectedPreFillItem.priceKES);
      }
    }
  }, [cartItems, selectedPreFillItem]);

  const handleCopyTill = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedTill(true);
    setTimeout(() => setCopiedTill(false), 2000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!guestName.trim()) {
      setFormError('Please enter your full name.');
      return;
    }
    if (!phone.trim()) {
      setFormError('Please enter a valid phone number for M-Pesa verification.');
      return;
    }

    if (paymentTab === 'pay_now' && !mpesaCode.trim()) {
      setFormError('Please enter your M-Pesa transaction code (e.g., QK89X2Y1ZB).');
      return;
    }

    setIsSubmitting(true);

    try {
      const paymentMethod: PaymentMethod =
        paymentTab === 'pay_later' ? 'pay_later' : selectedMpesaMethod;

      const newBooking = await createBookingApi({
        guestName,
        phone,
        email,
        bookingType,
        itemTitle,
        date,
        time,
        guestsCount,
        amountKES,
        paymentMethod,
        mpesaCode: paymentTab === 'pay_now' ? mpesaCode : undefined,
        notes,
      });

      setCreatedBooking(newBooking);
      if (onBookingSubmitted) {
        onBookingSubmitted(newBooking);
      }
      // Clear cart after successful booking creation
      if (onClearCart) {
        onClearCart();
      }
    } catch (err: any) {
      setFormError(err.message || 'Failed to submit booking. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleNewBookingReset = () => {
    setCreatedBooking(null);
    setMpesaCode('');
    setNotes('');
  };

  return (
    <section id="booking-section" className="py-20 bg-[#142A1F]/30 relative border-b border-[#B8923D]/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-[#142A1F] border border-[#B8923D]/30 font-mono-ledger text-xs text-[#D4AF5E] uppercase tracking-widest mb-3">
            <Ticket className="w-3.5 h-3.5 text-[#B8923D]" />
            <span>M-PESA INTEGRATED BOOKING HUB</span>
          </div>

          <h2 className="font-serif-display text-3xl sm:text-4xl font-extrabold text-[#F3EFE4] tracking-tight">
            Book & Pay Reservation
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#F3EFE4]/80 font-sans">
            Pay instantly via M-Pesa Till/Paybill with admin transaction verification, or reserve now and pay later upon arrival.
          </p>

          {onOpenCustomerDashboard && (
            <div className="mt-6 inline-flex flex-col sm:flex-row items-center gap-3 bg-[#0D1B14] p-3.5 sm:px-6 sm:py-3.5 rounded-xl border-2 border-[#D4AF5E] shadow-2xl">
              <div className="flex items-center gap-2 text-xs font-mono-ledger text-[#F3EFE4]">
                <ShoppingBag className="w-4.5 h-4.5 text-[#D4AF5E] animate-bounce shrink-0" />
                <span>Already placed an order? Track live Admin Approval & M-Pesa status:</span>
              </div>
              <button
                type="button"
                onClick={onOpenCustomerDashboard}
                className="bg-gradient-to-r from-[#B8923D] via-[#D4AF5E] to-[#B8923D] hover:brightness-110 text-[#0D1B14] font-mono-ledger font-extrabold text-xs uppercase px-4 py-2 rounded-lg border border-[#F3EFE4] shadow-lg flex items-center gap-2 cursor-pointer transition-all active:scale-95 whitespace-nowrap animate-pulse"
              >
                <ShoppingBag className="w-3.5 h-3.5 text-[#0D1B14]" />
                <span>⚡ TRACK ORDER STATUS</span>
              </button>
            </div>
          )}
        </div>

        {/* If booking created successfully, show Ticket Stub Receipt Preview */}
        {createdBooking ? (
          <div className="max-w-2xl mx-auto">
            <div className="ticket-stub bg-[#142A1F] rounded-lg p-6 sm:p-8 border-2 border-[#D4AF5E] shadow-2xl relative">
              
              {/* Ticket Top Notch */}
              <div className="flex items-center justify-between pb-4 border-b-2 border-dashed border-[#B8923D]/40 mb-6 font-mono-ledger">
                <div>
                  <span className="text-xs text-[#B8923D] uppercase tracking-widest block">RESERVATION CODE</span>
                  <span className="text-lg font-bold text-[#D4AF5E]">{createdBooking.referenceCode}</span>
                </div>
                
                {/* Status Stamp */}
                {createdBooking.status === 'pending_verification' && (
                  <div className="status-stamp text-[#D4AF5E] bg-[#0D1B14] border-[#D4AF5E] text-xs">
                    PENDING VERIFICATION
                  </div>
                )}
                {createdBooking.status === 'paid' && (
                  <div className="status-stamp text-[#5B6B4F] bg-[#142A1F] border-[#5B6B4F] text-xs">
                    VERIFIED & PAID
                  </div>
                )}
                {createdBooking.status === 'pending' && (
                  <div className="status-stamp text-[#B8923D] bg-[#0D1B14] border-[#B8923D] text-xs">
                    PAY LATER (HELD 24HRS)
                  </div>
                )}
              </div>

              {/* Message Banner */}
              <div className="bg-[#0D1B14] p-4 rounded border border-[#B8923D]/30 mb-6 text-xs font-mono-ledger space-y-2">
                {createdBooking.paymentMethod === 'pay_later' ? (
                  <div className="flex items-start gap-2.5 text-[#D4AF5E]">
                    <Clock className="w-5 h-5 shrink-0 mt-0.5 text-[#B8923D]" />
                    <div>
                      <strong className="block text-[#F3EFE4] text-sm font-bold">Reservation Reserved for 24 Hours</strong>
                      Your spot for <span className="underline">{createdBooking.itemTitle}</span> on {createdBooking.date} is held. Payment can be settled upon arrival via M-Pesa or cash.
                    </div>
                  </div>
                ) : (
                  <div className="flex items-start gap-2.5 text-[#F3EFE4]">
                    <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-[#D4AF5E]" />
                    <div>
                      <strong className="block text-[#D4AF5E] text-sm font-bold">M-Pesa Code Submitted for Verification</strong>
                      Transaction Code: <span className="text-[#F3EFE4] font-bold underline">{createdBooking.mpesaCode}</span>. Supreme Management (Victor Wekesa) will verify your code against our M-Pesa statement live.
                    </div>
                  </div>
                )}
              </div>

              {/* Ledger Summary Details */}
              <div className="space-y-3 font-mono-ledger text-xs text-[#F3EFE4]/90 border-t border-b border-[#B8923D]/20 py-4 mb-6">
                <div className="flex justify-between">
                  <span className="text-[#B8923D]">GUEST NAME:</span>
                  <span className="font-bold">{createdBooking.guestName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#B8923D]">PHONE NUMBER:</span>
                  <span>{createdBooking.phone}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#B8923D]">RESERVATION ITEM:</span>
                  <span className="font-bold text-[#D4AF5E]">{createdBooking.itemTitle}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#B8923D]">DATE & TIME:</span>
                  <span>{createdBooking.date} @ {createdBooking.time}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#B8923D]">NUMBER OF GUESTS:</span>
                  <span>{createdBooking.guestsCount} Person(s)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#B8923D]">PAYMENT METHOD:</span>
                  <span className="uppercase">{createdBooking.paymentMethod.replace('_', ' ')}</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-[#B8923D]/20 text-sm">
                  <span className="text-[#B8923D] font-bold">AMOUNT DUE / PAID:</span>
                  <span className="text-[#D4AF5E] font-bold text-base">KES {createdBooking.amountKES.toLocaleString()}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-3 justify-between items-center">
                <button
                  onClick={handleNewBookingReset}
                  className="bg-[#0D1B14] hover:bg-[#142A1F] text-[#F3EFE4] font-mono-ledger text-xs uppercase px-4 py-2.5 rounded border border-[#B8923D]/40 transition-colors"
                >
                  &larr; Make Another Reservation
                </button>

                {onViewReceipt && (
                  <button
                    onClick={() => onViewReceipt(createdBooking)}
                    className="bg-[#B8923D] hover:bg-[#D4AF5E] text-[#0D1B14] font-mono-ledger font-bold text-xs uppercase px-5 py-2.5 rounded border border-[#D4AF5E] shadow-lg flex items-center gap-2"
                  >
                    <FileText className="w-4 h-4" />
                    <span>View / Download Receipt</span>
                  </button>
                )}
              </div>

            </div>
          </div>
        ) : (
          /* Main Booking Form Grid */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Left Form Column */}
            <div className="lg:col-span-7 bg-[#142A1F] rounded-lg p-6 sm:p-8 border border-[#B8923D]/40 shadow-2xl">
              <form onSubmit={handleSubmit} className="space-y-6">
                
                {/* Form Error Notice */}
                {formError && (
                  <div className="p-3 bg-[#6B1E2B]/90 border border-[#B8923D] rounded text-xs font-mono-ledger text-[#F3EFE4] flex items-center gap-2">
                    <ShieldAlert className="w-4 h-4 shrink-0" />
                    <span>{formError}</span>
                  </div>
                )}

                {/* --- FLEXIBLE CART ITEMS SUMMARY & MANAGER --- */}
                <div className="bg-[#0D1B14] p-5 rounded-xl border-2 border-[#D4AF5E] space-y-4 shadow-xl">
                  <div className="flex items-center justify-between border-b border-[#B8923D]/30 pb-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded bg-[#B8923D] flex items-center justify-center text-[#0D1B14] font-bold">
                        <ShoppingCart className="w-4 h-4" />
                      </div>
                      <div>
                        <h3 className="font-serif-display font-bold text-base text-[#F3EFE4]">
                          Selected Order Cart ({cartItems.reduce((s, i) => s + i.quantity, 0)} Items)
                        </h3>
                        <p className="text-[11px] text-[#B8923D] font-mono-ledger">
                          Variety of dishes, drinks, rooms & activities
                        </p>
                      </div>
                    </div>

                    {cartItems.length > 0 && onClearCart && (
                      <button
                        type="button"
                        onClick={onClearCart}
                        className="text-xs text-[#6B1E2B] hover:text-red-400 font-mono-ledger flex items-center gap-1 border border-[#6B1E2B]/40 px-2.5 py-1 rounded hover:bg-[#6B1E2B]/20 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Clear All</span>
                      </button>
                    )}
                  </div>

                  {/* Cart Items List */}
                  {cartItems.length > 0 ? (
                    <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                      {cartItems.map((c) => (
                        <div
                          key={c.id}
                          className="bg-[#142A1F] p-3 rounded-lg border border-[#B8923D]/30 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-mono-ledger"
                        >
                          <div className="flex items-center gap-3 w-full sm:w-auto">
                            {c.image && (
                              <img
                                src={c.image}
                                alt={c.title}
                                className="w-11 h-11 rounded object-cover border border-[#B8923D]/30 shrink-0"
                              />
                            )}
                            <div>
                              <div className="font-bold text-[#F3EFE4] text-sm">{c.title}</div>
                              <div className="text-[11px] text-[#B8923D]">
                                KES {c.unitPriceKES.toLocaleString()} each
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center justify-between sm:justify-end gap-4 w-full sm:w-auto">
                            {/* Quantity Controls */}
                            {onUpdateCartQuantity && (
                              <div className="flex items-center gap-1.5 bg-[#0D1B14] p-1 rounded border border-[#B8923D]/40">
                                <button
                                  type="button"
                                  onClick={() => onUpdateCartQuantity(c.id, c.quantity - 1)}
                                  className="w-6 h-6 bg-[#142A1F] hover:bg-[#6B1E2B] text-[#F3EFE4] rounded flex items-center justify-center font-bold transition-colors cursor-pointer"
                                  title="Reduce quantity"
                                >
                                  <Minus className="w-3 h-3" />
                                </button>
                                <span className="font-bold text-[#D4AF5E] px-1.5 min-w-[20px] text-center">
                                  {c.quantity}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => onUpdateCartQuantity(c.id, c.quantity + 1)}
                                  className="w-6 h-6 bg-[#5B6B4F] hover:bg-[#5B6B4F]/80 text-[#F3EFE4] rounded flex items-center justify-center font-bold transition-colors cursor-pointer"
                                  title="Increase quantity"
                                >
                                  <Plus className="w-3 h-3" />
                                </button>
                              </div>
                            )}

                            {/* Subtotal */}
                            <div className="font-bold text-[#D4AF5E] min-w-[80px] text-right">
                              KES {(c.unitPriceKES * c.quantity).toLocaleString()}
                            </div>

                            {/* Delete Button */}
                            {onRemoveFromCart && (
                              <button
                                type="button"
                                onClick={() => onRemoveFromCart(c.id)}
                                className="text-[#F3EFE4]/50 hover:text-red-400 p-1 transition-colors cursor-pointer"
                                title="Remove item"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-6 border border-dashed border-[#B8923D]/30 rounded-lg text-xs text-[#F3EFE4]/60 space-y-2">
                      <p>Your cart is empty. Browse our menu or accommodation to add items.</p>
                      {onNavigateSection && (
                        <button
                          type="button"
                          onClick={() => onNavigateSection('dishes')}
                          className="px-3 py-1.5 bg-[#B8923D] hover:bg-[#D4AF5E] text-[#0D1B14] font-bold rounded text-xs transition-colors cursor-pointer"
                        >
                          Explore Dishes & Add to Cart &rarr;
                        </button>
                      )}
                    </div>
                  )}

                  {/* Add Quick Dish Dropdown inside Form */}
                  {menuItems.length > 0 && onAddToCart && (
                    <div className="pt-2 border-t border-[#B8923D]/20 flex flex-col sm:flex-row items-center gap-2 font-mono-ledger text-xs">
                      <span className="text-[#B8923D] whitespace-nowrap font-bold">Add Another Dish:</span>
                      <select
                        value={selectedQuickDishId}
                        onChange={(e) => setSelectedQuickDishId(e.target.value)}
                        className="w-full bg-[#142A1F] border border-[#B8923D]/40 rounded px-2.5 py-1.5 text-xs text-[#F3EFE4] focus:outline-none focus:border-[#D4AF5E]"
                      >
                        <option value="">-- Select a dish to add to cart --</option>
                        {menuItems.map((item) => (
                          <option key={item.id} value={item.id}>
                            {item.name} - KES {item.priceKES.toLocaleString()}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        disabled={!selectedQuickDishId}
                        onClick={() => {
                          const dishToAdd = menuItems.find((m) => m.id === selectedQuickDishId);
                          if (dishToAdd) {
                            onAddToCart(dishToAdd, 1);
                            setSelectedQuickDishId('');
                          }
                        }}
                        className="w-full sm:w-auto px-4 py-1.5 bg-[#5B6B4F] hover:bg-[#5B6B4F]/80 disabled:opacity-40 text-[#F3EFE4] font-bold rounded transition-colors flex items-center justify-center gap-1 shrink-0 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Dish</span>
                      </button>
                    </div>
                  )}

                </div>

                {/* 1. Reservation Type & Title */}
                <div>
                  <label className="block font-mono-ledger text-xs uppercase text-[#B8923D] tracking-wider mb-2 font-bold">
                    1. Select Reservation Category
                  </label>
                  <div className="grid grid-cols-3 gap-2 font-mono-ledger text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        setBookingType('room');
                        setItemTitle('Standard Executive Room');
                        setAmountKES(3500);
                      }}
                      className={`py-2.5 px-3 rounded border text-center transition-all ${
                        bookingType === 'room'
                          ? 'bg-[#B8923D] text-[#0D1B14] font-bold border-[#D4AF5E]'
                          : 'bg-[#0D1B14] text-[#F3EFE4]/80 border-[#B8923D]/20 hover:border-[#B8923D]/50'
                      }`}
                    >
                      🏨 Room Suite
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setBookingType('table');
                        setItemTitle('Choma Lounge Table + Goat Nyama Choma (1kg)');
                        setAmountKES(1800);
                      }}
                      className={`py-2.5 px-3 rounded border text-center transition-all ${
                        bookingType === 'table'
                          ? 'bg-[#B8923D] text-[#0D1B14] font-bold border-[#D4AF5E]'
                          : 'bg-[#0D1B14] text-[#F3EFE4]/80 border-[#B8923D]/20 hover:border-[#B8923D]/50'
                      }`}
                    >
                      🍽️ Table / Food
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setBookingType('event');
                        setItemTitle('Garden Event Lawns / Recreation Pass');
                        setAmountKES(25000);
                      }}
                      className={`py-2.5 px-3 rounded border text-center transition-all ${
                        bookingType === 'event'
                          ? 'bg-[#B8923D] text-[#0D1B14] font-bold border-[#D4AF5E]'
                          : 'bg-[#0D1B14] text-[#F3EFE4]/80 border-[#B8923D]/20 hover:border-[#B8923D]/50'
                      }`}
                    >
                      🎉 Event / Pass
                    </button>
                  </div>
                </div>

                {/* Specific Item Title & Amount KES */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block font-mono-ledger text-[11px] text-[#F3EFE4]/80 mb-1">
                      Item Description / Package
                    </label>
                    <input
                      type="text"
                      value={itemTitle}
                      onChange={(e) => setItemTitle(e.target.value)}
                      className="w-full bg-[#0D1B14] border border-[#B8923D]/40 rounded px-3 py-2 text-xs font-mono-ledger text-[#F3EFE4] focus:outline-none focus:border-[#D4AF5E]"
                      required
                    />
                  </div>

                  <div>
                    <label className="block font-mono-ledger text-[11px] text-[#F3EFE4]/80 mb-1">
                      Total Rate (KES)
                    </label>
                    <input
                      type="number"
                      value={amountKES}
                      onChange={(e) => setAmountKES(Number(e.target.value))}
                      className="w-full bg-[#0D1B14] border border-[#B8923D]/40 rounded px-3 py-2 text-xs font-mono-ledger font-bold text-[#D4AF5E] focus:outline-none focus:border-[#D4AF5E]"
                      required
                      min={100}
                    />
                  </div>
                </div>

                {/* 2. Customer Contact Details */}
                <div>
                  <label className="block font-mono-ledger text-xs uppercase text-[#B8923D] tracking-wider mb-2 font-bold">
                    2. Guest Information
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] font-mono-ledger text-[#F3EFE4]/70 mb-1">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Dr. Victor Wekesa"
                        value={guestName}
                        onChange={(e) => setGuestName(e.target.value)}
                        className="w-full bg-[#0D1B14] border border-[#B8923D]/40 rounded px-3 py-2 text-xs font-mono-ledger text-[#F3EFE4] focus:outline-none focus:border-[#D4AF5E]"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-mono-ledger text-[#F3EFE4]/70 mb-1">
                        M-Pesa Phone Number *
                      </label>
                      <input
                        type="tel"
                        placeholder="e.g. 0712345678"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full bg-[#0D1B14] border border-[#B8923D]/40 rounded px-3 py-2 text-xs font-mono-ledger text-[#F3EFE4] focus:outline-none focus:border-[#D4AF5E]"
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* Date, Time & Guest Count */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[11px] font-mono-ledger text-[#F3EFE4]/70 mb-1">
                      Date
                    </label>
                    <input
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full bg-[#0D1B14] border border-[#B8923D]/40 rounded px-3 py-2 text-xs font-mono-ledger text-[#F3EFE4] focus:outline-none focus:border-[#D4AF5E]"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-mono-ledger text-[#F3EFE4]/70 mb-1">
                      Arrival Time
                    </label>
                    <input
                      type="time"
                      value={time}
                      onChange={(e) => setTime(e.target.value)}
                      className="w-full bg-[#0D1B14] border border-[#B8923D]/40 rounded px-3 py-2 text-xs font-mono-ledger text-[#F3EFE4] focus:outline-none focus:border-[#D4AF5E]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-mono-ledger text-[#F3EFE4]/70 mb-1">
                      Guests Count
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={100}
                      value={guestsCount}
                      onChange={(e) => setGuestsCount(Number(e.target.value))}
                      className="w-full bg-[#0D1B14] border border-[#B8923D]/40 rounded px-3 py-2 text-xs font-mono-ledger text-[#F3EFE4] focus:outline-none focus:border-[#D4AF5E]"
                    />
                  </div>
                </div>

                {/* 3. Payment Method Tabs: Pay Now vs Pay Later */}
                <div>
                  <label className="block font-mono-ledger text-xs uppercase text-[#B8923D] tracking-wider mb-2 font-bold flex items-center justify-between">
                    <span>3. Payment Settlement Method</span>
                    <span className="text-[10px] text-[#D4AF5E]">M-Pesa Only</span>
                  </label>

                  <div className="flex rounded-md bg-[#0D1B14] p-1 border border-[#B8923D]/30 mb-4 font-mono-ledger text-xs">
                    <button
                      type="button"
                      onClick={() => setPaymentTab('pay_now')}
                      className={`flex-1 py-2.5 rounded transition-all font-bold flex items-center justify-center gap-2 ${
                        paymentTab === 'pay_now'
                          ? 'bg-[#B8923D] text-[#0D1B14] shadow'
                          : 'text-[#F3EFE4]/70 hover:text-[#F3EFE4]'
                      }`}
                    >
                      <CreditCard className="w-4 h-4" />
                      <span>Pay Now (M-Pesa Code)</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPaymentTab('pay_later')}
                      className={`flex-1 py-2.5 rounded transition-all font-bold flex items-center justify-center gap-2 ${
                        paymentTab === 'pay_later'
                          ? 'bg-[#B8923D] text-[#0D1B14] shadow'
                          : 'text-[#F3EFE4]/70 hover:text-[#F3EFE4]'
                      }`}
                    >
                      <Clock className="w-4 h-4" />
                      <span>Pay Later (Hold 24 hrs)</span>
                    </button>
                  </div>

                  {/* Pay Now Details Box */}
                  {paymentTab === 'pay_now' && (
                    <div className="bg-[#0D1B14] p-4 rounded border border-[#B8923D]/40 space-y-4">
                      
                      {/* Till / Paybill Selection */}
                      <div className="flex gap-3 text-xs font-mono-ledger">
                        <label className="flex items-center gap-2 cursor-pointer text-[#F3EFE4]">
                          <input
                            type="radio"
                            name="mpesa_type"
                            checked={selectedMpesaMethod === 'mpesa_till'}
                            onChange={() => setSelectedMpesaMethod('mpesa_till')}
                            className="accent-[#B8923D]"
                          />
                          <span>Buy Goods Till Number: <strong>{BUSINESS_INFO.mpesaTill}</strong></span>
                        </label>

                        <label className="flex items-center gap-2 cursor-pointer text-[#F3EFE4]">
                          <input
                            type="radio"
                            name="mpesa_type"
                            checked={selectedMpesaMethod === 'mpesa_paybill'}
                            onChange={() => setSelectedMpesaMethod('mpesa_paybill')}
                            className="accent-[#B8923D]"
                          />
                          <span>Paybill: <strong>{BUSINESS_INFO.mpesaPaybill}</strong></span>
                        </label>
                      </div>

                      {/* Instructions */}
                      <div className="text-xs font-mono-ledger text-[#F3EFE4]/80 bg-[#142A1F] p-3 rounded border border-[#B8923D]/20 space-y-1.5">
                        <div className="flex items-center justify-between text-[#D4AF5E] font-bold">
                          <span>M-PESA PAYMENT STEPS:</span>
                          <button
                            type="button"
                            onClick={() => handleCopyTill(selectedMpesaMethod === 'mpesa_till' ? BUSINESS_INFO.mpesaTill : BUSINESS_INFO.mpesaPaybill)}
                            className="text-[11px] underline flex items-center gap-1 hover:text-[#F3EFE4]"
                          >
                            {copiedTill ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3" />}
                            <span>{copiedTill ? 'Copied Number!' : 'Copy Number'}</span>
                          </button>
                        </div>
                        <ol className="list-decimal list-inside space-y-1 text-[11px]">
                          <li>Go to M-Pesa menu on your phone &rarr; Lipa na M-Pesa</li>
                          <li>Select <strong>{selectedMpesaMethod === 'mpesa_till' ? 'Buy Goods and Services' : 'Pay Bill'}</strong></li>
                          <li>Enter {selectedMpesaMethod === 'mpesa_till' ? `Till Number: ${BUSINESS_INFO.mpesaTill}` : `Paybill: ${BUSINESS_INFO.mpesaPaybill} (Account: SUPREME)`}</li>
                          <li>Enter Amount: <strong>KES {amountKES.toLocaleString()}</strong></li>
                          <li>Enter M-Pesa PIN & confirm payment</li>
                          <li>Copy & paste the M-Pesa Transaction Code below for verification</li>
                        </ol>
                      </div>

                      {/* Transaction Code Input */}
                      <div>
                        <label className="block text-xs font-mono-ledger text-[#D4AF5E] font-bold mb-1">
                          Paste M-Pesa Transaction Code *
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. QK89X2Y1ZB"
                          value={mpesaCode}
                          onChange={(e) => setMpesaCode(e.target.value.toUpperCase())}
                          className="w-full bg-[#142A1F] border-2 border-[#D4AF5E] rounded px-3 py-2.5 text-sm font-mono-ledger font-bold text-[#F3EFE4] placeholder-gray-500 tracking-wider focus:outline-none uppercase"
                          required={paymentTab === 'pay_now'}
                        />
                        <span className="text-[11px] font-mono-ledger text-[#F3EFE4]/60 block mt-1">
                          Our admin verifies this code directly in the Supreme M-Pesa statement. Status will show "Pending Verification" until confirmed.
                        </span>
                      </div>

                    </div>
                  )}

                  {/* Pay Later Notice */}
                  {paymentTab === 'pay_later' && (
                    <div className="bg-[#0D1B14] p-4 rounded border border-[#B8923D]/30 text-xs font-mono-ledger text-[#F3EFE4]/80 space-y-2">
                      <div className="flex items-center gap-2 text-[#D4AF5E] font-bold">
                        <Clock className="w-4 h-4 text-[#B8923D]" />
                        <span>24-Hour Pay Later Reservation Guarantee</span>
                      </div>
                      <p className="text-[11px] leading-relaxed">
                        Your reservation for <strong className="text-[#F3EFE4]">{itemTitle}</strong> on {date} will be reserved for 24 hours without immediate payment. You can pay via M-Pesa or cash upon check-in/arrival.
                      </p>
                    </div>
                  )}
                </div>

                {/* Additional Notes */}
                <div>
                  <label className="block text-[11px] font-mono-ledger text-[#F3EFE4]/70 mb-1">
                    Special Instructions / Dietary Preferences (Optional)
                  </label>
                  <textarea
                    rows={2}
                    placeholder="e.g. Extra pepper for Nyama Choma, early check-in, special birthday setup..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full bg-[#0D1B14] border border-[#B8923D]/40 rounded px-3 py-2 text-xs font-mono-ledger text-[#F3EFE4] focus:outline-none focus:border-[#D4AF5E]"
                  />
                </div>

                {/* Submit Ticket Button */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-gradient-to-r from-[#B8923D] via-[#D4AF5E] to-[#B8923D] hover:opacity-95 text-[#0D1B14] font-mono-ledger font-bold text-sm uppercase tracking-wider py-3.5 rounded border border-[#D4AF5E] shadow-2xl transition-all flex items-center justify-center gap-2 active:scale-98 disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <span>Processing Reservation...</span>
                  ) : (
                    <>
                      <Ticket className="w-5 h-5 text-[#0D1B14]" />
                      <span>{paymentTab === 'pay_now' ? 'Submit Booking & M-Pesa Code' : 'Confirm Pay-Later Reservation'}</span>
                    </>
                  )}
                </button>

              </form>
            </div>

            {/* Right Summary Stub Column */}
            <div className="lg:col-span-5">
              <div className="ticket-stub bg-[#142A1F] rounded-lg p-6 border border-[#B8923D]/40 shadow-2xl sticky top-24">
                
                <div className="flex items-center justify-between pb-3 border-b-2 border-dashed border-[#B8923D]/30 mb-4 font-mono-ledger text-xs">
                  <span className="text-[#B8923D] font-bold">RESERVATION LEDGER</span>
                  <span className="text-[#D4AF5E] bg-[#0D1B14] px-2 py-0.5 rounded border border-[#B8923D]/30">
                    ANNEX ELDORET
                  </span>
                </div>

                <h3 className="font-serif-display font-bold text-xl text-[#F3EFE4] mb-3">
                  {itemTitle}
                </h3>

                <div className="space-y-2.5 font-mono-ledger text-xs text-[#F3EFE4]/80 border-t border-b border-[#B8923D]/20 py-3 my-4">
                  <div className="flex justify-between">
                    <span className="text-[#B8923D]">ESTABLISHMENT:</span>
                    <span>Supreme Annex Eldoret</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#B8923D]">CATEGORY:</span>
                    <span className="capitalize">{bookingType}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#B8923D]">DATE:</span>
                    <span>{date || 'Today'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#B8923D]">TIME:</span>
                    <span>{time}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#B8923D]">GUESTS:</span>
                    <span>{guestsCount} Person(s)</span>
                  </div>
                  <div className="flex justify-between text-sm font-bold text-[#F3EFE4] pt-2 border-t border-[#B8923D]/20">
                    <span className="text-[#B8923D]">TOTAL PAYABLE:</span>
                    <span className="text-[#D4AF5E]">KES {amountKES.toLocaleString()}</span>
                  </div>
                </div>

                <div className="bg-[#0D1B14] p-3 rounded border border-[#B8923D]/20 font-mono-ledger text-[11px] text-[#F3EFE4]/70 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-[#D4AF5E] font-bold">
                    <ShieldAlert className="w-3.5 h-3.5" />
                    <span>Real Manual M-Pesa Verification</span>
                  </div>
                  <p>
                    There is no fake instant success. Management checks M-Pesa codes manually to ensure total financial transparency for Annex guests.
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-[#B8923D]/20 text-[10px] font-mono-ledger text-[#F3EFE4]/50 text-center">
                  SUPREME RESTAURANT & ACCOMMODATION &bull; ANNEX ELDORET
                </div>

              </div>
            </div>

          </div>
        )}

      </div>
    </section>
  );
};
