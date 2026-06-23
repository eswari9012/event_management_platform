import express, { Request, Response } from "express";
import path from "path";
import { createServer as createViteServer } from "vite";

// Initialize environment variables
import dotenvLib from "dotenv";
dotenvLib.config();

import {
  loadDatabase,
  saveDatabase,
  getSystemAnalytics,
  generateAIDescription,
  getBannerCategorySuggestion
} from "./db.js";

import {
  User,
  Event,
  Booking,
  Payment,
  Review
} from "./types.js";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Express body parsers
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // ==========================================
  // 🔐 1. AUTHENTICATION ENDPOINTS
  // ==========================================

  // Login Endpoint
  app.post("/api/auth/login", (req: Request, res: Response) => {
    try {
      const { email, password } = req.body;
      const db = loadDatabase();
      
      const user = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase().trim());
      
      if (!user) {
        return res.status(401).json({ error: "User not found with this email" });
      }

      const isPreseed = email.includes("@eventhub.com");
      const expectedPassword = isPreseed ? email.split("@")[0] + "123" : "password123";
      
      if (password && password !== expectedPassword && password !== "123456") {
        return res.status(401).json({ error: "Invalid password. For preseeded roles, use: user123, organizer123, or admin123" });
      }

      res.status(200).json(user);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Register Endpoint
  app.post("/api/auth/register", (req: Request, res: Response) => {
    try {
      const { name, email, phone, role, password } = req.body;
      const db = loadDatabase();

      if (!name || !email || !role) {
        return res.status(400).json({ error: "Name, email, and role are required." });
      }

      const existing = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase().trim());
      if (existing) {
        return res.status(400).json({ error: "A user with this email address already exists" });
      }

      const newUser: User = {
        id: `usr-${Date.now()}`,
        name: name.trim(),
        email: email.toLowerCase().trim(),
        phone: phone || "+1 (555) 0000",
        role: role as "User" | "Organizer" | "Admin",
        profileImage: `https://images.unsplash.com/photo-${role === "Organizer" ? "1573496359142-b8d87734a5a2" : "1535713875002-d1d0cf377fde"}?auto=format&fit=crop&q=80&w=150`,
        createdAt: new Date().toISOString(),
        wishlist: []
      };

      db.users.push(newUser);
      saveDatabase(db);

      res.status(201).json(newUser);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // ==========================================
  // 📅 2. EVENTS ENDPOINTS (CRUD)
  // ==========================================

  // Get All Events
  app.get("/api/events", (req: Request, res: Response) => {
    try {
      const { search, category, status, type } = req.query;
      const db = loadDatabase();
      let filtered = [...db.events];

      if (search) {
        const query = (search as string).toLowerCase().trim();
        filtered = filtered.filter(
          (e) =>
            e.title.toLowerCase().includes(query) ||
            e.venue.toLowerCase().includes(query) ||
            e.description.toLowerCase().includes(query)
        );
      }

      if (category && category !== "all") {
        filtered = filtered.filter(
          (e) => e.category.toLowerCase() === (category as string).toLowerCase()
        );
      }

      if (status) {
        filtered = filtered.filter((e) => e.status === status);
      }

      if (type) {
        const typeStr = type as string;
        if (typeStr === "free") {
          filtered = filtered.filter((e) => e.price === 0);
        } else if (typeStr === "paid") {
          filtered = filtered.filter((e) => e.price > 0);
        } else if (typeStr === "online") {
          filtered = filtered.filter((e) => e.venue.toLowerCase().includes("online") || e.venue.toLowerCase().includes("zoom") || e.venue.toLowerCase().includes("meet"));
        } else if (typeStr === "offline") {
          filtered = filtered.filter((e) => !e.venue.toLowerCase().includes("online") && !e.venue.toLowerCase().includes("zoom") && !e.venue.toLowerCase().includes("meet"));
        }
      }

      res.status(200).json(filtered);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Get Single Event
  app.get("/api/events/:id", (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const db = loadDatabase();
      const event = db.events.find((e) => e.id === id);

      if (!event) {
        return res.status(404).json({ error: "Event not found" });
      }

      const reviews = db.reviews.filter((r) => r.eventId === id);

      res.status(200).json({
        ...event,
        reviews
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Create Event
  app.post("/api/events", (req: Request, res: Response) => {
    try {
      const { title, description, category, venue, date, time, price, capacity, organizerId, organizerName, bannerImage } = req.body;
      const db = loadDatabase();

      if (!title || !category || !venue || !date || !time || organizerId === undefined) {
        return res.status(400).json({ error: "Missing required fields to create event" });
      }

      const organizer = db.users.find(u => u.id === organizerId);

      const newEvent: Event = {
        id: `evt-${Date.now()}`,
        title: title.trim(),
        description: description || "Join us! This event was generated with a rich outline of upcoming activities.",
        category: category as any,
        venue: venue.trim(),
        date,
        time,
        price: Number(price) || 0,
        availableSeats: Number(capacity) || 100,
        capacity: Number(capacity) || 100,
        organizerId,
        organizerName: organizerName || organizer?.name || "Premium Organizer",
        bannerImage: bannerImage || getBannerCategorySuggestion(category),
        status: "Approved" 
      };

      db.events.push(newEvent);
      saveDatabase(db);

      res.status(201).json(newEvent);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Edit Event
  app.put("/api/events/:id", (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      const db = loadDatabase();

      const index = db.events.findIndex((e) => e.id === id);
      if (index === -1) {
        return res.status(404).json({ error: "Event not found" });
      }

      const original = db.events[index];
      const seatsDifference = (updates.capacity !== undefined) ? (Number(updates.capacity) - original.capacity) : 0;
      const updatedAvailable = original.availableSeats + seatsDifference;

      db.events[index] = {
        ...original,
        ...updates,
        price: updates.price !== undefined ? Number(updates.price) : original.price,
        capacity: updates.capacity !== undefined ? Number(updates.capacity) : original.capacity,
        availableSeats: updates.capacity !== undefined ? Math.max(0, updatedAvailable) : original.availableSeats,
        id 
      };

      saveDatabase(db);
      res.status(200).json(db.events[index]);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Cancel/Status-update Event
  app.delete("/api/events/:id", (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { action } = req.query; 
      const db = loadDatabase();

      const index = db.events.findIndex((e) => e.id === id);
      if (index === -1) {
        return res.status(404).json({ error: "Event not found" });
      }

      if (action === "cancel") {
        db.events[index].status = "Cancelled";
        res.status(200).json({ message: "Event cancelled successfully", event: db.events[index] });
      } else {
        db.events.splice(index, 1);
        res.status(200).json({ message: "Event deleted permanently" });
      }
      
      saveDatabase(db);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // ==========================================
  // ⭐ 3. REVIEWS ENDPOINTS
  // ==========================================

  // Post Review
  app.post("/api/events/:id/reviews", (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { userId, comment, rating } = req.body;
      const db = loadDatabase();

      const event = db.events.find(e => e.id === id);
      const user = db.users.find(u => u.id === userId);

      if (!event || !user) {
        return res.status(404).json({ error: "Event or user not found" });
      }

      const ratingNum = Number(rating) || 5;

      const newReview: Review = {
        id: `rev-${Date.now()}`,
        userId,
        userName: user.name,
        userImage: user.profileImage,
        eventId: id,
        rating: Math.max(1, Math.min(5, ratingNum)),
        comment: comment || "Wonderful event. Loved the pacing and production!",
        createdAt: new Date().toISOString()
      };

      db.reviews.unshift(newReview);
      saveDatabase(db);

      res.status(201).json(newReview);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // ==========================================
  // 🎫 4. BOOKINGS & PAYMENTS WORKFLOW
  // ==========================================

  // Create Booking Draft
  app.post("/api/bookings", (req: Request, res: Response) => {
    try {
      const { userId, eventId, ticketQuantity, seatsBooked } = req.body;
      const db = loadDatabase();

      const user = db.users.find((u) => u.id === userId);
      const event = db.events.find((e) => e.id === eventId);

      if (!user || !event) {
        return res.status(404).json({ error: "User or Event not found" });
      }

      const quantity = Number(ticketQuantity) || 1;
      if (event.availableSeats < quantity && event.price > 0) {
        return res.status(400).json({ error: `Not enough seats remaining. Only ${event.availableSeats} tickets left.` });
      }

      const totalPrice = event.price * quantity;
      const uniqueCode = `EHB-QR-${Math.floor(100000 + Math.random() * 900000)}-${event.category.toUpperCase()}`;

      const newBooking: Booking = {
        id: `bkg-${Math.floor(1000 + Math.random() * 9000)}`,
        userId: user.id,
        userName: user.name,
        userEmail: user.email,
        eventId: event.id,
        eventTitle: event.title,
        eventDate: event.date,
        eventVenue: event.venue,
        ticketQuantity: quantity,
        totalPrice,
        paymentStatus: event.price === 0 ? "Paid" : "Pending", 
        qrCode: uniqueCode,
        bookingDate: new Date().toISOString(),
        seatsBooked: seatsBooked || [],
        checkedIn: false
      };

      if (event.price === 0) {
        event.availableSeats = Math.max(0, event.availableSeats - quantity);
      }

      db.bookings.unshift(newBooking);
      saveDatabase(db);

      res.status(201).json(newBooking);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Process Booking Payment
  app.post("/api/bookings/:id/payment", (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { paymentMethod, amountPaid } = req.body;
      const db = loadDatabase();

      const booking = db.bookings.find((b) => b.id === id);
      if (!booking) {
        return res.status(404).json({ error: "Booking session not found" });
      }

      const event = db.events.find((e) => e.id === booking.eventId);
      if (event) {
        event.availableSeats = Math.max(0, event.availableSeats - booking.ticketQuantity);
      }

      booking.paymentStatus = "Paid";
      
      const newPayment: Payment = {
        id: `pay-${Date.now()}`,
        bookingId: booking.id,
        amount: Number(amountPaid) || booking.totalPrice,
        method: (paymentMethod as any) || "Stripe",
        transactionId: `TXN-ST-${Math.floor(10000000 + Math.random() * 90000000)}`,
        status: "Success",
        createdAt: new Date().toISOString()
      };

      db.payments.push(newPayment);
      saveDatabase(db);

      res.status(200).json({ booking, payment: newPayment });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Cancel Booking
  app.post("/api/bookings/:id/cancel", (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const db = loadDatabase();

      const booking = db.bookings.find((b) => b.id === id);
      if (!booking) {
        return res.status(404).json({ error: "Booking not found" });
      }

      const event = db.events.find((e) => e.id === booking.eventId);
      if (event && booking.paymentStatus === "Paid") {
        event.availableSeats = Math.min(event.capacity, event.availableSeats + booking.ticketQuantity);
      }

      booking.paymentStatus = "Refunded";
      saveDatabase(db);

      res.status(200).json({ message: "Booking cancelled and refunded successfully", booking });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Get Bookings for single user
  app.get("/api/users/:userId/bookings", (req: Request, res: Response) => {
    try {
      const { userId } = req.params;
      const db = loadDatabase();
      const bookings = db.bookings.filter((b) => b.userId === userId);
      res.status(200).json(bookings);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // ==========================================
  // 🔍 5. TICKET SCANNING (ORGANIZER CHECK-IN)
  // ==========================================

  // Verify and Check In ticket via QR scanning simulation
  app.post("/api/organizer/verify-ticket", (req: Request, res: Response) => {
    try {
      const { ticketCodeOrId } = req.body;
      const db = loadDatabase();

      if (!ticketCodeOrId) {
        return res.status(400).json({ error: "Please provide a valid ticket code or Booking ID" });
      }

      const codeString = String(ticketCodeOrId).trim();
      const booking = db.bookings.find(
        (b) => b.qrCode === codeString || b.id === codeString
      );

      if (!booking) {
        return res.status(404).json({ error: "Ticket not found or invalid check-in code." });
      }

      if (booking.paymentStatus !== "Paid") {
        return res.status(400).json({ error: `Ticket status is '${booking.paymentStatus}'. Payment is required before entry.` });
      }

      if (booking.checkedIn) {
        return res.status(400).json({
          error: "Ticket already scanned!",
          checkedInAt: booking.checkedInAt,
          booking
        });
      }

      booking.checkedIn = true;
      booking.checkedInAt = new Date().toISOString();
      saveDatabase(db);

      res.status(200).json({
        message: "Entry Allowed! Ticket verified successfully.",
        booking
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // ==========================================
  // ❤️ 6. WISHLIST ENDPOINTS
  // ==========================================

  // Toggle user's wishlist
  app.post("/api/users/:userId/wishlist", (req: Request, res: Response) => {
    try {
      const { userId } = req.params;
      const { eventId } = req.body;
      const db = loadDatabase();

      const user = db.users.find(u => u.id === userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      if (!user.wishlist) {
        user.wishlist = [];
      }

      const index = user.wishlist.indexOf(eventId);
      if (index === -1) {
        user.wishlist.push(eventId);
      } else {
        user.wishlist.splice(index, 1);
      }

      saveDatabase(db);
      res.status(200).json({ wishlist: user.wishlist });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // ==========================================
  // 📈 7. ANALYTICS & ADMIN ENDPOINTS
  // ==========================================

  // Organizer Dashboard stats
  app.get("/api/organizer/:id/stats", (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const db = loadDatabase();

      const organizerEvents = db.events.filter(e => e.organizerId === id);
      const eventIds = organizerEvents.map(e => e.id);
      
      const organizerBookings = db.bookings.filter(b => eventIds.includes(b.eventId) && b.paymentStatus === "Paid");

      const totalEvents = organizerEvents.length;
      const upcomingEvents = organizerEvents.filter(e => new Date(e.date) >= new Date() && e.status !== "Cancelled").length;
      
      let revenue = 0;
      let totalAttendees = 0;
      organizerBookings.forEach(b => {
        revenue += b.totalPrice;
        totalAttendees += b.ticketQuantity;
      });

      const categorySales: Record<string, number> = {};
      organizerEvents.forEach(e => {
        const bookingsForEvent = db.bookings.filter(b => b.eventId === e.id && b.paymentStatus === "Paid");
        const sales = bookingsForEvent.reduce((sum, b) => sum + b.totalPrice, 0);
        categorySales[e.category] = (categorySales[e.category] || 0) + sales;
      });

      res.status(200).json({
        totalEvents,
        upcomingEvents,
        revenue,
        totalAttendees,
        salesCount: organizerBookings.length,
        events: organizerEvents,
        categoryPerformance: Object.entries(categorySales).map(([name, value]) => ({ name, value }))
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Admin Dashboard Global stats
  app.get("/api/admin/analytics", (req: Request, res: Response) => {
    try {
      const db = loadDatabase();
      const ana = getSystemAnalytics();
      
      const usersList = db.users.map(({ id, name, email, role, phone, createdAt }) => ({
        id, name, email, role, phone, createdAt
      }));

      res.status(200).json({
        ...ana,
        users: usersList,
        events: db.events
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Admin Manage Users Role
  app.post("/api/admin/users/:userId/role", (req: Request, res: Response) => {
    try {
      const { userId } = req.params;
      const { role } = req.body;
      const db = loadDatabase();

      const u = db.users.find(user => user.id === userId);
      if (!u) {
        return res.status(404).json({ error: "User not found" });
      }

      if (role === "Blocked") {
        u.name = `[BLOCKED] ${u.name.replace("[BLOCKED] ", "")}`;
      } else {
        u.role = role;
        u.name = u.name.replace("[BLOCKED] ", "");
      }

      saveDatabase(db);
      res.status(200).json({ message: "User status updated successfully", user: u });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Admin Approve / Cancel events
  app.post("/api/admin/events/:eventId/status", (req: Request, res: Response) => {
    try {
      const { eventId } = req.params;
      const { status } = req.body; 
      const db = loadDatabase();

      const e = db.events.find(event => event.id === eventId);
      if (!e) {
        return res.status(404).json({ error: "Event not found" });
      }

      e.status = status;
      saveDatabase(db);
      res.status(200).json({ message: "Event status modified", event: e });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // ==========================================
  // 🔮 8. AI DESCRIPTION GENERATION
  // ==========================================
  app.post("/api/ai/describe", async (req: Request, res: Response) => {
    try {
      const { title, category, venue, context } = req.body;
      if (!title || !category || !venue) {
        return res.status(400).json({ error: "Title, category, and venue are required to prompt Gemini AI" });
      }

      const description = await generateAIDescription(title, category, venue, context);
      res.status(200).json({ description });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // ==========================================
  // ⚡ 9. VITE AND STATIC MIDDLEWARES
  // ==========================================
  
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[EventHub] Express server booted successfully on Host 0.0.0.0, Port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Critical error while starting custom backend server", err);
});
