import React, { useState, useEffect } from 'react';
import { ShoppingBag } from 'lucide-react';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { SignatureDishes } from './components/SignatureDishes';
import { AccommodationAndActivities } from './components/AccommodationAndActivities';
import { BookAndPay } from './components/BookAndPay';
import { LocationAndContact } from './components/LocationAndContact';
import { Footer } from './components/Footer';
import { AdminLoginModal } from './components/admin/AdminLoginModal';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { ReceiptModal } from './components/ReceiptModal';
import { CustomerDashboardModal } from './components/CustomerDashboardModal';
import { Booking, MenuItem, RoomType, ResortActivity, AdminUser, CartItem } from './types';
import { fetchMenuItems, fetchRoomTypes, fetchBookings } from './lib/api';

export default function App() {
  // Data State
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [rooms, setRooms] = useState<RoomType[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);

  // Cart State for Multi-Item Selection
  const [cart, setCart] = useState<CartItem[]>([]);

  // Pre-fill selection fallback
  const [selectedPreFillItem, setSelectedPreFillItem] = useState<MenuItem | RoomType | ResortActivity | null>(null);

  // View Modals
  const [showAdminModal, setShowAdminModal] = useState<boolean>(false);
  const [showCustomerDashboard, setShowCustomerDashboard] = useState<boolean>(false);
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);
  const [viewingReceiptBooking, setViewingReceiptBooking] = useState<Booking | null>(null);
  const [viewMode, setViewMode] = useState<'public' | 'admin'>('public');

  // Load initial data
  const loadInitialData = async () => {
    try {
      const [menuData, roomData, bookingData] = await Promise.all([
        fetchMenuItems(),
        fetchRoomTypes(),
        fetchBookings(),
      ]);
      setMenuItems(menuData);
      setRooms(roomData);
      setBookings(bookingData);
    } catch (err) {
      console.error('Error initializing Supreme app data:', err);
    }
  };

  useEffect(() => {
    loadInitialData();

    // Check if saved admin session exists
    const savedAdmin = localStorage.getItem('supreme_admin_session');
    if (savedAdmin) {
      try {
        setAdminUser(JSON.parse(savedAdmin));
      } catch (e) {
        // ignore
      }
    }
  }, []);

  // Smooth Navigation Handler
  const scrollToSection = (sectionId: string) => {
    if (viewMode === 'admin') {
      setViewMode('public');
    }

    setTimeout(() => {
      if (sectionId === 'hero') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      const targetMap: Record<string, string> = {
        dishes: 'dishes-section',
        accommodation: 'accommodation-section',
        booking: 'booking-section',
        location: 'location-section',
      };

      const elementId = targetMap[sectionId] || sectionId;
      const el = document.getElementById(elementId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }, 100);
  };

  // Cart Operations
  const handleAddToCart = (item: MenuItem | RoomType | ResortActivity, qty: number = 1) => {
    setCart((prev) => {
      let itemId = '';
      let title = '';
      let unitPriceKES = 0;
      let type: 'dish' | 'room' | 'activity' = 'dish';
      let image = item.image || '';

      if ('pricePerNightKES' in item) {
        // RoomType
        itemId = `room-${item.id}`;
        title = item.title;
        unitPriceKES = item.pricePerNightKES;
        type = 'room';
      } else if ('name' in item) {
        // MenuItem
        itemId = `menu-${item.id}`;
        title = item.name;
        unitPriceKES = item.priceKES;
        type = 'dish';
      } else {
        // ResortActivity
        itemId = `act-${item.id}`;
        title = item.title;
        unitPriceKES = item.priceKES;
        type = 'activity';
      }

      const existingIndex = prev.findIndex((i) => i.id === itemId);
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex].quantity += qty;
        return updated;
      } else {
        return [...prev, { id: itemId, title, unitPriceKES, quantity: qty, type, image }];
      }
    });
  };

  const handleUpdateCartQuantity = (cartItemId: string, newQty: number) => {
    if (newQty <= 0) {
      handleRemoveFromCart(cartItemId);
      return;
    }
    setCart((prev) =>
      prev.map((item) => (item.id === cartItemId ? { ...item, quantity: newQty } : item))
    );
  };

  const handleRemoveFromCart = (cartItemId: string) => {
    setCart((prev) => prev.filter((item) => item.id !== cartItemId));
  };

  const handleClearCart = () => {
    setCart([]);
  };

  // Pre-fill handlers (Legacy compatibility + Cart addition)
  const handleSelectDish = (dish: MenuItem) => {
    handleAddToCart(dish, 1);
    setSelectedPreFillItem(dish);
  };

  const handleSelectRoom = (room: RoomType) => {
    handleAddToCart(room, 1);
    setSelectedPreFillItem(room);
    scrollToSection('booking');
  };

  const handleSelectActivity = (act: ResortActivity) => {
    handleAddToCart(act, 1);
    setSelectedPreFillItem(act);
    scrollToSection('booking');
  };

  // Admin Auth Handlers
  const handleOpenAdmin = () => {
    if (adminUser) {
      setViewMode(viewMode === 'admin' ? 'public' : 'admin');
    } else {
      setShowAdminModal(true);
    }
  };

  const handleSuccessAdminLogin = (user: AdminUser) => {
    setAdminUser(user);
    localStorage.setItem('supreme_admin_session', JSON.stringify(user));
    setShowAdminModal(false);
    setViewMode('admin');
  };

  const handleAdminLogout = () => {
    setAdminUser(null);
    localStorage.removeItem('supreme_admin_session');
    setViewMode('public');
  };

  const pendingCount = bookings.filter((b) => b.status === 'pending_verification').length;
  const totalCartCount = cart.reduce((acc, i) => acc + i.quantity, 0);

  return (
    <div className="min-h-screen bg-[#0D1B14] text-[#F3EFE4] font-sans antialiased selection:bg-[#B8923D] selection:text-[#0D1B14]">
      
      {/* Public Header Bar */}
      <Header
        onNavigate={scrollToSection}
        onOpenAdmin={handleOpenAdmin}
        onOpenCustomerDashboard={() => setShowCustomerDashboard(true)}
        pendingVerificationsCount={pendingCount}
        cartCount={totalCartCount}
      />

      {/* Admin Quick Switch Bar when logged in */}
      {adminUser && (
        <div className="bg-[#6B1E2B] text-[#F3EFE4] px-4 py-2 border-b border-[#B8923D] font-mono-ledger text-xs flex justify-between items-center z-30 relative shadow-lg">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-ping" />
            <span>Admin Session Active: <strong className="text-[#D4AF5E]">{adminUser.email}</strong></span>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setViewMode(viewMode === 'admin' ? 'public' : 'admin')}
              className="bg-[#0D1B14] text-[#D4AF5E] hover:text-[#F3EFE4] px-3 py-1 rounded border border-[#B8923D]/40 text-[11px] font-bold"
            >
              {viewMode === 'admin' ? '← View Public Website' : 'Open Admin Dashboard →'}
            </button>
          </div>
        </div>
      )}

      {/* Main View Router */}
      {viewMode === 'admin' && adminUser ? (
        <AdminDashboard
          adminUser={adminUser}
          onLogout={handleAdminLogout}
          onViewReceipt={(booking) => setViewingReceiptBooking(booking)}
        />
      ) : (
        <main className="space-y-0">
          
          {/* Hero Section */}
          <Hero
            onReserveTable={() => scrollToSection('dishes')}
            onBookRoom={() => scrollToSection('accommodation')}
            onOpenCustomerDashboard={() => setShowCustomerDashboard(true)}
          />

          {/* Signature Dishes & Menu Section */}
          <SignatureDishes
            menuItems={menuItems}
            cartItems={cart}
            onAddToCart={(dish, qty) => handleAddToCart(dish, qty)}
            onUpdateCartQuantity={handleUpdateCartQuantity}
            onGoToCheckout={() => scrollToSection('booking')}
          />

          {/* Accommodation & Resort Activities Section */}
          <AccommodationAndActivities
            rooms={rooms}
            onSelectRoomToBook={handleSelectRoom}
            onSelectActivityToBook={handleSelectActivity}
            onAddToCart={(item) => handleAddToCart(item, 1)}
          />

          {/* Book & Pay M-Pesa Hub Section */}
          <BookAndPay
            selectedPreFillItem={selectedPreFillItem}
            cartItems={cart}
            onUpdateCartQuantity={handleUpdateCartQuantity}
            onRemoveFromCart={handleRemoveFromCart}
            onClearCart={handleClearCart}
            menuItems={menuItems}
            onAddToCart={(item, qty) => handleAddToCart(item, qty)}
            onNavigateSection={scrollToSection}
            onOpenCustomerDashboard={() => setShowCustomerDashboard(true)}
            onBookingSubmitted={(newBooking) => {
              setBookings((prev) => [newBooking, ...prev]);
            }}
            onViewReceipt={(booking) => setViewingReceiptBooking(booking)}
          />

          {/* Location & Map Section */}
          <LocationAndContact />

        </main>
      )}

      {/* Footer */}
      <Footer
        onNavigate={scrollToSection}
        onOpenAdmin={handleOpenAdmin}
      />

      {/* Floating Track Order Button */}
      <button
        onClick={() => setShowCustomerDashboard(true)}
        className="fixed bottom-5 right-5 z-40 bg-gradient-to-r from-[#B8923D] via-[#D4AF5E] to-[#B8923D] hover:brightness-110 text-[#0D1B14] font-mono-ledger font-extrabold text-xs uppercase px-4 py-3 rounded-full border-2 border-[#F3EFE4] shadow-2xl hover:scale-105 transition-all flex items-center gap-2 cursor-pointer ring-4 ring-[#D4AF5E]/30 active:scale-95"
        title="Quick Track Order Status (Approved / Rejected)"
      >
        <ShoppingBag className="w-4 h-4 text-[#0D1B14] animate-bounce" />
        <span className="font-extrabold tracking-wide">Track My Orders</span>
        <span className="w-2.5 h-2.5 rounded-full bg-[#0D1B14] animate-ping" />
      </button>

      {/* Admin Login Modal */}
      {showAdminModal && (
        <AdminLoginModal
          onSuccessLogin={handleSuccessAdminLogin}
          onClose={() => setShowAdminModal(false)}
        />
      )}

      {/* Receipt Stub Modal */}
      {viewingReceiptBooking && (
        <ReceiptModal
          booking={viewingReceiptBooking}
          onClose={() => setViewingReceiptBooking(null)}
        />
      )}

      {/* Customer Order Status Dashboard Modal */}
      {showCustomerDashboard && (
        <CustomerDashboardModal
          onClose={() => setShowCustomerDashboard(false)}
          onViewReceipt={(booking) => {
            setShowCustomerDashboard(false);
            setViewingReceiptBooking(booking);
          }}
        />
      )}

    </div>
  );
}
