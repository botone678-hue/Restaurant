import express, { Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { Booking, BookingStatus, MenuItem, RoomType } from './src/types';
import { INITIAL_MENU_ITEMS, INITIAL_ROOM_TYPES } from './src/data/initialData';

const app = express();
const PORT = 3000;

app.use(express.json());

// In-Memory Data Store with file backup for persistence across restarts
const DATA_FILE = path.join(process.cwd(), 'data-store.json');

let bookingsStore: Booking[] = [
  {
    id: 'b-101',
    referenceCode: 'SUP-2026-8812',
    guestName: 'Dr. James Kipkurui',
    phone: '+254 722 123 456',
    email: 'kipkurui.j@gmail.com',
    bookingType: 'room',
    itemTitle: 'Deluxe Garden Suite',
    date: new Date().toISOString().split('T')[0],
    guestsCount: 2,
    amountKES: 6000,
    paymentMethod: 'mpesa_till',
    mpesaCode: 'QK89X2Y1ZB',
    status: 'pending_verification',
    createdAt: new Date(Date.now() - 1000 * 60 * 25).toISOString(),
    notes: 'Arriving at 4:00 PM. Please prep double pillows.',
  },
  {
    id: 'b-102',
    referenceCode: 'SUP-2026-7734',
    guestName: 'Sarah Chebet',
    phone: '+254 711 987 654',
    email: 'sarah.chebet@hotmail.com',
    bookingType: 'table',
    itemTitle: 'Choma Lounge Table + Supreme Goat Nyama Choma (1kg)',
    date: new Date().toISOString().split('T')[0],
    time: '19:30',
    guestsCount: 4,
    amountKES: 1800,
    paymentMethod: 'mpesa_paybill',
    mpesaCode: 'RK12M9L4PO',
    status: 'paid',
    createdAt: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
    verifiedBy: 'Admin (wekesavictor465@gmail.com)',
    verifiedAt: new Date(Date.now() - 1000 * 60 * 110).toISOString(),
    notes: 'Table near the garden gazebo preferred.',
  },
  {
    id: 'b-103',
    referenceCode: 'SUP-2026-9901',
    guestName: 'Engineer Dennis Omondi',
    phone: '+254 701 456 789',
    email: 'dennis.omondi@construction.co.ke',
    bookingType: 'event',
    itemTitle: 'Garden Event Lawn + Nyama Choma Catering',
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 1).toISOString().split('T')[0],
    guestsCount: 25,
    amountKES: 25000,
    paymentMethod: 'pay_later',
    status: 'paid',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 1).toISOString(),
    verifiedBy: 'Admin (wekesavictor465@gmail.com)',
    notes: 'Graduation celebration dinner setup.',
  },
  {
    id: 'b-104',
    referenceCode: 'SUP-2026-3112',
    guestName: 'Faith Chebet',
    phone: '+254 720 112 233',
    email: 'chebet.f@gmail.com',
    bookingType: 'room',
    itemTitle: 'Highland Executive Villa',
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 1).toISOString().split('T')[0],
    guestsCount: 2,
    amountKES: 12000,
    paymentMethod: 'mpesa_till',
    mpesaCode: 'QK7X9ABCDE',
    status: 'paid',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 1).toISOString(),
    verifiedBy: 'Admin (wekesavictor465@gmail.com)',
  },
  {
    id: 'b-105',
    referenceCode: 'SUP-2026-4402',
    guestName: 'Brian Kiptoo',
    phone: '+254 712 345 678',
    email: 'brian.kiptoo@tech.co.ke',
    bookingType: 'table',
    itemTitle: 'Highland Fish Tilapia Fry + ugali',
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString().split('T')[0],
    time: '13:00',
    guestsCount: 3,
    amountKES: 4500,
    paymentMethod: 'mpesa_till',
    mpesaCode: 'QK4M2XYZ11',
    status: 'paid',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(),
    verifiedBy: 'Admin (wekesavictor465@gmail.com)',
  },
  {
    id: 'b-106',
    referenceCode: 'SUP-2026-5510',
    guestName: 'Grace Wanjiru',
    phone: '+254 733 889 900',
    email: 'grace.wanjiru@yahoo.com',
    bookingType: 'room',
    itemTitle: 'Garden View Cottage',
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString().split('T')[0],
    guestsCount: 2,
    amountKES: 9000,
    paymentMethod: 'pay_later',
    status: 'pending',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(),
  },
  {
    id: 'b-107',
    referenceCode: 'SUP-2026-6621',
    guestName: 'Dennis Otieno',
    phone: '+254 721 998 877',
    email: 'dennis.otieno@gmail.com',
    bookingType: 'table',
    itemTitle: 'Choma Lounge Table Reservation',
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString().split('T')[0],
    time: '20:00',
    guestsCount: 6,
    amountKES: 3500,
    paymentMethod: 'mpesa_till',
    mpesaCode: 'QK9P3LMN02',
    status: 'paid',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString(),
    verifiedBy: 'Admin (wekesavictor465@gmail.com)',
  },
  {
    id: 'b-108',
    referenceCode: 'SUP-2026-7788',
    guestName: 'Mercy Cherono',
    phone: '+254 715 443 322',
    email: 'mcherono@gmail.com',
    bookingType: 'spa',
    itemTitle: 'Nature Trail Guided Hike & Tea Tasting',
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString().split('T')[0],
    guestsCount: 4,
    amountKES: 3200,
    paymentMethod: 'mpesa_till',
    mpesaCode: 'QK3A9X1100',
    status: 'paid',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString(),
  },
  {
    id: 'b-109',
    referenceCode: 'SUP-2026-8899',
    guestName: 'Kiprono Koech',
    phone: '+254 722 665 544',
    email: 'koech.k@corporate.co.ke',
    bookingType: 'room',
    itemTitle: 'Deluxe Garden Suite',
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 4).toISOString().split('T')[0],
    guestsCount: 2,
    amountKES: 6000,
    paymentMethod: 'mpesa_till',
    mpesaCode: 'QK4L2P9901',
    status: 'paid',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 4).toISOString(),
  },
  {
    id: 'b-110',
    referenceCode: 'SUP-2026-1122',
    guestName: 'Anita Muthoni',
    phone: '+254 708 776 655',
    email: 'anita.muthoni@gmail.com',
    bookingType: 'table',
    itemTitle: 'Traditional Kienyeji Chicken Platter',
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString().split('T')[0],
    guestsCount: 5,
    amountKES: 2800,
    paymentMethod: 'mpesa_till',
    mpesaCode: 'QK1Z8Y3321',
    status: 'paid',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(),
  },
  {
    id: 'b-111',
    referenceCode: 'SUP-2026-3344',
    guestName: 'Captain Victor Ndung\'u',
    phone: '+254 724 991 122',
    email: 'ndungu.v@aviation.co.ke',
    bookingType: 'room',
    itemTitle: 'Highland Executive Villa',
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 6).toISOString().split('T')[0],
    guestsCount: 2,
    amountKES: 12000,
    paymentMethod: 'mpesa_till',
    mpesaCode: 'QK0M7X4411',
    status: 'paid',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 6).toISOString(),
  },
];

