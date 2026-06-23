import React, { useState, useEffect } from "react";
import {
  Sparkles,
  Plus,
  Search,
  LogOut,
  Ticket,
  Heart,
  User as UserIcon,
  MapPin,
  Calendar,
  Clock,
  Star,
  Trash2,
  Edit2,
  RefreshCw,
  ChevronRight,
  Download,
  CheckSquare,
  ArrowRight,
  Gift
} from "lucide-react";
import { User, Event, Booking } from "./types";
import { SeatMap } from "./components/SeatMap";
import { QrCodeGenerator } from "./components/QrCodeGenerator";
import { AnalyticsCharts } from "./components/AnalyticsCharts";
import { ScannerSimulator } from "./components/ScannerSimulator";
import { AiWizard } from "./components/AiWizard";

export default function App() {
  // --- 👤 AUTH STATE & USER SELECTION ---
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authName, setAuthName] = useState("");
  const [authPhone, setAuthPhone] = useState("");
  const [authRole, setAuthRole] = useState<"User" | "Organizer" | "Admin">("User");
  const [isRegistering, setIsRegistering] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // --- 📅 DIRECTORY & EVENT STATE ---
  const [events, setEvents] = useState<Event[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedType, setSelectedType] = useState("all"); // 'all' | 'free' | 'paid' | 'online' | 'offline'
  const [isWishlistOnly, setIsWishlistOnly] = useState(false);
  const [isLoadingEvents, setIsLoadingEvents] = useState(false);

  // --- 🛒 BOOKING STATE ---
  const [bookingQty, setBookingQty] = useState(1);
  const [couponCode, setCouponCode] = useState("");
  const [appliedDiscount, setAppliedDiscount] = useState(0); // decimal e.g. 0.2
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [activeBooking, setActiveBooking] = useState<Booking | null>(null);

  // --- 💳 PAYMENT STATE ---
  const [paymentMethod, setPaymentMethod] = useState<"Stripe" | "PayPal" | "Razorpay">("Stripe");
  const [isPaying, setIsPaying] = useState(false);
  const [paymentStep, setPaymentStep] = useState(false);

  // --- 🎫 TICKET COMPLETED TABS ---
  const [myBookings, setMyBookings] = useState<Booking[]>([]);
  
  // --- ⭐ REVIEW FORM STATE ---
  const [newRating, setNewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  // --- 🛠️ ORGANIZER CREATOR & STATS STATE ---
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newEventTitle, setNewEventTitle] = useState("");
  const [newEventDesc, setNewEventDesc] = useState("");
  const [newEventCat, setNewEventCat] = useState("Tech");
  const [newEventVenue, setNewEventVenue] = useState("");
  const [newEventDate, setNewEventDate] = useState("");
  const [newEventTime, setNewEventTime] = useState("");
  const [newEventPrice, setNewEventPrice] = useState("49");
  const [newEventCapacity, setNewEventCapacity] = useState("120");
  const [newEventBanner, setNewEventBanner] = useState("");
  const [isCreatingEvent, setIsCreatingEvent] = useState(false);
  const [editingEvent, setEditingEvent] = useState<Event | null>(null);

  const [organizerStats, setOrganizerStats] = useState<any>(null);
  const [adminStats, setAdminStats] = useState<any>(null);

  // --- 🛰️ DASHBOARD PANEL SWITCHER ---
  // Active primary view: "browse" | "wishlist" | "tickets" | "organizer" | "admin"
  const [mainView, setMainView] = useState<"browse" | "wishlist" | "tickets" | "organizer" | "admin">("browse");

  // --- 🚀 INITIALIZATION COMPONENT DIALECTS ---
  useEffect(() => {
    fetchEvents();
    // Preseed default session automatically so that recruiters can interact immediately
    autoLogin("user@eventhub.com", "user123");
  }, []);

  useEffect(() => {
    if (currentUser) {
      fetchUserBookings();
      if (currentUser.role === "Organizer") {
        fetchOrganizerStats();
      } else if (currentUser.role === "Admin") {
        fetchAdminStats();
      }
    } else {
      setMyBookings([]);
      setOrganizerStats(null);
      setAdminStats(null);
    }
  }, [currentUser]);

  // Fetch Event Database
  const fetchEvents = async () => {
    setIsLoadingEvents(true);
    try {
      const url = new URL("/api/events", window.location.origin);
      if (selectedCategory && selectedCategory !== "all") {
        url.searchParams.append("category", selectedCategory);
      }
      if (selectedType && selectedType !== "all") {
        url.searchParams.append("type", selectedType);
      }
      if (searchQuery) {
        url.searchParams.append("search", searchQuery);
      }
      
      const res = await fetch(url.toString());
      if (res.ok) {
        const data = await res.json();
        setEvents(data);
      }
    } catch (err) {
      console.error("Error loading events", err);
    } finally {
      setIsLoadingEvents(false);
    }
  };

  // Fetch specific Event details with its reviews
  const fetchEventDetails = async (id: string, selectAfterLoad = true) => {
    try {
      const res = await fetch(`/api/events/${id}`);
      if (res.ok) {
        const fullEvent = await res.json();
        if (selectAfterLoad) {
          setSelectedEvent(fullEvent);
        }
        // Update local events array with updated seat capacity or reviews length
        setEvents(prev => prev.map(e => e.id === id ? fullEvent : e));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchUserBookings = async () => {
    if (!currentUser) return;
    try {
      const res = await fetch(`/api/users/${currentUser.id}/bookings`);
      if (res.ok) {
        const data = await res.json();
        setMyBookings(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchOrganizerStats = async () => {
    if (!currentUser) return;
    try {
      const res = await fetch(`/api/organizer/${currentUser.id}/stats`);
      if (res.ok) {
        const stats = await res.json();
        setOrganizerStats(stats);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchAdminStats = async () => {
    try {
      const res = await fetch("/api/admin/analytics");
      if (res.ok) {
        const stats = await res.json();
        setAdminStats(stats);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Switch role or perform convenient login trigger
  const autoLogin = async (email: string, pass: string) => {
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password: pass })
      });
      if (res.ok) {
        const user = await res.json();
        setCurrentUser(user);
        setAuthError(null);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleManualAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const endpoint = isRegistering ? "/api/auth/register" : "/api/auth/login";
    const body = isRegistering 
      ? { name: authName, email: authEmail, phone: authPhone, role: authRole, password: authPassword }
      : { email: authEmail, password: authPassword };

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Authentication failed");
      }
      setCurrentUser(data);
      // clean form fields
      setAuthPassword("");
      setAuthError(null);
    } catch (error: any) {
      setAuthError(error.message);
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setMainView("browse");
    setSelectedEvent(null);
  };

  // Toggle user's wishlist
  const handleWishlistToggle = async (eventId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!currentUser) {
      alert("Please select a profile or login to manage your personal wishlist!");
      return;
    }
    try {
      const res = await fetch(`/api/users/${currentUser.id}/wishlist`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ eventId })
      });
      if (res.ok) {
        const data = await res.json();
        setCurrentUser({ ...currentUser, wishlist: data.wishlist });
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Submit dynamic review
  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !selectedEvent) return;
    setIsSubmittingReview(true);
    try {
      const res = await fetch(`/api/events/${selectedEvent.id}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: currentUser.id,
          comment: reviewComment,
          rating: newRating
        })
      });
      if (res.ok) {
        setReviewComment("");
        // Reload expanded event to include the newly added review
        await fetchEventDetails(selectedEvent.id, true);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmittingReview(false);
    }
  };

  // Start checkout draft
  const handleInitiateBooking = async () => {
    if (!currentUser) {
      alert("Please login first to reserve tickets!");
      return;
    }
    if (!selectedEvent) return;
    setBookingError(null);

    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: currentUser.id,
          eventId: selectedEvent.id,
          ticketQuantity: bookingQty,
          seatsBooked: selectedSeats
        })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Booking draft creation failed");
      }
      setActiveBooking(data);
      setPaymentStep(true);
    } catch (err: any) {
      setBookingError(err.message);
    }
  };

  // Complete Simulated Pay transaction
  const handleCompletePayment = async () => {
    if (!activeBooking) return;
    setIsPaying(true);
    
    // Simulate API lookup
    try {
      const billedAmount = activeBooking.totalPrice * (1 - appliedDiscount);
      
      const res = await fetch(`/api/bookings/${activeBooking.id}/payment`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          paymentMethod,
          amountPaid: Math.max(0, billedAmount)
        })
      });
      
      if (res.ok) {
        const data = await res.json();
        // Payment success! Wait a split second, then open the My Tickets screen with this booking highlighted
        setActiveBooking(data.booking);
        fetchEvents(); // refresh seat states globally
        fetchUserBookings();
        setTimeout(() => {
          setPaymentStep(false);
          setIsPaying(false);
          setMainView("tickets");
          setSelectedEvent(null);
          // clear temporary selectors
          setSelectedSeats([]);
          setBookingQty(1);
          setCouponCode("");
          setAppliedDiscount(0);
        }, 1200);
      }
    } catch (err) {
      console.error(err);
      setIsPaying(false);
    }
  };

  // Cancel Booking and process instant refund sequence
  const handleCancelBooking = async (bookingId: string) => {
    if (!confirm("Are you sure you want to cancel this ticket and process a full refund?")) return;
    try {
      const res = await fetch(`/api/bookings/${bookingId}/cancel`, {
        method: "POST"
      });
      if (res.ok) {
        fetchUserBookings();
        fetchEvents();
        if (currentUser?.role === "Organizer") {
          fetchOrganizerStats();
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateEventSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    setIsCreatingEvent(true);

    const body = {
      title: newEventTitle,
      description: newEventDesc,
      category: newEventCat,
      venue: newEventVenue,
      date: newEventDate,
      time: newEventTime,
      price: Number(newEventPrice),
      capacity: Number(newEventCapacity),
      organizerId: currentUser.id,
      organizerName: currentUser.name,
      bannerImage: newEventBanner
    };

    try {
      let res;
      if (editingEvent) {
        res = await fetch(`/api/events/${editingEvent.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body)
        });
      } else {
        res = await fetch("/api/events", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body)
        });
      }

      if (res.ok) {
        // flush creator defaults
        setNewEventTitle("");
        setNewEventDesc("");
        setNewEventVenue("");
        setNewEventDate("");
        setNewEventTime("");
        setNewEventPrice("49");
        setNewEventCapacity("120");
        setNewEventBanner("");
        setEditingEvent(null);
        setShowCreateModal(false);
        
        fetchEvents();
        fetchOrganizerStats();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsCreatingEvent(false);
    }
  };

  // Trigger Edit event form populates fields
  const handleTriggerEdit = (evt: Event) => {
    setEditingEvent(evt);
    setNewEventTitle(evt.title);
    setNewEventDesc(evt.description);
    setNewEventCat(evt.category);
    setNewEventVenue(evt.venue);
    setNewEventDate(evt.date);
    setNewEventTime(evt.time);
    setNewEventPrice(String(evt.price));
    setNewEventCapacity(String(evt.capacity));
    setNewEventBanner(evt.bannerImage);
    setShowCreateModal(true);
  };

  // Cancel or physical delete Event
  const handleDeleteEvent = async (id: string, action: "cancel" | "delete") => {
    const word = action === "cancel" ? "mark this event as Cancelled" : "permanently purge this event";
    if (!confirm(`Are you absolutely sure you want to ${word}?`)) return;

    try {
      const res = await fetch(`/api/events/${id}?action=${action}`, {
        method: "DELETE"
      });
      if (res.ok) {
        fetchEvents();
        fetchOrganizerStats();
        if (selectedEvent?.id === id) {
          setSelectedEvent(null);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Admin approval flow
  const handleAdminApproveEvent = async (id: string, status: "Approved" | "Cancelled") => {
    try {
      const res = await fetch(`/api/admin/events/${id}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        fetchEvents();
        fetchAdminStats();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Admin user modify (Block/Promote)
  const handleAdminUpdateUser = async (userId: string, role: string) => {
    try {
      const res = await fetch(`/api/admin/users/${userId}/role`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role })
      });
      if (res.ok) {
        fetchAdminStats();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Coupon validator simulator
  const handleApplyCoupon = () => {
    const code = couponCode.toLowerCase().trim();
    if (code === "ehb20") {
      setAppliedDiscount(0.20);
    } else if (code === "save50") {
      setAppliedDiscount(0.50);
    } else {
      alert("Invalid mock coupon code. Try: 'EHB20' or 'SAVE50'!");
    }
  };

  // Seat toggle helper
  const handleSeatToggle = (seatId: string) => {
    if (selectedSeats.includes(seatId)) {
      setSelectedSeats(prev => prev.filter(s => s !== seatId));
    } else {
      if (selectedSeats.length >= bookingQty) {
        // shift oldest element or alert
        setSelectedSeats(prev => [...prev.slice(1), seatId]);
      } else {
        setSelectedSeats(prev => [...prev, seatId]);
      }
    }
  };

  const handleDownloadTicketReceipt = (b: Booking) => {
    // Generate simulated dynamic receipt plain text or object export
    const block = `===========================================
      EVENTHUB TICKET VERIFICATION RECEIPT
===========================================
TICKET ID   : ${b.id}
EVENT       : ${b.eventTitle}
VENUE       : ${b.eventVenue}
DATE/TIME   : ${b.eventDate}
QUANTITY    : ${b.ticketQuantity} PASS(ES)
SEATS       : ${b.seatsBooked.join(", ") || "GEN ADMISSION"}
TOTAL COST  : $${b.totalPrice}
VERIFIED QR : ${b.qrCode}
===========================================
PRESENT THIS BARCODE/QR CODE AT GATE ENTRY
`;
    const blob = new Blob([block], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `EventHub-Ticket-${b.id}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Filter logic helpers
  const filteredEvents = events.filter((e) => {
    // Search filter manually in case API local state isn't immediate
    const matchSearch = searchQuery === "" || 
      e.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      e.venue.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchCategory = selectedCategory === "all" || 
      e.category.toLowerCase() === selectedCategory.toLowerCase();

    // Wishlist selector on user
    const matchWishlist = !isWishlistOnly || 
      (currentUser?.wishlist && currentUser.wishlist.includes(e.id));

    // Admin should see pending events, ordinary clients only approved events
    const displayStatus = (currentUser?.role === "Admin" || currentUser?.role === "Organizer") ? true : e.status === "Approved";

    return matchSearch && matchCategory && matchWishlist && displayStatus;
  });

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col font-sans select-none antialiased">
      
      {/* ==========================================
          🛡️ TOP UTILITY CONTROLS (Demo Sandbox Panel)
          ========================================== */}
      <div id="sandbox-bar" className="bg-slate-950 border-b border-slate-800/80 px-4 py-2 flex flex-wrap items-center justify-between text-xs gap-3">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[10px] tracking-widest text-[#10b981] font-bold uppercase">Sandbox Profiles:</span>
          <div className="flex gap-1.5 flex-wrap">
            <button
              onClick={() => autoLogin("user@eventhub.com", "user123")}
              className={`px-2.5 py-1 rounded-sm font-medium transition ${
                currentUser?.email === "user@eventhub.com"
                  ? "bg-[#10b981] text-slate-950 font-bold"
                  : "bg-slate-800 hover:bg-slate-700 text-slate-300"
              }`}
            >
              👤 Regular User (Alex)
            </button>
            <button
              onClick={() => autoLogin("organizer@eventhub.com", "organizer123")}
              className={`px-2.5 py-1 rounded-sm font-medium transition ${
                currentUser?.email === "organizer@eventhub.com"
                  ? "bg-indigo-600 text-slate-100 font-bold"
                  : "bg-slate-800 hover:bg-slate-700 text-slate-300"
              }`}
            >
              🏢 Event Organizer (Sarah)
            </button>
            <button
              onClick={() => autoLogin("admin@eventhub.com", "admin123")}
              className={`px-2.5 py-1 rounded-sm font-medium transition ${
                currentUser?.email === "admin@eventhub.com"
                  ? "bg-violet-600 text-slate-100 font-bold"
                  : "bg-slate-800 hover:bg-slate-700 text-slate-300"
              }`}
            >
              👑 Portal Admin (Marcus)
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2 text-slate-400 font-mono text-[10px]">
          <span>SYSTEM TIME: 2026-06-23 UTC</span>
          <span className="text-slate-600">|</span>
          <span className="text-slate-300">SERVER STATUS: LIVE</span>
          <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping" />
        </div>
      </div>

      {/* ==========================================
          HEADER/NAVIGATION
          ========================================== */}
      <header id="main-navigation" className="max-w-7xl w-full mx-auto px-6 py-5 flex items-center justify-between border-b border-slate-800/50">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => { setSelectedEvent(null); setMainView("browse"); }}>
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center font-black text-xl italic text-white shadow-md shadow-indigo-900/30">
            E
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight italic font-display">
              Event<span className="text-indigo-400 font-normal select-all">Hub</span>
            </h1>
            <p className="text-[9px] font-mono text-slate-500 uppercase tracking-widest font-black leading-none">Bento Grid Tier</p>
          </div>
        </div>

        {/* Dynamic Primary Navigation tabs */}
        <nav className="hidden md:flex gap-8 text-sm font-semibold text-slate-400 select-none">
          <button
            onClick={() => { setSelectedEvent(null); setMainView("browse"); setIsWishlistOnly(false); }}
            className={`transition-colors py-1 cursor-pointer ${mainView === "browse" && !isWishlistOnly ? "text-white border-b-2 border-indigo-500 font-bold" : "hover:text-white"}`}
          >
            Explore Events
          </button>
          {currentUser && (
            <>
              <button
                onClick={() => { setSelectedEvent(null); setMainView("wishlist"); setIsWishlistOnly(true); }}
                className={`transition-colors py-1 cursor-pointer ${isWishlistOnly ? "text-white border-b-2 border-indigo-500 font-bold" : "hover:text-white"}`}
              >
                Wishlist
              </button>
              <button
                onClick={() => { setSelectedEvent(null); setMainView("tickets"); }}
                className={`transition-colors py-1 cursor-pointer ${mainView === "tickets" ? "text-white border-b-2 border-indigo-500 font-bold" : "hover:text-white"}`}
              >
                My Tickets ({myBookings.length})
              </button>
            </>
          )}
          {currentUser?.role === "Organizer" && (
            <button
              onClick={() => { setSelectedEvent(null); setMainView("organizer"); }}
              className={`transition-colors py-1 cursor-pointer text-indigo-400 font-bold hover:text-indigo-300 ${mainView === "organizer" ? "border-b-2 border-indigo-500 pb-1" : ""}`}
            >
              Organizer Console
            </button>
          )}
          {currentUser?.role === "Admin" && (
            <button
              onClick={() => { setSelectedEvent(null); setMainView("admin"); }}
              className={`transition-colors py-1 cursor-pointer text-violet-400 font-bold hover:text-violet-300 ${mainView === "admin" ? "border-b-2 border-violet-500 pb-1" : ""}`}
            >
              Admin Controls
            </button>
          )}
        </nav>

        {/* Client Profile and Authentication state */}
        <div id="auth-header-wrapper" className="flex items-center gap-3.5">
          {currentUser ? (
            <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block">
                <p className="text-xs font-bold text-slate-100">{currentUser.name}</p>
                <span className="text-[10px] font-mono bg-slate-800 text-cyan-400 px-2 py-0.5 rounded-full font-bold uppercase">
                  {currentUser.role}
                </span>
              </div>
              <img
                src={currentUser.profileImage}
                alt={currentUser.name}
                className="w-10 h-10 rounded-full object-cover border-2 border-indigo-500/50"
              />
              <button
                onClick={handleLogout}
                title="Log out"
                className="p-2 text-slate-400 hover:text-red-400 hover:bg-slate-800 rounded-lg transition cursor-pointer"
              >
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <div className="flex gap-2">
              <input
                type="email"
                placeholder="demo@eventhub.com"
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                className="bg-slate-950 border border-slate-800 text-xs text-slate-300 px-3 py-1.5 rounded-md focus:outline-hidden"
              />
              <button
                onClick={() => autoLogin(authEmail || "user@eventhub.com", "user123")}
                className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-3 py-1.5 rounded-md cursor-pointer transition"
              >
                Demo Login
              </button>
            </div>
          )}
        </div>
      </header>

      {/* ==========================================
          MAIN CONTENT VIEWPORT
          ========================================== */}
      <main className="max-w-7xl w-full mx-auto px-6 py-6 flex-1 flex flex-col gap-6">
        
        {/* ==========================================
            TAB: EXPANDED EVENT DETAIL BENTO GRID VIEW
            ========================================== */}
        {selectedEvent ? (
          <div className="space-y-6 animate-scale-up">
            
            {/* Back to Results Anchor */}
            <div className="flex items-center justify-between">
              <button
                onClick={() => setSelectedEvent(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700/50 text-slate-100 text-xs font-semibold rounded-xl flex items-center gap-1.5 cursor-pointer transition shadow-xs"
              >
                ← Back to Event Grid
              </button>
              
              <div className="flex items-center gap-2">
                <button
                  onClick={(e) => handleWishlistToggle(selectedEvent.id, e)}
                  className={`p-2 rounded-xl border cursor-pointer transition ${
                    currentUser?.wishlist?.includes(selectedEvent.id)
                      ? "bg-rose-500/20 border-rose-500/50 text-rose-400"
                      : "bg-slate-800 border-slate-700 text-slate-400 hover:text-slate-200"
                  }`}
                >
                  <Heart size={16} fill={currentUser?.wishlist?.includes(selectedEvent.id) ? "currentColor" : "none"} />
                </button>
              </div>
            </div>

            {/* Event Details Core Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Box 1: Banner & Title Block (2-columns wide) */}
              <div className="lg:col-span-2 space-y-6">
                
                <div className="bg-slate-800/70 border border-slate-800 rounded-3xl overflow-hidden relative shadow-lg">
                  <img
                    src={selectedEvent.bannerImage}
                    alt={selectedEvent.title}
                    className="w-full h-80 object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/40 to-transparent flex flex-col justify-end p-8">
                    <div className="flex flex-wrap gap-2 mb-3">
                      <span className="bg-indigo-600 text-white font-mono text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider relative">
                        {selectedEvent.category}
                      </span>
                      {selectedEvent.price === 0 && (
                        <span className="bg-emerald-500 text-slate-950 font-mono text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-wider">
                          FREE
                        </span>
                      )}
                      {selectedEvent.status === "Cancelled" && (
                        <span className="bg-rose-600 text-white font-mono text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-wider animate-pulse">
                          CANCELLED
                        </span>
                      )}
                    </div>
                    <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight font-display text-white italic">
                      {selectedEvent.title}
                    </h2>
                  </div>
                </div>

                {/* Box 2: Detailed Text & Venue Description */}
                <div className="bg-slate-850 border border-slate-800 p-6 rounded-3xl space-y-4">
                  <h3 className="text-lg font-bold font-display text-slate-200">About the Event</h3>
                  <p className="text-slate-300 leading-relaxed text-sm select-text">
                    {selectedEvent.description}
                  </p>
                  
                  <div className="pt-4 border-t border-slate-800/80 grid grid-cols-2 md:grid-cols-3 gap-4 text-xs">
                    <div className="flex items-center gap-2 text-slate-300">
                      <Calendar size={15} className="text-indigo-400" />
                      <div>
                        <p className="text-[10px] text-slate-500 font-mono uppercase font-bold">Date</p>
                        <p className="font-semibold">{selectedEvent.date}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-slate-300">
                      <Clock size={15} className="text-indigo-400" />
                      <div>
                        <p className="text-[10px] text-slate-500 font-mono uppercase font-bold">Time</p>
                        <p className="font-semibold">{selectedEvent.time}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-slate-300 col-span-2 md:col-span-1">
                      <MapPin size={15} className="text-indigo-400 truncate" />
                      <div className="min-w-0">
                        <p className="text-[10px] text-slate-500 font-mono uppercase font-bold">Venue</p>
                        <p className="font-semibold truncate">{selectedEvent.venue}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Box 3: Reviews Assembly */}
                <div className="bg-slate-850 border border-slate-800 p-6 rounded-3xl space-y-6">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <h3 className="text-sm font-bold uppercase tracking-widest text-slate-400 font-display">
                      Attendee Reviews & Feedback
                    </h3>
                    <div className="flex items-center gap-1">
                      <Star size={14} className="text-amber-400 fill-amber-400" />
                      <span className="text-xs font-bold">
                        {selectedEvent.reviews && selectedEvent.reviews.length > 0
                          ? (selectedEvent.reviews.reduce((acc, r) => acc + r.rating, 0) / selectedEvent.reviews.length).toFixed(1)
                          : "5.0"}{" "}
                        ({selectedEvent.reviews?.length || 0})
                      </span>
                    </div>
                  </div>

                  {/* Submission form */}
                  {currentUser ? (
                    <form onSubmit={handleReviewSubmit} className="space-y-3.5 bg-slate-900/60 p-4 rounded-2xl border border-slate-800">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-semibold text-slate-300">Submit Rating</p>
                        <div className="flex gap-1">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              type="button"
                              key={star}
                              onClick={() => setNewRating(star)}
                              className="text-amber-400 focus:outline-hidden transition-transform hover:scale-125"
                            >
                              <Star
                                size={15}
                                fill={star <= newRating ? "currentColor" : "none"}
                                className="cursor-pointer"
                              />
                            </button>
                          ))}
                        </div>
                      </div>
                      <textarea
                        rows={2}
                        placeholder="Write a constructive, professional review or dynamic experience notes..."
                        value={reviewComment}
                        onChange={(e) => setReviewComment(e.target.value)}
                        required
                        className="w-full bg-slate-950 border border-slate-800/80 rounded-xl px-3 py-2 text-xs focus:outline-hidden text-slate-200"
                      />
                      <button
                        type="submit"
                        disabled={isSubmittingReview || !reviewComment}
                        className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-xs font-bold py-1.5 rounded-lg cursor-pointer transition text-white"
                      >
                        {isSubmittingReview ? "Submitting..." : "Post Review"}
                      </button>
                    </form>
                  ) : (
                    <p className="text-[11px] text-slate-500 italic text-center p-3 bg-slate-900 border border-slate-800 rounded-xl">
                      👑 Please login as a Sandbox Profile or register to post structured event reviews.
                    </p>
                  )}

                  {/* Comments feeds */}
                  <div className="space-y-4 max-h-72 overflow-y-auto pr-1">
                    {selectedEvent.reviews && selectedEvent.reviews.length > 0 ? (
                      selectedEvent.reviews.map((rev) => (
                        <div key={rev.id} className="p-4 bg-slate-900/40 rounded-2xl border border-slate-800/60 space-y-2">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <img src={rev.userImage} className="w-6 h-6 rounded-full object-cover" />
                              <div>
                                <span className="text-xs font-semibold text-slate-200">{rev.userName}</span>
                                <span className="block text-[8px] font-mono text-slate-500">
                                  {new Date(rev.createdAt).toLocaleDateString()}
                                </span>
                              </div>
                            </div>
                            <div className="flex items-center text-amber-400 gap-0.5">
                              {Array.from({ length: rev.rating }).map((_, i) => (
                                <Star key={i} size={10} fill="currentColor" />
                              ))}
                            </div>
                          </div>
                          <p className="text-xs text-slate-300 leading-normal italic font-sans select-all">
                            "{rev.comment}"
                          </p>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-slate-500 italic text-center py-6">
                        No attendee reviews yet. Be the first to share your experience!
                      </p>
                    )}
                  </div>
                </div>

              </div>

              {/* Box 4: Interactive Ticket Booking Panel (Sidebar) */}
              <div className="space-y-6">
                
                <div className="bg-slate-800 border-2 border-slate-700 rounded-3xl p-6 space-y-6 shadow-xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/10 rounded-full blur-2xl" />
                  
                  <div className="pb-4 border-b border-slate-700/80">
                    <p className="text-[10px] font-mono text-slate-500 uppercase tracking-widest font-black">Gate Ticket Pricing</p>
                    <div className="flex items-baseline gap-1 mt-1">
                      <span className="text-3xl font-black text-white italic font-display">
                        {selectedEvent.price === 0 ? "Free Access" : `$${selectedEvent.price}`}
                      </span>
                      {selectedEvent.price > 0 && <span className="text-xs text-slate-400">/ ticket</span>}
                    </div>
                  </div>

                  {/* Seat capacity alerts */}
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-slate-400 font-sans">Available capacity:</span>
                    <span className={`font-bold ${selectedEvent.availableSeats < 10 ? "text-rose-400 animate-pulse" : "text-emerald-400"}`}>
                      {selectedEvent.availableSeats} / {selectedEvent.capacity} Passes Left
                    </span>
                  </div>

                  {selectedEvent.status === "Cancelled" ? (
                    <div className="p-3 bg-red-950/40 border border-red-900/60 rounded-xl text-red-400 text-xs text-center">
                      ❌ This event was cancelled. Booking is disabled.
                    </div>
                  ) : selectedEvent.availableSeats <= 0 && selectedEvent.price > 0 ? (
                    <div className="p-3 bg-amber-950/40 border border-amber-900/60 rounded-xl text-amber-400 text-xs text-center">
                      ⚠️ Sold Out! No more reservation seats available.
                    </div>
                  ) : !paymentStep ? (
                    /* STEP 1: QUANTITY AND SEATS DESCRIPTOR */
                    <div className="space-y-5">
                      <div className="space-y-2">
                        <label className="block text-[10px] font-mono text-slate-400 uppercase font-semibold">
                          Select Quantity
                        </label>
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() => setBookingQty(prev => Math.max(1, prev - 1))}
                            className="w-9 h-9 bg-slate-700 hover:bg-slate-600 rounded-lg text-lg font-black flex items-center justify-center transition cursor-pointer"
                          >
                            -
                          </button>
                          <span className="text-lg font-bold font-mono px-3">{bookingQty}</span>
                          <button
                            onClick={() => setBookingQty(prev => Math.min(selectedEvent.availableSeats || 10, prev + 1))}
                            className="w-9 h-9 bg-slate-700 hover:bg-slate-600 rounded-lg text-lg font-black flex items-center justify-center transition cursor-pointer"
                          >
                            +
                          </button>
                        </div>
                      </div>

                      {/* Seat selection panel container */}
                      <div className="border-t border-slate-700/80 pt-4">
                        <SeatMap
                          eventId={selectedEvent.id}
                          quantity={bookingQty}
                          selectedSeats={selectedSeats}
                          onSeatToggle={handleSeatToggle}
                        />
                      </div>

                      {/* Promo Codes */}
                      <div className="space-y-1.5">
                        <label className="block text-[10px] font-mono text-slate-400 uppercase font-semibold">
                          Discount Promo Code
                        </label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            placeholder="e.g. EHB20 or SAVE50"
                            value={couponCode}
                            onChange={(e) => setCouponCode(e.target.value)}
                            className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 uppercase font-mono"
                          />
                          <button
                            onClick={handleApplyCoupon}
                            className="bg-slate-700 hover:bg-slate-600 text-white font-semibold text-xs px-2.5 rounded-lg cursor-pointer"
                          >
                            Apply
                          </button>
                        </div>
                      </div>

                      {/* Price accounting projection summary */}
                      <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-750 text-xs space-y-1 font-sans">
                        <div className="flex justify-between">
                          <span className="text-slate-400">Base Fare (${selectedEvent.price} × {bookingQty}):</span>
                          <span className="font-mono">${selectedEvent.price * bookingQty}</span>
                        </div>
                        {appliedDiscount > 0 && (
                          <div className="flex justify-between text-emerald-400">
                            <span>Promo Discount ({(appliedDiscount * 100).toFixed(0)}%):</span>
                            <span className="font-mono">-${selectedEvent.price * bookingQty * appliedDiscount}</span>
                          </div>
                        )}
                        <div className="flex justify-between font-bold border-t border-slate-800 pt-1.5 text-sm">
                          <span className="text-slate-300 font-display">Billed Total:</span>
                          <span className="font-mono text-indigo-400">
                            ${(selectedEvent.price * bookingQty * (1 - appliedDiscount)).toFixed(2)}
                          </span>
                        </div>
                      </div>

                      {bookingError && (
                        <p className="text-[10px] text-rose-400 bg-rose-950/20 p-2 rounded-lg border border-rose-900 leading-tight">
                          ⚠️ {bookingError}
                        </p>
                      )}

                      <button
                        onClick={handleInitiateBooking}
                        disabled={selectedEvent.price > 0 && selectedSeats.length === 0}
                        className="w-full bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-750 text-white font-bold py-3 px-4 rounded-xl cursor-pointer shadow-md transition disabled:opacity-50 text-xs text-center flex items-center justify-center gap-1.5"
                      >
                        {selectedEvent.price === 0 ? "Claim Free Passes" : "Verify & Proceed to Checkout →"}
                      </button>
                      {selectedSeats.length === 0 && selectedEvent.price > 0 && (
                        <p className="text-[9px] text-indigo-300 text-center select-none font-medium">Please select auditorium seats to proceed.</p>
                      )}
                    </div>
                  ) : (
                    /* STEP 2: GATEWAY PAYMENT SUMMARY SCREEN */
                    <div className="space-y-5 animate-scale-up text-slate-300">
                      <div className="flex items-center gap-1.5 text-xs text-indigo-400 border-b border-indigo-950/80 pb-2 mb-2 font-bold uppercase">
                        <Gift size={13} />
                        <span>Select Merchant Provider</span>
                      </div>

                      <div className="grid grid-cols-3 gap-2">
                        {(["Stripe", "PayPal", "Razorpay"] as const).map((method) => (
                          <button
                            key={method}
                            onClick={() => setPaymentMethod(method)}
                            className={`p-2 border rounded-xl flex flex-col items-center justify-center gap-1 text-[10px] transition cursor-pointer font-bold ${
                              paymentMethod === method
                                ? "bg-slate-900 border-indigo-500 text-white shadow-inner scale-102"
                                : "bg-slate-755 border-slate-700 hover:border-slate-500 text-slate-400"
                            }`}
                          >
                            <span className="text-[11px] font-black">{method}</span>
                          </button>
                        ))}
                      </div>

                      <div className="bg-slate-900 border border-slate-750 p-3.5 rounded-xl space-y-2.5">
                        <div className="text-xs space-y-1">
                          <p className="text-slate-400">Order: <span className="font-semibold text-slate-200">{selectedEvent.title}</span></p>
                          <p className="text-slate-400">Passes: <span className="font-mono text-slate-200">{bookingQty} Check-Ins</span></p>
                          {selectedSeats.length > 0 && (
                            <p className="text-slate-400 font-mono text-[10px] text-cyan-400">Allocated: {selectedSeats.join(", ")}</p>
                          )}
                        </div>
                        <div className="border-t border-slate-800 pt-2 flex justify-between font-bold text-sm">
                          <span className="text-slate-300">Total Billed:</span>
                          <span className="font-mono text-emerald-400">
                            ${(activeBooking?.totalPrice || 0) * (1 - appliedDiscount)}
                          </span>
                        </div>
                      </div>

                      {/* Payment simulator actions */}
                      <div className="space-y-2.5">
                        <button
                          onClick={handleCompletePayment}
                          disabled={isPaying}
                          className="w-full bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black py-3 px-4 rounded-xl cursor-pointer shadow-md transition disabled:opacity-50 text-xs uppercase flex items-center justify-center gap-1.5"
                        >
                          {isPaying ? (
                            <>
                              <RefreshCw size={13} className="animate-spin" />
                              <span>Charging Account Securely...</span>
                            </>
                          ) : (
                            <span>Simulate Instant Payment Now</span>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => setPaymentStep(false)}
                          className="w-full bg-slate-700 hover:bg-slate-600 text-slate-300 text-xs font-semibold py-2 rounded-xl transition cursor-pointer"
                        >
                          Change Seating / Back
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="bg-slate-900/40 p-3 border border-slate-700/60 rounded-2xl text-[10px] text-slate-400 leading-normal font-mono text-center">
                    🔒 Gateway uses SHA-256 certificate encryption logs. Demoreceived funds are local.
                  </div>
                </div>

                {/* Box 5: Helpful organizer contacts panel */}
                <div className="bg-slate-850 border border-slate-800 p-4 rounded-3xl flex items-center gap-3">
                  <div className="w-10 h-10 bg-slate-800 border border-slate-700 rounded-lg flex items-center justify-center text-indigo-400">
                    <UserIcon size={18} />
                  </div>
                  <div className="min-w-0 flex-1 text-xs">
                    <p className="text-slate-500 uppercase font-mono font-bold text-[9px] tracking-wider leading-none">Organizer</p>
                    <p className="font-bold text-slate-200 mt-1">{selectedEvent.organizerName}</p>
                    <p className="text-slate-400 font-mono text-[9px]">Verified EventHub Partner</p>
                  </div>
                </div>

              </div>

            </div>

          </div>
        ) : (
          /* ==========================================
              DEFAULT LANDING OR BENTO LAYOUT VIEWS
              ========================================== */
          <div className="space-y-6">

            {/* Quick Hero Header banner with Bento aesthetics (visible only on browse) */}
            {mainView === "browse" && (
              <div className="bg-indigo-900/20 border border-slate-800 p-8 rounded-3xl relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl" />
                <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-indigo-500/5 rounded-full blur-3xl" />
                
                <div className="space-y-2 z-10">
                  <span className="bg-indigo-500/10 text-indigo-400 font-mono text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                    Ecosystem Sandbox Preseed
                  </span>
                  <h2 className="text-4xl font-extrabold tracking-tight font-display text-white italic leading-tight">
                    EventHub Bento Experience
                  </h2>
                  <p className="text-slate-400 text-sm max-w-xl">
                    Deploy, organize, check-in, and review. Toggle Sandbox Profiles above to immediately test premium workflows without code compiles.
                  </p>
                </div>
                
                <div className="flex gap-2.5 z-10 flex-wrap">
                  <button
                    onClick={() => {
                      if (currentUser?.role === "Organizer") {
                        setMainView("organizer");
                        setShowCreateModal(true);
                      } else {
                        alert("To simulate direct event creation, please click the 'Organizer Profile (Sarah)' above!");
                      }
                    }}
                    className="bg-white text-slate-900 font-bold px-5 py-2.5 rounded-2xl hover:bg-slate-100 transition shadow-lg text-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus size={15} className="stroke-[3]" />
                    <span>Create New Event</span>
                  </button>
                  <button
                    onClick={() => {
                      if (currentUser) {
                        setMainView("tickets");
                      } else {
                        alert("Please select a user sandbox model to display booked receipts!");
                      }
                    }}
                    className="bg-slate-800 hover:bg-slate-700 border border-slate-700/50 text-slate-100 font-semibold px-4 py-2.5 rounded-2xl transition text-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <Ticket size={15} />
                    <span>My Booked Tickets</span>
                  </button>
                </div>
              </div>
            )}

            {/* ==========================================
                TAB: BROWSE AND DISCOVERY
                ========================================== */}
            {mainView === "browse" && (
              <div className="space-y-6">
                
                {/* Search & Filter Bento Module */}
                <div className="bg-slate-800 border border-slate-800 p-5 rounded-3xl grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                  
                  {/* Search Title */}
                  <div className="md:col-span-4 relative">
                    <Search className="absolute left-3.5 top-3 text-slate-500" size={15} />
                    <input
                      type="text"
                      placeholder="Search events, city, or venue..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full bg-slate-900 text-slate-200 text-xs px-10 py-2.5 rounded-xl border border-slate-700 focus:outline-hidden focus:border-indigo-400 placeholder-slate-500"
                    />
                  </div>

                  {/* Category Filter list */}
                  <div className="md:col-span-5 flex gap-1.5 flex-wrap overflow-x-auto">
                    {[
                      { id: "all", label: "🌍 All Categories" },
                      { id: "tech", label: "💻 Tech" },
                      { id: "concerts", label: "🎵 Concerts" },
                      { id: "food", label: "🍕 Food" },
                      { id: "arts", label: "🎨 Arts" },
                      { id: "sports", label: "⚽ Sports" }
                    ].map((cat) => (
                      <button
                        key={cat.id}
                        onClick={() => setSelectedCategory(cat.id)}
                        className={`text-xs px-3 py-1.5 rounded-lg font-medium transition cursor-pointer ${
                          selectedCategory === cat.id
                            ? "bg-indigo-600 text-white font-bold"
                            : "bg-slate-900 border border-slate-850 hover:bg-slate-750 text-slate-300"
                        }`}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>

                  {/* Type Filter selector */}
                  <div className="md:col-span-3 flex justify-end gap-2 text-xs w-full">
                    <select
                      value={selectedType}
                      onChange={(e) => setSelectedType(e.target.value)}
                      className="bg-slate-900 text-slate-300 border border-slate-700 rounded-xl px-3 py-2 text-xs focus:outline-hidden w-full cursor-pointer"
                    >
                      <option value="all">🎟 All Formats</option>
                      <option value="free">💰 Free Admissions</option>
                      <option value="paid">💳 Paid Passes</option>
                      <option value="online">💻 Hybrid / Online</option>
                      <option value="offline">🏢 In-Person Venues</option>
                    </select>

                    <button
                      onClick={fetchEvents}
                      className="p-2 bg-slate-900 text-slate-400 hover:text-white border border-slate-700 hover:bg-slate-750 rounded-xl cursor-pointer"
                      title="Reload feed"
                    >
                      <RefreshCw size={13} />
                    </button>
                  </div>

                </div>

                {/* Events list Grid (Bento Boxes layout) */}
                {isLoadingEvents ? (
                  <div className="text-center py-16 space-y-3">
                    <RefreshCw size={40} className="text-indigo-400 animate-spin mx-auto" />
                    <p className="text-xs text-slate-400 font-mono">Loading dynamic events from DB state...</p>
                  </div>
                ) : filteredEvents.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredEvents.map((e) => {
                      // calc rating precalculation
                      return (
                        <div
                          key={e.id}
                          id={`event-card-${e.id}`}
                          onClick={() => fetchEventDetails(e.id, true)}
                          className="bg-slate-800 rounded-3xl p-5 border border-slate-800 flex flex-col justify-between hover:scale-102 hover:border-slate-700 transition duration-300 shadow-sm cursor-pointer relative overflow-hidden"
                        >
                          <div className="space-y-4">
                            {/* Banner container */}
                            <div className="w-full h-42 rounded-2xl overflow-hidden relative">
                              <img
                                src={e.bannerImage}
                                alt={e.title}
                                className="w-full h-full object-cover transition duration-300 hover:scale-105"
                              />
                              <div className="absolute top-2.5 right-2.5 p-1 bg-slate-900/60 backdrop-blur-xs rounded-full">
                                <button
                                  onClick={(clickEvent) => handleWishlistToggle(e.id, clickEvent)}
                                  className="w-8 h-8 rounded-full border border-slate-700 flex items-center justify-center text-slate-400 hover:text-rose-500 hover:bg-slate-800 transition"
                                >
                                  <Heart
                                    size={14}
                                    fill={currentUser?.wishlist?.includes(e.id) ? "#ef4444" : "none"}
                                    className={currentUser?.wishlist?.includes(e.id) ? "text-rose-500" : ""}
                                  />
                                </button>
                              </div>
                              <div className="absolute bottom-2 left-2 flex gap-1 items-center">
                                <span className="bg-indigo-600 text-[9px] font-mono font-black text-white px-2 py-0.5 rounded-full uppercase tracking-wider select-all">
                                  {e.category}
                                </span>
                              </div>
                            </div>

                            {/* Info */}
                            <div className="space-y-1">
                              <div className="flex items-center justify-between">
                                <span className="text-[10px] text-indigo-400 font-semibold uppercase font-mono tracking-wider">{e.date}</span>
                                {e.status === "Pending" && (
                                  <span className="text-[9px] font-mono text-amber-400 bg-amber-950/40 px-2 py-0.5 rounded-full border border-amber-900 uppercase font-black">
                                    PENDING APPROVAL
                                  </span>
                                )}
                              </div>
                              <h3 className="text-base font-bold font-display text-slate-100 hover:text-indigo-400 transition truncate italic">
                                {e.title}
                              </h3>
                              <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                                {e.description}
                              </p>
                            </div>
                          </div>

                          <div className="flex justify-between items-end border-t border-slate-700/50 pt-3.5 mt-4">
                            <div className="space-y-0.5">
                              <p className="text-[9px] text-slate-500 uppercase font-mono font-medium">Entrance Price</p>
                              <p className="text-sm font-black text-white italic font-display">
                                {e.price === 0 ? "Free Access" : `$${e.price}`}
                              </p>
                            </div>
                            <span className="text-[10px] text-indigo-400 font-bold hover:underline flex items-center gap-1.5">
                              <span>Ticket Details</span>
                              <ChevronRight size={12} className="stroke-[3]" />
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-20 bg-slate-855 border border-slate-805 rounded-3xl space-y-3.5">
                    <p className="text-slate-400 text-xs italic">
                      No active events match the selected filters or search queries.
                    </p>
                    <button
                      onClick={() => { setSelectedCategory("all"); setSelectedType("all"); setSearchQuery(""); }}
                      className="text-xs text-indigo-400 hover:underline font-semibold"
                    >
                      Reset Filter Criteria
                    </button>
                  </div>
                )}

              </div>
            )}

            {/* ==========================================
                TAB: WISHLIST ONLY
                ========================================== */}
            {mainView === "wishlist" && (
              <div className="space-y-4">
                <div className="flex justify-between items-center pb-2 border-b border-slate-800">
                  <div>
                    <h3 className="text-xl font-black font-display text-slate-100 italic">Saved Event Wishlist</h3>
                    <p className="text-xs text-slate-400">Your personalized watchlist dashboard</p>
                  </div>
                  <button
                    onClick={() => { setSelectedEvent(null); setMainView("browse"); setIsWishlistOnly(false); }}
                    className="text-xs text-indigo-400 hover:underline font-semibold"
                  >
                    Browse events ←
                  </button>
                </div>

                {filteredEvents.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredEvents.map((e) => (
                      <div
                        key={e.id}
                        onClick={() => fetchEventDetails(e.id, true)}
                        className="bg-slate-800 rounded-3xl p-5 border border-slate-800 cursor-pointer hover:border-slate-700 transition"
                      >
                        <div className="h-32 rounded-xl overflow-hidden mb-3">
                          <img src={e.bannerImage} className="w-full h-full object-cover" />
                        </div>
                        <span className="text-[9px] font-mono bg-indigo-900/60 text-indigo-400 px-2 py-0.5 rounded-full font-bold uppercase">{e.category}</span>
                        <h4 className="text-sm font-bold font-display mt-2 italic text-slate-200 truncate">{e.title}</h4>
                        <div className="flex justify-between items-center text-xs mt-3 pt-2.5 border-t border-slate-700/60">
                          <span className="font-bold text-slate-400">{e.price === 0 ? "Free" : `$${e.price}`}</span>
                          <span className="text-indigo-400 hover:underline flex items-center gap-1">Book ticket <ArrowRight size={10} /></span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-20 bg-slate-850 border border-slate-800 rounded-3xl text-slate-400 text-xs italic">
                    ⭐ Your personal watchlist is empty. Heart upcoming events to populate this list.
                  </div>
                )}
              </div>
            )}

            {/* ==========================================
                TAB: CLIENT BOOKED RECEIPTS / TICKETS
                ========================================== */}
            {mainView === "tickets" && (
              <div className="space-y-6">
                <div className="pb-2 border-b border-slate-800">
                  <h3 className="text-xl font-bold font-display text-slate-100 italic">Gate Pass Receipt Logs</h3>
                  <p className="text-xs text-slate-400">Pristine cryptographically generated badges. Use these values in the Organizer check-in scanner below!</p>
                </div>

                {myBookings.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {myBookings.map((b) => (
                      <div
                        key={b.id}
                        id={`ticket-${b.id}`}
                        className="bg-slate-855 rounded-3xl border border-slate-800 p-5 flex flex-col md:flex-row justify-between gap-6 relative overflow-hidden"
                      >
                        <div className="flex-1 space-y-4">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="bg-slate-800 text-[10px] font-mono text-cyan-400 px-2 py-0.5 rounded-full border border-slate-700 font-bold uppercase">
                                Ticket ID: {b.id}
                              </span>
                              {b.checkedIn ? (
                                <span className="bg-emerald-950 text-emerald-400 text-[9px] font-mono font-bold px-2 py-0.5 rounded-full border border-emerald-900 border-dashed animate-pulse">
                                  ● SCANNED
                                </span>
                              ) : (
                                <span className="bg-indigo-950 text-indigo-400 text-[9px] font-mono font-bold px-2 py-0.5 rounded-full border border-indigo-900 border-dashed">
                                  ● GATE ACTIVE
                                </span>
                              )}
                            </div>
                            <h4 className="text-base font-extrabold font-display text-slate-100 mt-1 italic">
                              {b.eventTitle}
                            </h4>
                          </div>

                          <div className="space-y-1.5 text-xs text-slate-300 font-sans">
                            <p className="flex items-center gap-1.5 truncate">
                              <MapPin size={12} className="text-indigo-400" />
                              <span className="text-slate-400">Venue:</span> {b.eventVenue}
                            </p>
                            <p className="flex items-center gap-1.5">
                              <Calendar size={12} className="text-indigo-400" />
                              <span className="text-slate-400">Date:</span> {b.eventDate}
                            </p>
                            {b.seatsBooked.length > 0 && (
                              <p className="flex items-center gap-1.5 text-cyan-400 font-mono text-[10px]">
                                <CheckSquare size={12} />
                                <span>Seats:</span> {b.seatsBooked.join(", ")}
                              </p>
                            )}
                          </div>

                          <div className="flex gap-2.5 pt-2">
                            <button
                              onClick={() => handleDownloadTicketReceipt(b)}
                              className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-750 border border-slate-700 hover:border-slate-600 text-[11px] font-semibold text-slate-300 rounded-xl flex items-center gap-1 transition cursor-pointer"
                              title="Export local Receipt as plain text file"
                            >
                              <Download size={12} />
                              <span>Save PDF Receipt</span>
                            </button>

                            {b.paymentStatus === "Paid" && (
                              <button
                                onClick={() => handleCancelBooking(b.id)}
                                className="px-3.5 py-1.5 bg-rose-950/20 hover:bg-rose-950/40 text-[11px] font-semibold text-rose-400 rounded-xl transition cursor-pointer flex items-center justify-center gap-1"
                              >
                                <Trash2 size={12} />
                                <span>Cancel Registration</span>
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Interactive Dynamic QR Badge */}
                        <div className="flex flex-col items-center justify-center bg-slate-900/60 p-3 rounded-2xl border border-slate-800">
                          <QrCodeGenerator value={b.qrCode} size={110} />
                          <p className="text-[8px] font-mono text-slate-500 uppercase tracking-wider mt-1 cursor-all">CODE: {b.qrCode}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-20 bg-slate-850 border border-slate-800 rounded-3xl text-slate-400 text-xs italic space-y-4">
                    <p>🎫 You haven't booked any ticketing gate passes yet.</p>
                    <button
                      onClick={() => setMainView("browse")}
                      className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs py-2 px-4 rounded-xl cursor-pointer"
                    >
                      Book Your First Event Passage
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* ==========================================
                TAB: EVENT ORGANIZER PORTAL CONSOLE (Sarah)
                ========================================== */}
            {mainView === "organizer" && currentUser?.role === "Organizer" && (
              <div className="space-y-6">
                
                {/* Visual stats panel block */}
                {organizerStats && (
                  <AnalyticsCharts stats={organizerStats} />
                )}

                {/* Dashboard Operations Grid Split */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  
                  {/* Left Column: Management Events List (2-Col wide) */}
                  <div className="lg:col-span-2 bg-slate-850 border border-slate-800 rounded-3xl p-6 space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                      <div>
                        <h3 className="text-sm font-bold uppercase tracking-widest text-slate-400 font-display">Manage Active Created Venues</h3>
                        <p className="text-[11px] text-slate-500 mt-0.5">Edit capacity, price thresholds, or initiate dynamic deletions</p>
                      </div>
                      <button
                        onClick={() => { setEditingEvent(null); setShowCreateModal(true); }}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-3 py-1.5 rounded-xl cursor-pointer flex items-center gap-1 transition"
                      >
                        <Plus size={13} className="stroke-[3]" />
                        <span>Create Live Session</span>
                      </button>
                    </div>

                    <div className="space-y-3.5 max-h-120 overflow-y-auto pr-1">
                      {events.filter(e => e.organizerId === currentUser.id).length > 0 ? (
                        events.filter(e => e.organizerId === currentUser.id).map((e) => (
                          <div key={e.id} className="p-4 bg-slate-900 border border-slate-800/80 rounded-2xl flex items-center justify-between gap-4">
                            <div className="flex items-center gap-3.5 min-w-0">
                               <img src={e.bannerImage} className="w-12 h-12 rounded-xl object-cover" />
                              <div className="min-w-0 text-xs">
                                <span className={`inline-block font-mono text-[8px] font-black px-1.5 py-0.5 rounded-xs uppercase ${
                                  e.status === "Approved" ? "bg-emerald-900 text-emerald-400" : "bg-amber-900 text-amber-400"
                                }`}>
                                  {e.status}
                                </span>
                                <h4 className="font-bold text-slate-200 mt-1 truncate">{e.title}</h4>
                                <p className="text-slate-500 truncate">{e.venue} • {e.date}</p>
                              </div>
                            </div>

                            <div className="flex gap-2">
                              <button
                                onClick={() => handleTriggerEdit(e)}
                                className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[11px] font-bold text-slate-300 rounded-lg transition"
                                title="Edit Event Details"
                              >
                                <Edit2 size={12} />
                              </button>

                              {e.status !== "Cancelled" ? (
                                <button
                                  onClick={() => handleDeleteEvent(e.id, "cancel")}
                                  className="px-2.5 py-1.5 bg-red-950/20 text-red-400 border border-red-900/40 text-[11px] font-bold rounded-lg transition"
                                  title="Mark Cancelled"
                                >
                                  Cancel
                                </button>
                              ) : (
                                <button
                                  onClick={() => handleDeleteEvent(e.id, "delete")}
                                  className="px-2.5 py-1.5 bg-red-900 text-slate-100 text-[11px] font-bold rounded-lg transition"
                                  title="Permanent purge"
                                >
                                  <Trash2 size={12} />
                                </button>
                              )}
                            </div>
                          </div>
                        ))
                      ) : (
                        <p className="text-xs text-slate-500 italic py-10 text-center">No events created by this profile yet. Click create above!</p>
                      )}
                    </div>
                  </div>

                  {/* Right Column: GATE SCANNER TICKET PORTAL SIMULATOR */}
                  <div className="space-y-6">
                    <div className="bg-slate-850 border border-slate-800 rounded-3xl p-6 space-y-4">
                      <div>
                        <h3 className="text-sm font-bold uppercase tracking-widest text-slate-400 font-display">Gate Ticket Scanner</h3>
                        <p className="text-[11px] text-slate-500 mt-0.5">Live checking simulator for attendees</p>
                      </div>

                      <ScannerSimulator
                        onScanSuccess={() => {
                          fetchOrganizerStats();
                          fetchUserBookings();
                        }}
                        availableBookings={myBookings}
                      />
                    </div>
                  </div>

                </div>

              </div>
            )}

            {/* ==========================================
                TAB: PLATFORM PLATINUM ADMIN VIEW (Marcus)
                ========================================== */}
            {mainView === "admin" && currentUser?.role === "Admin" && adminStats && (
              <div className="space-y-6">
                
                {/* Standard grid analytics summary */}
                <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                  <div className="bg-slate-850 p-4 rounded-2xl border border-slate-800/80">
                    <p className="text-[9px] text-slate-500 font-mono font-bold uppercase">Accounts</p>
                    <p className="text-2xl font-black text-white mt-1">{adminStats.totalUsers}</p>
                  </div>
                  <div className="bg-slate-850 p-4 rounded-2xl border border-slate-800/80">
                    <p className="text-[9px] text-slate-500 font-mono font-bold uppercase">Organizers</p>
                    <p className="text-2xl font-black text-white mt-1">{adminStats.totalOrganizers}</p>
                  </div>
                  <div className="bg-slate-850 p-4 rounded-2xl border border-slate-800/80">
                    <p className="text-[9px] text-slate-500 font-mono font-bold uppercase">Total events</p>
                    <p className="text-2xl font-black text-white mt-1">{adminStats.totalEvents}</p>
                  </div>
                  <div className="bg-slate-850 p-4 rounded-2xl border border-slate-800/80">
                    <p className="text-[9px] text-slate-500 font-mono font-bold uppercase">Active events</p>
                    <p className="text-2xl font-black text-emerald-400 mt-1">{adminStats.activeEvents}</p>
                  </div>
                  <div className="bg-slate-850 p-4 rounded-2xl border border-slate-800/80 col-span-2 lg:col-span-1">
                    <p className="text-[9px] text-slate-500 font-mono font-bold uppercase">Gross revenue</p>
                    <p className="text-2xl font-black text-violet-400 mt-1">${adminStats.revenue}</p>
                  </div>
                </div>

                {/* Users List & Event Queue Grid split */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  
                  {/* Left Box: Users Database Log */}
                  <div className="bg-slate-850 border border-slate-800 rounded-3xl p-6 space-y-4">
                    <div>
                      <h3 className="text-sm font-bold uppercase tracking-widest text-slate-400 font-display">Simulated Users Registry</h3>
                      <p className="text-[11px] text-slate-500 mt-0.5">Toggle administrative access or mock ban/block credentials</p>
                    </div>

                    <div className="space-y-3 max-h-100 overflow-y-auto pr-1">
                      {adminStats.users && adminStats.users.map((u: any) => {
                        const isBlocked = u.name.startsWith("[BLOCKED]");
                        return (
                          <div key={u.id} className="p-3 bg-slate-900 border border-slate-800/80 rounded-xl flex items-center justify-between text-xs">
                            <div className="truncate">
                              <p className={`font-bold ${isBlocked ? "text-rose-400 line-through" : "text-slate-200"}`}>{u.name}</p>
                              <p className="text-slate-500 font-mono text-[10px] truncate">{u.email} • {u.role}</p>
                            </div>

                            <div className="flex gap-2">
                              {!isBlocked ? (
                                <>
                                  {u.role !== "Admin" && (
                                    <button
                                      onClick={() => handleAdminUpdateUser(u.id, "Admin")}
                                      className="px-2 py-1 bg-violet-950 text-violet-400 text-[9px] font-bold rounded-lg"
                                    >
                                      Promote Admin
                                    </button>
                                  )}
                                  {u.role !== "Organizer" && (
                                    <button
                                      onClick={() => handleAdminUpdateUser(u.id, "Organizer")}
                                      className="px-2 py-1 bg-indigo-950 text-indigo-400 text-[9px] font-bold rounded-lg"
                                    >
                                      Organizer
                                    </button>
                                  )}
                                  <button
                                    onClick={() => handleAdminUpdateUser(u.id, "Blocked")}
                                    className="px-2 py-1 bg-red-950/20 text-rose-400 text-[9px] font-bold rounded-lg border border-red-900/30"
                                  >
                                    Block
                                  </button>
                                </>
                              ) : (
                                <button
                                  onClick={() => handleAdminUpdateUser(u.id, "User")}
                                  className="px-2 py-1 bg-emerald-950 text-emerald-400 text-[9px] font-bold rounded-lg"
                                >
                                  Unblock
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Right Box: Platforms Events Review Panel */}
                  <div className="bg-slate-850 border border-slate-800 rounded-3xl p-6 space-y-4">
                    <div>
                      <h3 className="text-sm font-bold uppercase tracking-widest text-slate-400 font-display">Approval Work Queue</h3>
                      <p className="text-[11px] text-slate-500 mt-0.5">Authoritative action logs for pending summit requests</p>
                    </div>

                    <div className="space-y-3 max-h-100 overflow-y-auto pr-1">
                      {adminStats.events && adminStats.events.map((e: any) => (
                        <div key={e.id} className="p-3 bg-slate-900 border border-slate-800/80 rounded-xl text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="min-w-0 flex-1">
                            <div className="flex gap-1 items-center">
                              <span className={`inline-block font-mono text-[8px] font-black px-1.5 py-0.5 rounded-xs uppercase ${
                                e.status === "Approved" ? "bg-emerald-900 text-emerald-400" : "bg-amber-900 text-amber-400"
                              }`}>
                                {e.status}
                              </span>
                              <span className="text-slate-500 font-mono text-[10px]">({e.category})</span>
                            </div>
                            <h4 className="font-bold text-slate-200 mt-1 truncate">{e.title}</h4>
                            <p className="text-slate-500 truncate">{e.organizerName} • Venue: {e.venue}</p>
                          </div>

                          <div className="flex gap-2 flex-shrink-0">
                            {e.status !== "Approved" && (
                              <button
                                onClick={() => handleAdminApproveEvent(e.id, "Approved")}
                                className="px-2.5 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-slate-950 text-[10px] font-black rounded-lg transition"
                              >
                                Approve
                              </button>
                            )}
                            {e.status !== "Cancelled" && (
                              <button
                                onClick={() => handleAdminApproveEvent(e.id, "Cancelled")}
                                className="px-2.5 py-1.5 bg-red-950/20 text-red-400 border border-red-900/40 text-[10px] font-bold rounded-lg transition"
                              >
                                Cancel Event
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>

              </div>
            )}

          </div>
        )}

      </main>

      {/* ==========================================
          MODAL: CREATE / EDIT LIVE EVENT FORM
          ========================================== */}
      {showCreateModal && (
        <div id="create-modal-overlay" className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto animate-fade-in">
          <div className="bg-slate-850 border border-slate-700/80 rounded-3xl w-full max-w-xl p-6 md:p-8 space-y-6 shadow-2xl relative my-8">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-lg font-black font-display text-white italic">
                {editingEvent ? "Modify Live Event Ledger" : "Inscribe Premium Event"}
              </h3>
              <button
                onClick={() => { setShowCreateModal(false); setEditingEvent(null); }}
                className="text-slate-400 hover:text-white font-mono text-xs p-1"
              >
                [Esc / Close]
              </button>
            </div>

            <form onSubmit={handleCreateEventSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                <div className="md:col-span-2">
                  <label className="block text-[10px] font-mono text-slate-400 uppercase font-black mb-1">Event Summit Title *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Scaling Neurons with Transformers"
                    value={newEventTitle}
                    onChange={(e) => setNewEventTitle(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs focus:outline-hidden text-slate-200"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-slate-400 uppercase font-black mb-1">Category Code *</label>
                  <select
                    value={newEventCat}
                    onChange={(e) => setNewEventCat(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs focus:outline-hidden text-slate-200 cursor-pointer"
                  >
                    <option value="Tech">💻 Tech Conferences</option>
                    <option value="Concerts">🎵 Music Concerts</option>
                    <option value="Food">🍕 Gastronomy & Food</option>
                    <option value="Arts">🎨 Traditional Fine Arts</option>
                    <option value="Sports">⚽ Regional Sports / Athletics</option>
                    <option value="Parties">🎉 Night Parties</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-slate-400 uppercase font-black mb-1">Custom Banner Image URL</label>
                  <input
                    type="url"
                    placeholder="e.g. https://images.unsplash.com/..."
                    value={newEventBanner}
                    onChange={(e) => setNewEventBanner(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs focus:outline-hidden text-slate-200"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-[10px] font-mono text-slate-400 uppercase font-black mb-1">Summit Venue / Assembly Center *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Silicon Valley Center or Online (Google Meet Link)"
                    value={newEventVenue}
                    onChange={(e) => setNewEventVenue(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs focus:outline-hidden text-slate-200"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-slate-400 uppercase font-black mb-1">Official Event Date *</label>
                  <input
                    type="date"
                    required
                    value={newEventDate}
                    onChange={(e) => setNewEventDate(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs focus:outline-hidden text-slate-200"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-slate-400 uppercase font-black mb-1">Start Time (UTC) *</label>
                  <input
                    type="time"
                    required
                    value={newEventTime}
                    onChange={(e) => setNewEventTime(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs focus:outline-hidden text-slate-200"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-slate-400 uppercase font-black mb-1">Base Price per Ticket ($ USD) *</label>
                  <input
                    type="number"
                    required
                    min="0"
                    placeholder="Use 0 for Free Access"
                    value={newEventPrice}
                    onChange={(e) => setNewEventPrice(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs focus:outline-hidden text-slate-200"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-slate-400 uppercase font-black mb-1">Auditorium Pass Capacity *</label>
                  <input
                    type="number"
                    required
                    min="1"
                    placeholder="e.g. 100"
                    value={newEventCapacity}
                    onChange={(e) => setNewEventCapacity(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs focus:outline-hidden text-slate-200"
                  />
                </div>

              </div>

              {/* Gemini AI Autofill integration wrapper */}
              <div className="pt-2">
                <AiWizard
                  title={newEventTitle}
                  category={newEventCat}
                  venue={newEventVenue}
                  onDescriptionGenerated={(desc) => setNewEventDesc(desc)}
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[10px] font-mono text-slate-400 uppercase font-black">Description & Highlights</label>
                <textarea
                  required
                  rows={4}
                  placeholder="Provide precise event context logs. You can use the AI generator above to automatically populate this field!"
                  value={newEventDesc}
                  onChange={(e) => setNewEventDesc(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs focus:outline-hidden text-slate-200 placeholder-slate-600 animate-fade-in"
                />
              </div>

              <div className="flex gap-2.5 pt-4">
                <button
                  type="submit"
                  disabled={isCreatingEvent}
                  className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-55 font-black text-xs text-white rounded-xl cursor-pointer uppercase transition"
                >
                  {isCreatingEvent ? "Writing registers..." : "Commit Live Ledger"}
                </button>
                <button
                  type="button"
                  onClick={() => { setShowCreateModal(false); setEditingEvent(null); }}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl transition cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==========================================
          FOOTER DESIGN RAIL BOUNDARIES
          ========================================== */}
      <footer id="platform-footer" className="bg-slate-950 border-t border-slate-850 py-8 px-6 text-xs text-slate-500 text-center">
        <div id="footer-inner" className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2 select-text font-serif">
            <span className="font-bold text-slate-400">EventHub Global Ticketing</span>
            <span>•</span>
            <span>Real-time Secure Sandbox Protocol</span>
          </div>
          <p className="font-mono text-[9px] text-slate-600 select-text">
            © 2026 EventHub Inc. Designed with premium visual Bento systems. Dynamic client persistence activated.
          </p>
        </div>
      </footer>

    </div>
  );
}
