import React, { useState } from 'react';
import { BedDouble, Check, Users, Sparkles, Flame, Waves, Calendar, Shield, ArrowRight } from 'lucide-react';
import { RoomType, ResortActivity } from '../types';
import { RESORT_ACTIVITIES } from '../data/initialData';

interface AccommodationAndActivitiesProps {
  rooms: RoomType[];
  onSelectRoomToBook: (room: RoomType) => void;
  onSelectActivityToBook: (act: ResortActivity) => void;
  onAddToCart?: (item: RoomType | ResortActivity) => void;
}

export const AccommodationAndActivities: React.FC<AccommodationAndActivitiesProps> = ({
  rooms,
  onSelectRoomToBook,
  onSelectActivityToBook,
  onAddToCart,
}) => {
  const [activeTab, setActiveTab] = useState<'rooms' | 'activities'>('rooms');

  return (
    <section id="accommodation-section" className="py-20 bg-[#0D1B14] relative border-b border-[#B8923D]/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-[#142A1F] border border-[#B8923D]/30 font-mono-ledger text-xs text-[#D4AF5E] uppercase tracking-widest mb-3">
            <BedDouble className="w-3.5 h-3.5 text-[#B8923D]" />
            <span>ANNEX LODGING & RESORT RECREATION</span>
          </div>

          <h2 className="font-serif-display text-3xl sm:text-4xl font-extrabold text-[#F3EFE4] tracking-tight">
            Accommodation & Resort Activities
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#F3EFE4]/75 font-sans">
            Stay in our luxury guest suites or enjoy meat roasting, fun gym, heated swimming pools, event hosting, and therapy spa in Annex, Eldoret.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex justify-center mb-12">
          <div className="bg-[#142A1F] p-1.5 rounded-lg border border-[#B8923D]/40 inline-flex gap-2 font-mono-ledger text-xs uppercase tracking-wider">
            <button
              onClick={() => setActiveTab('rooms')}
              className={`px-6 py-2.5 rounded-md transition-all flex items-center gap-2 font-bold ${
                activeTab === 'rooms'
                  ? 'bg-[#B8923D] text-[#0D1B14] shadow-md'
                  : 'text-[#F3EFE4]/80 hover:text-[#F3EFE4]'
              }`}
            >
              <BedDouble className="w-4 h-4" />
              <span>Guest Suites ({rooms.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('activities')}
              className={`px-6 py-2.5 rounded-md transition-all flex items-center gap-2 font-bold ${
                activeTab === 'activities'
                  ? 'bg-[#B8923D] text-[#0D1B14] shadow-md'
                  : 'text-[#F3EFE4]/80 hover:text-[#F3EFE4]'
              }`}
            >
              <Flame className="w-4 h-4" />
              <span>Activities & Spa ({RESORT_ACTIVITIES.length})</span>
            </button>
          </div>
        </div>

        {/* Rooms Tab Grid */}
        {activeTab === 'rooms' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {rooms.map((room) => (
              <div
                key={room.id}
                className="ticket-stub bg-[#142A1F] rounded-lg p-6 border border-[#B8923D]/40 flex flex-col justify-between hover:border-[#D4AF5E] transition-all shadow-2xl group hover:-translate-y-1"
              >
                <div>
                  {/* Ledger Ticket Header */}
                  <div className="flex items-center justify-between pb-3 border-b-2 border-dashed border-[#B8923D]/30 mb-4 font-mono-ledger text-xs">
                    <span className="text-[#B8923D] font-bold">{room.code}</span>
                    <span className="bg-[#0D1B14] text-[#D4AF5E] px-2.5 py-0.5 rounded border border-[#B8923D]/30 font-bold uppercase">
                      {room.type} Suite
                    </span>
                  </div>

                  {/* Room Image */}
                  <div className="relative rounded overflow-hidden aspect-[16/10] mb-5 border border-[#B8923D]/20">
                    <img
                      src={room.image}
                      alt={room.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0D1B14]/90 via-transparent to-transparent" />
                    
                    {/* Capacity Badge */}
                    <div className="absolute top-3 right-3 bg-[#0D1B14]/80 backdrop-blur-md px-2.5 py-1 rounded text-[11px] font-mono-ledger text-[#F3EFE4] flex items-center gap-1 border border-[#B8923D]/30">
                      <Users className="w-3.5 h-3.5 text-[#D4AF5E]" />
                      <span>Max {room.capacity} Guests</span>
                    </div>

                    {/* Price Banner */}
                    <div className="absolute bottom-3 left-3 bg-[#6B1E2B] text-[#F3EFE4] font-mono-ledger font-bold text-sm px-3 py-1 rounded border border-[#B8923D]">
                      KES {room.pricePerNightKES.toLocaleString()} / Night
                    </div>
                  </div>

                  <h3 className="font-serif-display font-bold text-2xl text-[#F3EFE4] mb-2 group-hover:text-[#D4AF5E] transition-colors">
                    {room.title}
                  </h3>

                  <p className="text-xs text-[#F3EFE4]/80 mb-5 leading-relaxed font-sans">
                    {room.description}
                  </p>

                  {/* Amenities List */}
                  <div className="space-y-2 mb-6">
                    <div className="font-mono-ledger text-[11px] text-[#B8923D] uppercase tracking-wider">
                      Included Amenities:
                    </div>
                    <ul className="grid grid-cols-2 gap-1.5 text-xs text-[#F3EFE4]/90">
                      {room.amenities.map((amenity, idx) => (
                        <li key={idx} className="flex items-center gap-1.5">
                          <Check className="w-3.5 h-3.5 text-[#D4AF5E] shrink-0" />
                          <span className="truncate">{amenity}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                </div>

                {/* Footer Reserve Action */}
                <div className="pt-4 border-t border-[#B8923D]/20 flex items-center justify-between">
                  <div className="font-mono-ledger text-[11px] text-[#B8923D]">
                    24/7 Check-in Available
                  </div>

                  <button
                    onClick={() => onSelectRoomToBook(room)}
                    className="bg-[#B8923D] hover:bg-[#D4AF5E] text-[#0D1B14] font-mono-ledger font-bold text-xs uppercase px-4 py-2.5 rounded transition-all flex items-center gap-1.5 border border-[#D4AF5E]"
                  >
                    <span>Book Suite</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

              </div>
            ))}
          </div>
        )}

        {/* Activities Tab Grid */}
        {activeTab === 'activities' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {RESORT_ACTIVITIES.map((act) => (
              <div
                key={act.id}
                className="ticket-stub bg-[#142A1F] rounded-lg p-5 border border-[#B8923D]/30 hover:border-[#D4AF5E] transition-all flex flex-col justify-between shadow-xl group hover:-translate-y-1"
              >
                <div>
                  {/* Ticket Header */}
                  <div className="flex items-center justify-between pb-3 border-b-2 border-dashed border-[#B8923D]/30 mb-4 font-mono-ledger text-xs">
                    <span className="text-[#D4AF5E] font-bold uppercase">{act.badge}</span>
                    <span className="bg-[#6B1E2B] text-[#F3EFE4] text-[10px] px-2 py-0.5 rounded uppercase font-bold border border-[#B8923D]/30">
                      ANNEX RESORT
                    </span>
                  </div>

                  {/* Image */}
                  <div className="relative rounded overflow-hidden aspect-video mb-4 border border-[#B8923D]/20">
                    <img
                      src={act.image}
                      alt={act.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0D1B14]/80 via-transparent to-transparent" />
                  </div>

                  <h3 className="font-serif-display font-bold text-xl text-[#F3EFE4] mb-2 group-hover:text-[#D4AF5E] transition-colors">
                    {act.title}
                  </h3>

                  <p className="text-xs text-[#F3EFE4]/80 mb-4 leading-relaxed">
                    {act.description}
                  </p>

                  <div className="bg-[#0D1B14] p-2.5 rounded border border-[#B8923D]/20 font-mono-ledger text-xs text-[#D4AF5E] mb-4">
                    Rates: {act.priceLabel}
                  </div>
                </div>

                {/* Footer Reserve Action */}
                <div className="pt-3 border-t border-[#B8923D]/20 flex items-center justify-between">
                  <span className="font-mono-ledger text-[11px] text-[#B8923D]">
                    On-Site Annex Facility
                  </span>

                  <button
                    onClick={() => onSelectActivityToBook(act)}
                    className="bg-[#B8923D] hover:bg-[#D4AF5E] text-[#0D1B14] font-mono-ledger font-bold text-xs uppercase px-3.5 py-2 rounded transition-all flex items-center gap-1 border border-[#D4AF5E]"
                  >
                    <span>Reserve Pass</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

              </div>
            ))}
          </div>
        )}

      </div>
    </section>
  );
};
