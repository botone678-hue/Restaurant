import React from 'react';
import { MapPin, Phone, Mail, ShieldCheck, Heart } from 'lucide-react';
import { BUSINESS_INFO } from '../data/initialData';

interface FooterProps {
  onNavigate: (sectionId: string) => void;
  onOpenAdmin: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, onOpenAdmin }) => {
  return (
    <footer className="bg-[#0D1B14] border-t-2 border-dashed border-[#B8923D]/40 pt-12 pb-8 relative text-xs font-mono-ledger text-[#F3EFE4]/70">
      
      {/* Ticket Perforation Top Notches */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 border-b border-[#B8923D]/20">
          
          {/* Brand Info */}
          <div className="space-y-3 md:col-span-1">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded bg-[#B8923D] flex items-center justify-center text-[#0D1B14] font-serif-display font-bold text-lg">
                S
              </div>
              <span className="font-serif-display font-bold text-base text-[#F3EFE4] tracking-tight">
                SUPREME
              </span>
            </div>
            <p className="text-[11px] text-[#F3EFE4]/60 leading-relaxed font-sans">
              Annex Eldoret’s premier restaurant & lodging sanctuary. Renowned for authentic goat Nyama Choma, luxury guest suites, swimming pool, and event lawns.
            </p>
            <div className="text-[11px] text-[#D4AF5E]">
              Location: {BUSINESS_INFO.location}
            </div>
          </div>

          {/* Navigation Links */}
          <div className="space-y-2">
            <h4 className="font-bold text-[#D4AF5E] uppercase tracking-wider text-xs">Quick Links</h4>
            <ul className="space-y-1.5 text-[11px]">
              <li>
                <button onClick={() => onNavigate('hero')} className="hover:text-[#D4AF5E] transition-colors">
                  Home & Overview
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('dishes')} className="hover:text-[#D4AF5E] transition-colors">
                  Signature Menu & Nyama Choma
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('accommodation')} className="hover:text-[#D4AF5E] transition-colors">
                  Guest Suites & Swimming Pool
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('booking')} className="hover:text-[#D4AF5E] transition-colors">
                  Book Table or Room (M-Pesa)
                </button>
              </li>
            </ul>
          </div>

          {/* Business Info */}
          <div className="space-y-2">
            <h4 className="font-bold text-[#D4AF5E] uppercase tracking-wider text-xs">M-Pesa & Payment</h4>
            <div className="space-y-1 text-[11px]">
              <div>Buy Goods Till: <strong className="text-[#F3EFE4]">{BUSINESS_INFO.mpesaTill}</strong></div>
              <div>Paybill: <strong className="text-[#F3EFE4]">{BUSINESS_INFO.mpesaPaybill}</strong></div>
              <div>Account: <strong className="text-[#F3EFE4]">{BUSINESS_INFO.mpesaAccount}</strong></div>
              <div className="text-[#B8923D] text-[10px] pt-1">
                Name: {BUSINESS_INFO.tillName}
              </div>
            </div>
          </div>

          {/* Admin Access Box */}
          <div className="space-y-3 bg-[#142A1F] p-4 rounded border border-[#B8923D]/30">
            <h4 className="font-bold text-[#D4AF5E] uppercase tracking-wider text-xs flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#B8923D]" />
              <span>Admin Management</span>
            </h4>
            <p className="text-[10px] text-[#F3EFE4]/70 leading-normal">
              Strictly admin-only portal for live M-Pesa payment verification & PDF receipts generation.
            </p>
            <button
              onClick={onOpenAdmin}
              className="w-full bg-[#6B1E2B] hover:bg-[#6B1E2B]/80 text-[#F3EFE4] font-bold text-xs py-2 px-3 rounded border border-[#B8923D]/40 transition-colors flex items-center justify-center gap-1.5"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Open Admin Dashboard</span>
            </button>
          </div>

        </div>

        {/* Bottom Credits */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-[11px] text-[#F3EFE4]/50 gap-2">
          <div>
            &copy; {new Date().getFullYear()} Supreme Restaurant and Accommodation. All rights reserved.
          </div>
          <div className="flex items-center gap-1">
            <span>Crafted for Annex Eldoret, Kenya</span>
            <Heart className="w-3 h-3 text-[#6B1E2B] fill-current" />
          </div>
        </div>

      </div>
    </footer>
  );
};
