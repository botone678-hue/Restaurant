export type BookingType = 'room' | 'table' | 'event' | 'spa';

export type PaymentMethod = 'mpesa_till' | 'mpesa_paybill' | 'pay_later';

export type BookingStatus = 'pending_verification' | 'paid' | 'approved' | 'pending' | 'cancelled' | 'rejected';

export interface CartItem {
  id: string; // unique cart item id e.g. menu-001 or room-STD
  type: 'dish' | 'room' | 'activity';
  title: string;
  unitPriceKES: number;
  quantity: number;
  image?: string;
  itemNumber?: string;
  originalData?: MenuItem | RoomType | ResortActivity;
}

export interface Booking {
  id: string;
  referenceCode: string; // e.g. SUP-2026-8812
  guestName: string;
  phone: string;
  email?: string;
  bookingType: BookingType;
  itemTitle: string; // e.g. "Deluxe Suite" or "Table for 4 + Nyama Choma"
  itemQuantity?: number;
  date: string;
  time?: string;
  guestsCount: number;
  amountKES: number;
  paymentMethod: PaymentMethod;
  mpesaCode?: string; // M-Pesa Transaction Code e.g. QK89X2Y1ZB
  status: BookingStatus;
  createdAt: string;
  verifiedBy?: string;
  verifiedAt?: string;
  notes?: string;
}

export interface MenuItem {
  id: string;
  itemNumber: string; // e.g. "001"
  name: string;
  description: string;
  priceKES: number;
  category: 'nyama_choma' | 'grill' | 'traditional' | 'drinks' | 'dessert';
  image: string;
  available: boolean;
  popular?: boolean;
}

export interface RoomType {
  id: string;
  code: string; // e.g. "ROOM-STD"
  title: string;
  type: 'Standard' | 'Deluxe' | 'Executive';
  pricePerNightKES: number;
  capacity: number;
  description: string;
  amenities: string[];
  image: string;
  available: boolean;
}

export interface ResortActivity {
  id: string;
  title: string;
  category: 'meat_roasting' | 'gym' | 'swimming' | 'events' | 'spa';
  description: string;
  priceLabel: string;
  priceKES: number;
  badge: string;
  image: string;
}

export interface AdminUser {
  email: string;
  name: string;
  token: string;
}

export interface DashboardStats {
  pendingVerificationCount: number;
  paidTodayKES: number;
  payLaterCount: number;
  totalBookings: number;
}
