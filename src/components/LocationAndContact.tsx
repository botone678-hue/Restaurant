import React from 'react';
import { MapPin, Phone, Mail, Clock, MessageSquare, Compass, Navigation, Building2 } from 'lucide-react';
import { BUSINESS_INFO } from '../data/initialData';

export const LocationAndContact: React.FC = () => {
  return (
    <section id="location-section" className="py-20 bg-[#0D1B14] relative border-b border-[#B8923D]/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-[#142A1F] border border-[#B8923D]/30 font-mono-ledger text-xs text-[#D4AF5E] uppercase tracking-widest mb-3">
            <Compass className="w-3.5 h-3.5 text-[#B8923D]" />
            <span>PRIME HIGHLAND LOCATION</span>
          </div>

          <h2 className="font-serif-display text-3xl sm:text-4xl font-extrabold text-[#F3EFE4] tracking-tight">
            Find Us in Annex, Eldoret
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#F3EFE4]/80 font-sans">
            Conveniently situated along the Eldoret - Nakuru Highway in Annex, near Moi University Annex Campus and Eldoret Town.
          </p>
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          
          {/* Left Details Box */}
          <div className="lg:col-span-5 bg-[#142A1F] rounded-lg p-6 sm:p-8 border border-[#B8923D]/40 shadow-2xl flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 border-b-2 border-dashed border-[#B8923D]/30 mb-6 font-mono-ledger text-xs">
                <span className="text-[#B8923D] font-bold">ADDRESS & CONTACT</span>
                <span className="bg-[#0D1B14] text-[#D4AF5E] px-2 py-0.5 rounded border border-[#B8923D]/30">
                  ELDORET ANNEX
                </span>
              </div>

              {/* Business Info Cards */}
              <div className="space-y-5">
                
                <div className="flex items-start gap-3.5 p-3 rounded bg-[#0D1B14]/80 border border-[#B8923D]/20">
                  <MapPin className="w-5 h-5 text-[#D4AF5E] shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-mono-ledger font-bold text-xs text-[#B8923D] uppercase">Physical Address</h4>
                    <p className="text-xs text-[#F3EFE4] mt-0.5">{BUSINESS_INFO.address}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 p-3 rounded bg-[#0D1B14]/80 border border-[#B8923D]/20">
                  <Mail className="w-5 h-5 text-[#D4AF5E] shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-mono-ledger font-bold text-xs text-[#B8923D] uppercase">Email Enquiries</h4>
                    <a href={`mailto:${BUSINESS_INFO.email}`} className="text-xs text-[#F3EFE4] hover:text-[#D4AF5E] transition-colors mt-0.5 block">
                      {BUSINESS_INFO.email}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 p-3 rounded bg-[#0D1B14]/80 border border-[#B8923D]/20">
                  <Phone className="w-5 h-5 text-[#D4AF5E] shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-mono-ledger font-bold text-xs text-[#B8923D] uppercase">Phone / M-Pesa Line</h4>
                    <a href={`tel:${BUSINESS_INFO.phone}`} className="text-xs text-[#F3EFE4] hover:text-[#D4AF5E] transition-colors mt-0.5 block font-bold">
                      {BUSINESS_INFO.phone}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 p-3 rounded bg-[#0D1B14]/80 border border-[#B8923D]/20">
                  <MessageSquare className="w-5 h-5 text-[#D4AF5E] shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-mono-ledger font-bold text-xs text-[#B8923D] uppercase">WhatsApp Reservations</h4>
                    <a 
                      href={`https://wa.me/${BUSINESS_INFO.whatsapp.replace(/[^0-9]/g, '')}`} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-xs text-[#D4AF5E] hover:underline mt-0.5 block font-bold"
                    >
                      Chat with Supreme Front Desk
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 p-3 rounded bg-[#0D1B14]/80 border border-[#B8923D]/20">
                  <Clock className="w-5 h-5 text-[#D4AF5E] shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-mono-ledger font-bold text-xs text-[#B8923D] uppercase">Operating Hours</h4>
                    <p className="text-xs text-[#F3EFE4] mt-0.5">{BUSINESS_INFO.operatingHours}</p>
                  </div>
                </div>

              </div>
            </div>

            {/* Quick Landmark Distances */}
            <div className="mt-6 pt-4 border-t border-[#B8923D]/30 grid grid-cols-3 gap-2 text-center font-mono-ledger text-[10px]">
              <div className="bg-[#0D1B14] p-2 rounded border border-[#B8923D]/20">
                <span className="block text-[#D4AF5E] font-bold">2 MINS</span>
                <span className="text-[#F3EFE4]/70">Moi Univ Annex</span>
              </div>
              <div className="bg-[#0D1B14] p-2 rounded border border-[#B8923D]/20">
                <span className="block text-[#D4AF5E] font-bold">8 MINS</span>
                <span className="text-[#F3EFE4]/70">Eldoret CBD</span>
              </div>
              <div className="bg-[#0D1B14] p-2 rounded border border-[#B8923D]/20">
                <span className="block text-[#D4AF5E] font-bold">20 MINS</span>
                <span className="text-[#F3EFE4]/70">Eldoret Airport</span>
              </div>
            </div>

          </div>

          {/* Right Map Display Column */}
          <div className="lg:col-span-7 bg-[#142A1F] rounded-lg p-3 border border-[#B8923D]/40 shadow-2xl flex flex-col justify-between min-h-[400px]">
            <div className="relative w-full h-full rounded border border-[#B8923D]/30 overflow-hidden min-h-[350px]">
              {/* Eldoret Annex Map Frame */}
              <iframe
                title="Supreme Restaurant & Accommodation Map Location Eldoret Annex"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d15955.074558066597!2d35.2936737!3d0.5054363!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x178101a0be5a6431%3A0xb366bbf8fbbeee21!2sAnnex%2C%20Eldoret!5e0!3m2!1sen!2ske!4v1700000000000!5m2!1sen!2ske"
                width="100%"
                height="100%"
                style={{ border: 0, filter: 'contrast(1.05) saturate(1.1)' }}
                allowFullScreen={false}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="w-full h-full min-h-[380px]"
              />
              
              {/* Map Overlay Badge */}
              <div className="absolute top-3 left-3 bg-[#0D1B14]/90 backdrop-blur-md p-3 rounded border border-[#D4AF5E] shadow-lg font-mono-ledger text-xs text-[#F3EFE4] flex items-center gap-2">
                <Navigation className="w-4 h-4 text-[#D4AF5E] animate-pulse" />
                <div>
                  <strong className="block text-[#D4AF5E] font-bold">SUPREME ANNEX ELDORET</strong>
                  <span className="text-[10px] text-[#F3EFE4]/80">Eldoret - Nakuru Highway</span>
                </div>
              </div>
            </div>

            <div className="pt-3 px-2 flex justify-between items-center text-xs font-mono-ledger text-[#B8923D]">
              <span>GPS: 0.5054° N, 35.2937° E</span>
              <a 
                href="https://maps.google.com/?q=Annex+Eldoret+Kenya" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-[#D4AF5E] hover:underline flex items-center gap-1 font-bold"
              >
                <span>Open in Google Maps</span>
                <Navigation className="w-3 h-3" />
              </a>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
};