let menuStore: MenuItem[] = [...INITIAL_MENU_ITEMS];
let roomStore: RoomType[] = [...INITIAL_ROOM_TYPES];

// Save/Load helpers
function loadData() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, 'utf-8');
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.bookings) && parsed.bookings.length > 0) {
        bookingsStore = parsed.bookings;
      }
      if (Array.isArray(parsed.menu) && parsed.menu.length > 0) {
        menuStore = parsed.menu;
      }
      if (Array.isArray(parsed.rooms) && parsed.rooms.length > 0) {
        roomStore = parsed.rooms;
      }
    }
  } catch (err) {
    console.error('Failed to load data store from file:', err);
  }
}

function saveData() {
  try {
    fs.writeFileSync(
      DATA_FILE,
      JSON.stringify({ bookings: bookingsStore, menu: menuStore, rooms: roomStore }, null, 2),
      'utf-8'
    );
  } catch (err) {
    console.error('Failed to save data store to file:', err);
  }
}

loadData();

// SSE Real-Time Clients
const sseClients: Response[] = [];

function broadcastSSE(type: string, data: any) {
  const payload = `data: ${JSON.stringify({ type, data, timestamp: new Date().toISOString() })}\n\n`;
  sseClients.forEach((client) => client.write(payload));
}

// API Routes
app.get('/api/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', service: 'Supreme Restaurant & Accommodation API' });
});

