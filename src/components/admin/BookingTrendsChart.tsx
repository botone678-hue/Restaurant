import React, { useState, useMemo } from 'react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend 
} from 'recharts';
import { 
  TrendingUp, 
  BarChart3, 
  Calendar, 
  Users, 
  DollarSign, 
  Flame, 
  Award, 
  Utensils, 
  Bed, 
  Sparkles,
  Info
} from 'lucide-react';
import { Booking } from '../../types';

interface BookingTrendsChartProps {
  bookings: Booking[];
}

export const BookingTrendsChart: React.FC<BookingTrendsChartProps> = ({ bookings }) => {
  const [metricType, setMetricType] = useState<'volume' | 'revenue'>('volume');
  const [chartStyle, setChartStyle] = useState<'area' | 'bar'>('area');

  // Compute last 7 days array [D-6, D-5, D-4, D-3, D-2, D-1, Today]
  const last7DaysData = useMemo(() => {
    const days: { 
      rawDate: string; 
      formattedDate: string; 
      dayName: string;
      totalBookings: number;
      roomsCount: number;
      tablesCount: number;
      eventsCount: number;
      paidRevenueKES: number;
      totalRevenueKES: number;
    }[] = [];

    const today = new Date();

    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const isoDate = d.toISOString().split('T')[0]; // YYYY-MM-DD
      
      const dayName = d.toLocaleDateString('en-US', { weekday: 'short' });
      const formattedDate = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

      // Match bookings created on this date OR reserved for this date
      const dayBookings = bookings.filter((b) => {
        const createdDate = b.createdAt ? b.createdAt.split('T')[0] : '';
        const reservationDate = b.date || '';
        return createdDate === isoDate || reservationDate === isoDate;
      });

      const roomsCount = dayBookings.filter((b) => b.bookingType === 'room').length;
      const tablesCount = dayBookings.filter((b) => b.bookingType === 'table' || b.bookingType === 'dish').length;
      const eventsCount = dayBookings.filter((b) => b.bookingType === 'event' || b.bookingType === 'spa' || (b.bookingType as string) === 'activity').length;
      const totalBookings = dayBookings.length;

      const paidRevenueKES = dayBookings
        .filter((b) => b.status === 'paid')
        .reduce((sum, b) => sum + b.amountKES, 0);

      const totalRevenueKES = dayBookings
        .reduce((sum, b) => sum + b.amountKES, 0);

      days.push({
        rawDate: isoDate,
        formattedDate,
        dayName: `${dayName} (${formattedDate})`,
        totalBookings,
        roomsCount,
        tablesCount,
        eventsCount,
        paidRevenueKES,
        totalRevenueKES,
      });
    }

    return days;
  }, [bookings]);

  // Overall 7-Day Stats Calculation
  const total7DayBookings = useMemo(() => {
    return last7DaysData.reduce((acc, curr) => acc + curr.totalBookings, 0);
  }, [last7DaysData]);

  const total7DayRevenue = useMemo(() => {
    return last7DaysData.reduce((acc, curr) => acc + curr.paidRevenueKES, 0);
  }, [last7DaysData]);

  const peakDay = useMemo(() => {
    if (last7DaysData.length === 0) return { dayName: 'N/A', count: 0 };
    return last7DaysData.reduce((max, curr) => (curr.totalBookings > max.count ? { dayName: curr.dayName, count: curr.totalBookings } : max), { dayName: last7DaysData[0].dayName, count: last7DaysData[0].totalBookings });
  }, [last7DaysData]);

  const categoryBreakdown = useMemo(() => {
    const rooms = last7DaysData.reduce((sum, d) => sum + d.roomsCount, 0);
    const tables = last7DaysData.reduce((sum, d) => sum + d.tablesCount, 0);
    const events = last7DaysData.reduce((sum, d) => sum + d.eventsCount, 0);

    let busiest = 'Accommodation';
    let busiestCount = rooms;
    if (tables > busiestCount) {
      busiest = 'Dining & Tables';
      busiestCount = tables;
    }
    if (events > busiestCount) {
      busiest = 'Events & Lawn';
      busiestCount = events;
    }

    return { rooms, tables, events, busiest };
  }, [last7DaysData]);

  // Custom Dark Mode Tooltip for Recharts
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[#0D1B14] border border-[#B8923D] p-3 rounded-lg shadow-2xl text-xs space-y-1.5 font-mono-ledger z-50">
          <p className="font-bold text-[#D4AF5E] border-b border-[#B8923D]/30 pb-1 mb-1">
            📅 {label}
          </p>
          {payload.map((entry: any, index: number) => (
            <div key={`item-${index}`} className="flex justify-between items-center gap-4 text-[#F3EFE4]">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: entry.color }} />
                <span className="text-[#F3EFE4]/80">{entry.name}:</span>
              </span>
              <span className="font-bold text-[#D4AF5E]">
                {metricType === 'revenue' 
                  ? `KES ${Number(entry.value).toLocaleString()}` 
                  : `${entry.value} ${entry.value === 1 ? 'booking' : 'bookings'}`}
              </span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-[#142A1F] rounded-lg border border-[#B8923D]/40 shadow-2xl p-6 space-y-6">
      
      {/* Chart Header & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#B8923D]/20 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-[#D4AF5E]" />
            <h2 className="font-serif-display font-bold text-xl text-[#F3EFE4]">
              7-Day Booking Trends & Traffic Analytics
            </h2>
          </div>
          <p className="text-xs text-[#F3EFE4]/70 mt-1">
            Analyzing reservation velocity, daily customer traffic, and service category demand over the last 7 days.
          </p>
        </div>

        {/* Metric & Chart Type Toggles */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          
          {/* Metric Selector */}
          <div className="bg-[#0D1B14] p-1 rounded-md border border-[#B8923D]/30 flex items-center gap-1">
            <button
              onClick={() => setMetricType('volume')}
              className={`px-3 py-1 rounded transition-all flex items-center gap-1 font-bold ${
                metricType === 'volume'
                  ? 'bg-[#B8923D] text-[#0D1B14] shadow'
                  : 'text-[#F3EFE4]/70 hover:text-[#F3EFE4]'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Booking Volume</span>
            </button>
            <button
              onClick={() => setMetricType('revenue')}
              className={`px-3 py-1 rounded transition-all flex items-center gap-1 font-bold ${
                metricType === 'revenue'
                  ? 'bg-[#5B6B4F] text-[#F3EFE4] shadow'
                  : 'text-[#F3EFE4]/70 hover:text-[#F3EFE4]'
              }`}
            >
              <DollarSign className="w-3.5 h-3.5" />
              <span>Revenue (KES)</span>
            </button>
          </div>

          {/* Chart Style Selector */}
          <div className="bg-[#0D1B14] p-1 rounded-md border border-[#B8923D]/30 flex items-center gap-1">
            <button
              onClick={() => setChartStyle('area')}
              className={`px-2.5 py-1 rounded transition-all ${
                chartStyle === 'area'
                  ? 'bg-[#6B1E2B] text-[#F3EFE4] font-bold'
                  : 'text-[#F3EFE4]/60 hover:text-[#F3EFE4]'
              }`}
              title="Area Gradient View"
            >
              Area
            </button>
            <button
              onClick={() => setChartStyle('bar')}
              className={`px-2.5 py-1 rounded transition-all ${
                chartStyle === 'bar'
                  ? 'bg-[#6B1E2B] text-[#F3EFE4] font-bold'
                  : 'text-[#F3EFE4]/60 hover:text-[#F3EFE4]'
              }`}
              title="Stacked Bar View"
            >
              Bar
            </button>
          </div>

        </div>
      </div>

      {/* 7-Day Performance Quick Summary Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 bg-[#0D1B14]/80 p-4 rounded-lg border border-[#B8923D]/30">
        
        <div className="space-y-1">
          <span className="text-[10px] uppercase text-[#B8923D] font-bold tracking-wider flex items-center gap-1">
            <Calendar className="w-3 h-3" />
            7-Day Reservations
          </span>
          <p className="text-xl font-extrabold text-[#F3EFE4]">
            {total7DayBookings} <span className="text-xs font-normal text-[#F3EFE4]/60">Bookings</span>
          </p>
        </div>

        <div className="space-y-1">
          <span className="text-[10px] uppercase text-[#B8923D] font-bold tracking-wider flex items-center gap-1">
            <Flame className="w-3 h-3 text-[#D4AF5E]" />
            Peak Traffic Day
          </span>
          <p className="text-base font-bold text-[#D4AF5E] truncate">
            {peakDay.dayName}
          </p>
          <p className="text-[10px] text-[#F3EFE4]/60">{peakDay.count} reservations</p>
        </div>

        <div className="space-y-1">
          <span className="text-[10px] uppercase text-[#B8923D] font-bold tracking-wider flex items-center gap-1">
            <DollarSign className="w-3 h-3 text-[#5B6B4F]" />
            Verified 7-Day Revenue
          </span>
          <p className="text-lg font-extrabold text-[#5B6B4F]">
            KES {total7DayRevenue.toLocaleString()}
          </p>
        </div>

        <div className="space-y-1">
          <span className="text-[10px] uppercase text-[#B8923D] font-bold tracking-wider flex items-center gap-1">
            <Award className="w-3 h-3 text-[#B8923D]" />
            Most Popular Service
          </span>
          <p className="text-base font-bold text-[#F3EFE4]">
            {categoryBreakdown.busiest}
          </p>
          <p className="text-[10px] text-[#D4AF5E]">
            {categoryBreakdown.rooms} Rooms | {categoryBreakdown.tables} Tables | {categoryBreakdown.events} Events
          </p>
        </div>

      </div>

      {/* Main Recharts Visualization Canvas */}
      <div className="h-72 w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          {chartStyle === 'area' ? (
            <AreaChart data={last7DaysData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorRooms" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#D4AF5E" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#D4AF5E" stopOpacity={0.05}/>
                </linearGradient>
                <linearGradient id="colorTables" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#5B6B4F" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#5B6B4F" stopOpacity={0.05}/>
                </linearGradient>
                <linearGradient id="colorEvents" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6B1E2B" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#6B1E2B" stopOpacity={0.05}/>
                </linearGradient>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#5B6B4F" stopOpacity={0.9}/>
                  <stop offset="95%" stopColor="#5B6B4F" stopOpacity={0.1}/>
                </linearGradient>
              </defs>

              <CartesianGrid strokeDasharray="3 3" stroke="#B8923D" strokeOpacity={0.15} />
              
              <XAxis 
                dataKey="dayName" 
                tick={{ fill: '#F3EFE4', fontSize: 11, fontFamily: 'IBM Plex Mono' }}
                stroke="#B8923D" strokeOpacity={0.4}
              />
              
              <YAxis 
                tick={{ fill: '#F3EFE4', fontSize: 11, fontFamily: 'IBM Plex Mono' }}
                stroke="#B8923D" strokeOpacity={0.4}
                allowDecimals={false}
              />
              
              <Tooltip content={<CustomTooltip />} />
              <Legend 
                wrapperStyle={{ paddingTop: '10px', fontSize: '11px', color: '#F3EFE4' }}
              />

              {metricType === 'volume' ? (
                <>
                  <Area 
                    type="monotone" 
                    dataKey="roomsCount" 
                    name="Accommodation (Rooms)" 
                    stroke="#D4AF5E" 
                    strokeWidth={2}
                    fillOpacity={1} 
                    fill="url(#colorRooms)" 
                  />
                  <Area 
                    type="monotone" 
                    dataKey="tablesCount" 
                    name="Dining & Tables" 
                    stroke="#5B6B4F" 
                    strokeWidth={2}
                    fillOpacity={1} 
                    fill="url(#colorTables)" 
                  />
                  <Area 
                    type="monotone" 
                    dataKey="eventsCount" 
                    name="Events & Lawn" 
                    stroke="#6B1E2B" 
                    strokeWidth={2}
                    fillOpacity={1} 
                    fill="url(#colorEvents)" 
                  />
                </>
              ) : (
                <Area 
                  type="monotone" 
                  dataKey="paidRevenueKES" 
                  name="Verified Revenue (KES)" 
                  stroke="#5B6B4F" 
                  strokeWidth={2.5}
                  fillOpacity={1} 
                  fill="url(#colorRevenue)" 
                />
              )}
            </AreaChart>
          ) : (
            <BarChart data={last7DaysData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#B8923D" strokeOpacity={0.15} />
              
              <XAxis 
                dataKey="dayName" 
                tick={{ fill: '#F3EFE4', fontSize: 11, fontFamily: 'IBM Plex Mono' }}
                stroke="#B8923D" strokeOpacity={0.4}
              />
              
              <YAxis 
                tick={{ fill: '#F3EFE4', fontSize: 11, fontFamily: 'IBM Plex Mono' }}
                stroke="#B8923D" strokeOpacity={0.4}
                allowDecimals={false}
              />
              
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ paddingTop: '10px', fontSize: '11px', color: '#F3EFE4' }} />

              {metricType === 'volume' ? (
                <>
                  <Bar dataKey="roomsCount" name="Accommodation" stackId="a" fill="#D4AF5E" radius={[2, 2, 0, 0]} />
                  <Bar dataKey="tablesCount" name="Dining & Tables" stackId="a" fill="#5B6B4F" />
                  <Bar dataKey="eventsCount" name="Events & Activities" stackId="a" fill="#6B1E2B" radius={[4, 4, 0, 0]} />
                </>
              ) : (
                <Bar dataKey="paidRevenueKES" name="Verified Revenue (KES)" fill="#5B6B4F" radius={[4, 4, 0, 0]} />
              )}
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>

      {/* Operations & Traffic Management Tip Footer */}
      <div className="bg-[#0D1B14] p-3.5 rounded-lg border border-[#B8923D]/30 flex items-start gap-3 text-xs">
        <Sparkles className="w-4 h-4 text-[#D4AF5E] shrink-0 mt-0.5" />
        <div className="text-[#F3EFE4]/80 space-y-0.5">
          <p className="font-bold text-[#D4AF5E]">Management Operational Insight</p>
          <p className="text-[11px] leading-relaxed">
            Traffic trends highlight peak customer bookings around weekend dining and room check-ins. Utilize this data to optimize kitchen prep for Choma Lounge and allocate housekeeping staff ahead of peak check-in windows.
          </p>
        </div>
      </div>

    </div>
  );
};
