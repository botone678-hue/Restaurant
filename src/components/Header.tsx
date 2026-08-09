import React from 'react';
import { MapPin, Phone, ShieldCheck, Utensils, BedDouble, Calendar, Sparkles, ShoppingCart, ShoppingBag } from 'lucide-react';
import { BUSINESS_INFO } from '../data/initialData';

interface HeaderProps {
  onNavigate: (sectionId: string) => void;
  onOpenAdmin: () => void;
  onOpenCustomerDashboard?: () => void;
  pendingVerificationsCount?: number;
  cartCount?: number;
}

export const Header: React.FC<HeaderProps> = ({
  onNavigate,
  onOpenAdmin,
  onOpenCustomerDashboard,
  pendingVerificationsCount = 0,
  cartCount = 0,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-[#0D1B14]/95 backdrop-blur-md border-b border-[#B8923D]/30 shadow-2xl">
      {/* Top Banner Notice */}
      <div className="bg-[#142A1F] border-b border-[#B8923D]/20 px-4 py-1.5 text-xs font-mono-ledger text-[#D4AF5E] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <MapPin className="w-3.5 h-3.5 text-[#B8923D] shrink-0" />
          <span>{BUSINESS_INFO.location} &bull; M-Pesa Till: <strong className="text-[#F3EFE4] font-bold">{BUSINESS_INFO.mpesaTill}</strong></span>
        </div>
        <div className="flex items-center gap-4">
          <a href={`tel:${BUSINESS_INFO.phone}`} className="flex items-center gap-1 hover:text-[#F3EFE4] transition-colors">
            <Phone className="w-3.5 h-3.5 text-[#B8923D]" />
            <span>{BUSINESS_INFO.phone}</span>
          </a>
          {onOpenCustomerDashboard && (
            <button
              onClick={onOpenCustomerDashboard}
              className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-[#B8923D] to-[#D4AF5E] hover:from-[#D4AF5E] hover:to-[#B8923D] text-[#0D1B14] font-mono-ledger font-extrabold text-[11px] uppercase tracking-wide border border-[#F3EFE4] shadow-md transition-all cursor-pointer animate-pulse"
              title="Track Customer Order Status (Approved / Rejected)"
            >
              <ShoppingBag className="w-3.5 h-3.5 text-[#0D1B14]" />
              <span>⚡ TRACK MY ORDER STATUS</span>
            </button>
          )}
          <button
            onClick={onOpenAdmin}
            className="flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-[#6B1E2B]/80 hover:bg-[#6B1E2B] text-[#F3EFE4] border border-[#B8923D]/40 transition-all text-[11px]"
            title="Admin Dashboard Portal"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-[#D4AF5E]" />
            <span>Admin Portal</span>
            {pendingVerificationsCount > 0 && (
              <span className="bg-[#D4AF5E] text-[#0D1B14] font-bold rounded-full text-[10px] px-1.5 py-0.2 animate-pulse">
                {pendingVerificationsCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Main Header Nav */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between">
        {/* Brand Logo with Ticket Notch design */}
        <div 
          onClick={() => onNavigate('hero')}
          className="cursor-pointer group flex items-center gap-3"
        >
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-[#B8923D] to-[#142A1F] p-0.5 shadow-lg flex items-center justify-center border border-[#D4AF5E]/50 group-hover:scale-105 transition-transform">
            <div className="w-full h-full bg-[#0D1B14] rounded-[6px] flex items-center justify-center text-[#D4AF5E] font-serif-display font-bold text-xl">
              S
            </div>
          </div>
          <div>
            <span className="font-serif-display font-bold text-lg sm:text-xl text-[#F3EFE4] tracking-tight block leading-tight group-hover:text-[#D4AF5E] transition-colors">
              SUPREME
            </span>
            <span className="font-mono-ledger text-[10px] text-[#B8923D] tracking-widest uppercase block">
              Restaurant & Accommodation
            </span>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="hidden md:flex items-center gap-6 font-mono-ledger text-xs uppercase tracking-wider text-[#F3EFE4]/80">
          <button 
            onClick={() => onNavigate('dishes')} 
            className="hover:text-[#D4AF5E] transition-colors flex items-center gap-1.5 py-1"
          >
            <Utensils className="w-3.5 h-3.5 text-[#B8923D]" />
            Signature Dishes
          </button>

          <button 
            onClick={() => onNavigate('accommodation')} 
            className="hover:text-[#D4AF5E] transition-colors flex items-center gap-1.5 py-1"
          >
            <BedDouble className="w-3.5 h-3.5 text-[#B8923D]" />
            Rooms & Activities
          </button>

          <button 
            onClick={() => onNavigate('booking')} 
            className="hover:text-[#D4AF5E] transition-colors flex items-center gap-1.5 py-1"
          >
            <Calendar className="w-3.5 h-3.5 text-[#B8923D]" />
            Book & Pay
          </button>

          {onOpenCustomerDashboard && (
            <button 
              onClick={onOpenCustomerDashboard} 
              className="text-[#D4AF5E] font-bold hover:text-[#F3EFE4] transition-all flex items-center gap-1.5 py-1 border-b-2 border-[#D4AF5E]"
            >
              <ShoppingBag className="w-3.5 h-3.5 text-[#D4AF5E]" />
              Track Orders
            </button>
          )}

          <button 
            onClick={() => onNavigate('location')} 
            className="hover:text-[#D4AF5E] transition-colors flex items-center gap-1.5 py-1"
          >
            <MapPin className="w-3.5 h-3.5 text-[#B8923D]" />
            Location & Contact
          </button>
        </nav>

        {/* CTA & Cart Buttons */}
        <div className="flex items-center gap-2 sm:gap-3">
          {onOpenCustomerDashboard && (
            <button
              onClick={onOpenCustomerDashboard}
              className="bg-gradient-to-r from-[#B8923D] via-[#D4AF5E] to-[#B8923D] hover:brightness-110 text-[#0D1B14] font-mono-ledger font-extrabold text-xs uppercase px-3.5 py-2.5 rounded-lg border-2 border-[#D4AF5E] shadow-xl hover:shadow-[#D4AF5E]/40 transition-all flex items-center gap-2 cursor-pointer ring-2 ring-[#D4AF5E]/30 active:scale-95"
              title="Open Customer Order Status Dashboard (Approved / Rejected)"
            >
              <ShoppingBag className="w-4 h-4 text-[#0D1B14]" />
              <span className="font-extrabold tracking-wide">Track Orders</span>
              <span className="w-2 h-2 rounded-full bg-[#0D1B14] animate-ping" />
            </button>
          )}

          <button
            onClick={() => onNavigate('booking')}
            className="relative bg-[#142A1F] hover:bg-[#1C3A2B] text-[#D4AF5E] font-mono-ledger font-bold text-xs uppercase px-3.5 py-2.5 rounded border border-[#B8923D]/50 shadow transition-all flex items-center gap-2 cursor-pointer"
            title="View Selected Order Cart"
          >
            <ShoppingCart className="w-4 h-4 text-[#D4AF5E]" />
            <span className="hidden sm:inline">Cart</span>
            {cartCount > 0 ? (
              <span className="bg-[#6B1E2B] text-[#F3EFE4] font-bold text-[10px] px-1.5 py-0.2 rounded-full border border-[#B8923D] animate-pulse">
                {cartCount}
              </span>
            ) : (
              <span className="text-[#F3EFE4]/40 text-[10px]">(0)</span>
            )}
          </button>

          <button
            onClick={() => onNavigate('booking')}
            className="bg-gradient-to-r from-[#B8923D] to-[#D4AF5E] hover:from-[#D4AF5E] hover:to-[#B8923D] text-[#0D1B14] font-mono-ledger font-bold text-xs uppercase tracking-wider px-4 py-2.5 rounded border border-[#F3EFE4]/30 shadow-lg hover:shadow-[#B8923D]/20 transition-all flex items-center gap-2 active:scale-95 cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-[#0D1B14]" />
            <span>Book Now</span>
          </button>
        </div>
      </div>
    </header>
  );
};
