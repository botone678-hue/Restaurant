import React from 'react';
import { X, Printer, Download, CheckCircle2, Clock, ShieldCheck, Ticket } from 'lucide-react';
import { Booking } from '../types';
import { generatePDFReceipt } from '../lib/pdfReceipt';
import { BUSINESS_INFO } from '../data/initialData';

interface ReceiptModalProps {
  booking: Booking | null;
  onClose: () => void;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({ booking, onClose }) => {
  if (!booking) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = () => {
    generatePDFReceipt(booking);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-md bg-[#0D1B14] rounded-lg border-2 border-[#D4AF5E] shadow-2xl overflow-hidden my-8">
        
        {/* Modal Top Header Bar */}
        <div className="bg-[#142A1F] px-4 py-3 border-b border-[#B8923D]/30 flex items-center justify-between">
          <div className="flex items-center gap-2 font-mono-ledger text-xs text-[#D4AF5E] font-bold">
            <Ticket className="w-4 h-4 text-[#B8923D]" />
            <span>OFFICIAL RECEIPT STUB</span>
          </div>
          <button
            onClick={onClose}
            className="text-[#F3EFE4]/60 hover:text-[#F3EFE4] p-1 rounded hover:bg-[#0D1B14] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Printable Ticket Stub Frame */}
        <div className="p-6 font-mono-ledger text-xs text-[#F3EFE4] space-y-4 printable-area">
          
          {/* Ticket Header */}
          <div className="text-center pb-4 border-b-2 border-dashed border-[#B8923D]/40">
            <h2 className="font-serif-display font-bold text-xl text-[#F3EFE4] tracking-tight">
              SUPREME RESTAURANT
            </h2>
            <div className="text-xs text-[#D4AF5E] font-bold">& ACCOMMODATION</div>
            <div className="text-[10px] text-[#F3EFE4]/70 mt-1">{BUSINESS_INFO.location}</div>
            <div className="text-[10px] text-[#B8923D]">{BUSINESS_INFO.email}</div>
          </div>

          {/* Status Badge */}
          <div className="text-center py-2 bg-[#142A1F] rounded border border-[#B8923D]/30">
            <div className="text-[10px] text-[#B8923D] uppercase tracking-widest">TRANSACTION STATUS</div>
            <div className="text-sm font-bold text-[#D4AF5E] mt-0.5 uppercase">
              {booking.status === 'paid' && 'VERIFIED & PAID'}
              {booking.status === 'pending_verification' && 'PENDING VERIFICATION'}
              {booking.status === 'pending' && 'PAY LATER RESERVATION'}
              {booking.status === 'cancelled' && 'CANCELLED'}
            </div>
          </div>

          {/* Reference & Time */}
          <div className="space-y-1.5 border-b border-[#B8923D]/20 pb-3 text-[11px]">
            <div className="flex justify-between">
              <span className="text-[#B8923D]">RECEIPT REF:</span>
              <span className="font-bold text-[#D4AF5E]">{booking.referenceCode}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#B8923D]">DATE CREATED:</span>
              <span>{new Date(booking.createdAt).toLocaleString()}</span>
            </div>
          </div>

          {/* Customer Details */}
          <div className="space-y-1.5 border-b border-[#B8923D]/20 pb-3 text-[11px]">
            <div className="flex justify-between">
              <span className="text-[#B8923D]">GUEST NAME:</span>
              <span className="font-bold">{booking.guestName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#B8923D]">PHONE:</span>
              <span>{booking.phone}</span>
            </div>
          </div>

          {/* Reservation Breakdown */}
          <div className="bg-[#142A1F] p-3 rounded border border-[#B8923D]/20 space-y-1 text-[11px]">
            <div className="text-[#B8923D] font-bold text-[10px] uppercase">RESERVATION / ORDER</div>
            <div className="text-[#F3EFE4] font-bold">{booking.itemTitle}</div>
            <div className="text-[10px] text-[#F3EFE4]/70">Date: {booking.date} @ {booking.time}</div>
          </div>

          {/* Payment Summary */}
          <div className="space-y-1.5 border-b border-[#B8923D]/20 pb-3 text-[11px]">
            <div className="flex justify-between">
              <span className="text-[#B8923D]">METHOD:</span>
              <span className="uppercase">{booking.paymentMethod.replace('_', ' ')}</span>
            </div>
            {booking.mpesaCode && (
              <div className="flex justify-between">
                <span className="text-[#B8923D]">M-PESA CODE:</span>
                <span className="font-bold text-[#F3EFE4] underline">{booking.mpesaCode}</span>
              </div>
            )}
            {booking.verifiedBy && (
              <div className="flex justify-between text-[10px] text-[#5B6B4F]">
                <span>VERIFIED BY:</span>
                <span>{booking.verifiedBy}</span>
              </div>
            )}
            <div className="flex justify-between text-sm font-bold text-[#F3EFE4] pt-2 border-t border-[#B8923D]/20">
              <span className="text-[#B8923D]">TOTAL AMOUNT:</span>
              <span className="text-[#D4AF5E] text-base">KES {booking.amountKES.toLocaleString()}</span>
            </div>
          </div>

          {/* Official Stamp Box */}
          <div className="border border-[#B8923D]/40 rounded p-2 text-center text-[10px] text-[#D4AF5E] bg-[#142A1F]/50">
            ★ OFFICIAL STAMP &bull; SUPREME ANNEX ELDORET ★
          </div>

        </div>

        {/* Action Controls Footer */}
        <div className="bg-[#142A1F] px-4 py-3 border-t border-[#B8923D]/30 flex flex-wrap gap-2 justify-between items-center">
          <button
            onClick={handlePrint}
            className="px-3 py-2 bg-[#0D1B14] hover:bg-[#0D1B14]/80 text-[#F3EFE4] font-mono-ledger text-xs rounded border border-[#B8923D]/30 flex items-center gap-1.5"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print</span>
          </button>

          <button
            onClick={handleDownloadPDF}
            className="px-4 py-2 bg-[#B8923D] hover:bg-[#D4AF5E] text-[#0D1B14] font-mono-ledger font-bold text-xs rounded border border-[#D4AF5E] flex items-center gap-1.5 shadow"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download PDF Receipt</span>
          </button>
        </div>

      </div>
    </div>
  );
};