// Real-time Event Stream endpoint
app.get('/api/stream', (req: Request, res: Response) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  sseClients.push(res);
  res.write(`data: ${JSON.stringify({ type: 'CONNECTED', message: 'Realtime stream established' })}\n\n`);

  req.on('close', () => {
    const idx = sseClients.indexOf(res);
    if (idx !== -1) sseClients.splice(idx, 1);
  });
});

// Admin Login
app.post('/api/admin/login', (req: Request, res: Response) => {
  const { email, password } = req.body;
  const adminEmail = (email || '').trim().toLowerCase();
  
  // Accepts target email or admin login
  if (adminEmail === 'wekesavictor465@gmail.com' || adminEmail === 'admin@supreme.co.ke') {
    if (password === 'supreme2026!' || password === 'admin' || password === 'wekesa2026') {
      return res.json({
        success: true,
        user: {
          email: 'wekesavictor465@gmail.com',
          name: 'Supreme Manager (Victor Wekesa)',
          token: 'sup-admin-token-' + Date.now(),
        },
      });
    }
  }

  return res.status(401).json({
    success: false,
    message: 'Invalid email or password. Use email: wekesavictor465@gmail.com with password: supreme2026!',
  });
});

// Get Bookings
app.get('/api/bookings', (req: Request, res: Response) => {
  res.json(bookingsStore);
});

// Get single booking
app.get('/api/bookings/:id', (req: Request, res: Response) => {
  const booking = bookingsStore.find((b) => b.id === req.params.id || b.referenceCode === req.params.id);
  if (!booking) {
    return res.status(404).json({ error: 'Booking not found' });
  }
  res.json(booking);
});

// Create Booking
app.post('/api/bookings', (req: Request, res: Response) => {
  const {
    guestName,
    phone,
    email,
    bookingType,
    itemTitle,
    itemQuantity,
    date,
    time,
    guestsCount,
    amountKES,
    paymentMethod,
    mpesaCode,
    notes,
  } = req.body;

  if (!guestName || !phone || !bookingType || !amountKES || !paymentMethod) {
    return res.status(400).json({ error: 'Missing required booking fields' });
  }

  const id = 'b-' + Date.now().toString(36) + Math.random().toString(36).substr(2, 4);
  const randNum = Math.floor(1000 + Math.random() * 9000);
  const referenceCode = `SUP-2026-${randNum}`;

  const status = paymentMethod === 'pay_later' ? 'pending' : 'pending_verification';

  const newBooking: Booking = {
    id,
    referenceCode,
    guestName,
    phone,
    email,
    bookingType,
    itemTitle: itemTitle || 'General Reservation',
    itemQuantity: itemQuantity || 1,
    date: date || new Date().toISOString().split('T')[0],
    time: time || '12:00',
    guestsCount: Number(guestsCount) || 1,
    amountKES: Number(amountKES),
    paymentMethod,
    mpesaCode: mpesaCode ? mpesaCode.trim().toUpperCase() : undefined,
    status,
    createdAt: new Date().toISOString(),
    notes,
  };

  bookingsStore.unshift(newBooking);
  saveData();

  broadcastSSE('NEW_BOOKING', newBooking);

  res.status(201).json(newBooking);
});

