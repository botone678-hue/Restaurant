import React from 'react';
import { MapPin, Shield, Utensils, BedDouble, Flame, Waves, Sparkles, CheckCircle2, ShoppingBag } from 'lucide-react';
import { BUSINESS_INFO } from '../data/initialData';

interface HeroProps {
  onReserveTable: () => void;
  onBookRoom: () => void;
  onOpenCustomerDashboard?: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onReserveTable, onBookRoom, onOpenCustomerDashboard }) => {
  return (
    <section className="relative overflow-hidden bg-[#0D1B14] py-16 lg:py-24 border-b border-[#B8923D]/30">
      {/* Background Decorative Grid Overlay */}
      <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#B8923D_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none" />
      
      {/* Ambient Lighting Gradients */}
      <div className="absolute -top-32 -left-32 w-96 h-96 bg-[#142A1F] rounded-full blur-3xl opacity-60 pointer-events-none" />
      <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-[#6B1E2B] rounded-full blur-3xl opacity-30 pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Hero Content */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Location Tag Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#142A1F] border border-[#B8923D]/40 shadow-inner">
              <MapPin className="w-4 h-4 text-[#D4AF5E] animate-bounce" />
              <span className="font-mono-ledger text-xs uppercase tracking-widest text-[#F3EFE4]">
                {BUSINESS_INFO.location}
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF5E]" />
              <span className="font-mono-ledger text-[11px] text-[#B8923D]">
                Premier Dining & Lodging
              </span>
            </div>

            {/* Main Headline */}
            <h1 className="font-serif-display text-4xl sm:text-5xl lg:text-6xl font-extrabold text-[#F3EFE4] leading-[1.1] tracking-tight">
              Supreme Experience in <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#D4AF5E] via-[#B8923D] to-[#F3EFE4]">
                Eldoret, Kenya
              </span>
            </h1>

            {/* Description Paragraph */}
            <p className="text-[#F3EFE4]/80 text-base sm:text-lg leading-relaxed max-w-2xl font-sans">
              Welcome to Annex’s finest sanctuary of authentic Kenyan Nyama Choma, charcoal-grilled delicacies, luxurious guest suites, heated swimming pools, fun fitness gym, therapy spa, and lush garden event lawns.
            </p>

            {/* CTAs & Ticket-Stub Buttons */}
            <div className="pt-2 flex flex-wrap items-center gap-3.5">
              <button
                onClick={onReserveTable}
                className="bg-[#B8923D] hover:bg-[#D4AF5E] text-[#0D1B14] font-mono-ledger font-bold text-sm uppercase tracking-wider px-5 py-3.5 rounded border border-[#D4AF5E] shadow-xl hover:shadow-[#B8923D]/30 transition-all flex items-center gap-2 group active:scale-95 cursor-pointer"
              >
                <Utensils className="w-4 h-4 text-[#0D1B14] group-hover:rotate-12 transition-transform" />
                <span>Reserve a Table</span>
              </button>

              <button
                onClick={onBookRoom}
                className="bg-[#142A1F] hover:bg-[#0D1B14] text-[#F3EFE4] font-mono-ledger font-bold text-sm uppercase tracking-wider px-5 py-3.5 rounded border border-[#B8923D]/50 hover:border-[#D4AF5E] transition-all flex items-center gap-2 active:scale-95 cursor-pointer"
              >
                <BedDouble className="w-4 h-4 text-[#D4AF5E]" />
                <span>Book a Room</span>
              </button>

              {onOpenCustomerDashboard && (
                <button
                  onClick={onOpenCustomerDashboard}
                  className="bg-gradient-to-r from-[#B8923D] via-[#D4AF5E] to-[#B8923D] hover:brightness-110 text-[#0D1B14] font-mono-ledger font-extrabold text-sm uppercase tracking-wider px-5 py-3.5 rounded-lg border-2 border-[#F3EFE4] shadow-2xl hover:shadow-[#D4AF5E]/50 transition-all flex items-center gap-2 active:scale-95 cursor-pointer animate-pulse"
                >
                  <ShoppingBag className="w-4 h-4 text-[#0D1B14]" />
                  <span>⚡ Track Order Status</span>
                </button>
              )}
            </div>

            {/* Quick Highlights Ledger Ribbon */}
            <div className="pt-6 border-t border-[#B8923D]/20 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-mono-ledger text-[#F3EFE4]/80">
              <div className="flex items-center gap-2 bg-[#142A1F]/60 p-2.5 rounded border border-[#B8923D]/20">
                <Flame className="w-4 h-4 text-[#D4AF5E] shrink-0" />
                <span>Nyama Choma Pit</span>
              </div>

              <div className="flex items-center gap-2 bg-[#142A1F]/60 p-2.5 rounded border border-[#B8923D]/20">
                <Waves className="w-4 h-4 text-[#D4AF5E] shrink-0" />
                <span>Swimming Pool</span>
              </div>

              <div className="flex items-center gap-2 bg-[#142A1F]/60 p-2.5 rounded border border-[#B8923D]/20">
                <Sparkles className="w-4 h-4 text-[#D4AF5E] shrink-0" />
                <span>Therapy Spa</span>
              </div>

              <div className="flex items-center gap-2 bg-[#142A1F]/60 p-2.5 rounded border border-[#B8923D]/20">
                <CheckCircle2 className="w-4 h-4 text-[#D4AF5E] shrink-0" />
                <span>Event Hosting</span>
              </div>
            </div>

          </div>

          {/* Right Hero Feature Stub Card */}
          <div className="lg:col-span-5">
            <div className="ticket-stub bg-[#142A1F] p-6 rounded-lg shadow-2xl relative border border-[#B8923D]/40">
              
              {/* Ticket Top Notch Header */}
              <div className="flex items-center justify-between pb-4 border-b-2 border-dashed border-[#B8923D]/30 mb-4">
                <div className="font-mono-ledger text-xs uppercase tracking-widest text-[#B8923D]">
                  TICKET NO. #SUP-ANNEX-01
                </div>
                <div className="status-stamp text-[#D4AF5E] text-[10px] bg-[#0D1B14]">
                  ANNEX ELDORET
                </div>
              </div>

              {/* Main Visual Image Banner */}
              <div className="relative rounded-md overflow-hidden aspect-video border border-[#B8923D]/30 mb-4">
                <img
                  src="https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&q=80&w=800"
                  alt="Supreme Nyama Choma & Dining"
                  className="w-full h-full object-cover transform hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0D1B14] via-transparent to-transparent opacity-80" />
                <div className="absolute bottom-3 left-3 right-3 flex justify-between items-end">
                  <span className="font-serif-display font-bold text-lg text-[#F3EFE4]">
                    Signature Goat Nyama Choma
                  </span>
                  <span className="font-mono-ledger bg-[#6B1E2B] text-[#F3EFE4] text-xs px-2.5 py-1 rounded font-bold border border-[#B8923D]">
                    KES 1,800
                  </span>
                </div>
              </div>

              {/* Ticket Ledger Specifications */}
              <div className="space-y-2.5 text-xs font-mono-ledger text-[#F3EFE4]/90 border-t border-b border-[#B8923D]/20 py-3 my-3">
                <div className="flex justify-between">
                  <span className="text-[#B8923D]">LOCATION:</span>
                  <span>Annex, Eldoret - Nakuru Highway</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#B8923D]">ROOMS:</span>
                  <span>Standard / Deluxe / Executive Suites</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#B8923D]">PAYMENT:</span>
                  <span>M-Pesa Till {BUSINESS_INFO.mpesaTill} & Paybill {BUSINESS_INFO.mpesaPaybill}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#B8923D]">VERIFICATION:</span>
                  <span className="text-[#D4AF5E] font-bold">Manual Admin Code Check</span>
                </div>
              </div>

              {/* Ticket Footer Action */}
              <div className="pt-2 flex items-center justify-between text-[11px] font-mono-ledger text-[#F3EFE4]/60">
                <span>Hold 24 hrs for Pay Later</span>
                <span className="text-[#D4AF5E]">Instant M-Pesa Verification</span>
              </div>

            </div>
          </div>

        </div>
      </div>
    </section>
  );
};