// Admin Verify / Approve Payment
app.post('/api/bookings/:id/verify', (req: Request, res: Response) => {
  const bookingIndex = bookingsStore.findIndex((b) => b.id === req.params.id || b.referenceCode === req.params.id);
  if (bookingIndex === -1) {
    return res.status(404).json({ error: 'Booking not found' });
  }

  const verifiedBy = req.body.verifiedBy || 'Admin (wekesavictor465@gmail.com)';
  const mpesaCode = req.body.mpesaCode;
  const newStatus = req.body.status || 'paid'; // 'paid' or 'approved'

  bookingsStore[bookingIndex] = {
    ...bookingsStore[bookingIndex],
    status: newStatus as BookingStatus,
    ...(mpesaCode ? { mpesaCode: String(mpesaCode).trim().toUpperCase() } : {}),
    verifiedBy,
    verifiedAt: new Date().toISOString(),
  };

  saveData();

  const updatedBooking = bookingsStore[bookingIndex];
  broadcastSSE('BOOKING_VERIFIED', updatedBooking);

  res.json({ success: true, booking: updatedBooking });
});

// Admin Reject / Cancel Booking
app.post('/api/bookings/:id/reject', (req: Request, res: Response) => {
  const bookingIndex = bookingsStore.findIndex((b) => b.id === req.params.id || b.referenceCode === req.params.id);
  if (bookingIndex === -1) {
    return res.status(404).json({ error: 'Booking not found' });
  }

  const reason = req.body.reason || 'Order rejected by Admin';

  bookingsStore[bookingIndex] = {
    ...bookingsStore[bookingIndex],
    status: 'rejected',
    notes: bookingsStore[bookingIndex].notes ? `${bookingsStore[bookingIndex].notes} (Reject reason: ${reason})` : `Reject reason: ${reason}`,
  };

  saveData();

  const updatedBooking = bookingsStore[bookingIndex];
  broadcastSSE('BOOKING_REJECTED', updatedBooking);

  res.json({ success: true, booking: updatedBooking });
});

// Admin Cancel Booking
app.post('/api/bookings/:id/cancel', (req: Request, res: Response) => {
  const bookingIndex = bookingsStore.findIndex((b) => b.id === req.params.id || b.referenceCode === req.params.id);
  if (bookingIndex === -1) {
    return res.status(404).json({ error: 'Booking not found' });
  }

  bookingsStore[bookingIndex] = {
    ...bookingsStore[bookingIndex],
    status: 'cancelled',
  };

  saveData();

  const updatedBooking = bookingsStore[bookingIndex];
  broadcastSSE('BOOKING_CANCELLED', updatedBooking);

  res.json({ success: true, booking: updatedBooking });
});

// Menu Endpoints
app.get('/api/menu', (req: Request, res: Response) => {
  res.json(menuStore);
});

app.post('/api/menu', (req: Request, res: Response) => {
  const { name, description, priceKES, category, image, available, popular } = req.body;
  if (!name || !priceKES || !category) {
    return res.status(400).json({ error: 'Missing menu item fields' });
  }

  const newItem: MenuItem = {
    id: 'm-' + Date.now(),
    itemNumber: String(menuStore.length + 1).padStart(3, '0'),
    name,
    description: description || '',
    priceKES: Number(priceKES),
    category,
    image: image || 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&q=80&w=800',
    available: available ?? true,
    popular: popular ?? false,
  };

  menuStore.push(newItem);
  saveData();
  res.status(201).json(newItem);
});

// Rooms Endpoints
app.get('/api/rooms', (req: Request, res: Response) => {
  res.json(roomStore);
});

// Start Server with Vite Middleware in Dev or Static serving in Production
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Supreme Restaurant & Accommodation server listening at http://0.0.0.0:${PORT}`);
  });
}

startServer();
