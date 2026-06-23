import fs from "fs";
import path from "path";
import { GoogleGenAI } from "@google/genai";
import { User, Event, Booking, Payment, Review } from "./types";

export interface DatabaseState {
  users: User[];
  events: Event[];
  bookings: Booking[];
  payments: Payment[];
  reviews: Review[];
  categories: string[];
}

// File path for persistence in container environment
const DB_FILE = path.join(process.cwd(), "data.json");

// Default initial state for a clean, rich starting experience
const DEFAULT_DATABASE: DatabaseState = {
  users: [
    {
      id: "usr-1",
      name: "Alex Johnson",
      email: "user@eventhub.com",
      role: "User",
      phone: "+1 (555) 0192",
      profileImage: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=150",
      createdAt: "2026-05-10T12:00:00Z",
      wishlist: ["evt-1", "evt-4"]
    },
    {
      id: "usr-2",
      name: "Sarah Jenkins (Spark Events)",
      email: "organizer@eventhub.com",
      role: "Organizer",
      phone: "+1 (555) 7741",
      profileImage: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=150",
      createdAt: "2026-05-15T09:30:00Z",
      wishlist: []
    },
    {
      id: "usr-3",
      name: "Marcus Sterling",
      email: "admin@eventhub.com",
      role: "Admin",
      phone: "+1 (555) 9988",
      profileImage: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=150",
      createdAt: "2026-05-01T08:00:00Z",
      wishlist: []
    }
  ],
  events: [
    {
      id: "evt-1",
      title: "TechNexus Global Summit 2026",
      description: "The largest gathering of tech industry professionals, developers, and AI researchers. Dive deep into the next wave of neural scaling, decentralized models, quantum cryptography, and spatial interfaces. Network with leading founders and access custom dynamic tech labs.",
      category: "Tech",
      venue: "Silicon Valley Convention Center & Online",
      date: "2026-07-15",
      time: "09:00",
      price: 249,
      availableSeats: 350,
      capacity: 500,
      organizerId: "usr-2",
      organizerName: "Spark Events",
      bannerImage: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&q=80&w=800",
      status: "Approved"
    },
    {
      id: "evt-2",
      title: "Neon Pulse Music Festival",
      description: "An spectacular multi-stage electronic music showcase. Featuring stunning laser projections, custom synthwave systems, visual-kinetic domes, and top-tier ambient trance artists playing under the summer stars. Prepare for a full multi-sensory environment.",
      category: "Concerts",
      venue: "Brooklyn Outdoor Amphitheater, NY",
      date: "2026-08-02",
      time: "17:00",
      price: 85,
      availableSeats: 120,
      capacity: 250,
      organizerId: "usr-2",
      organizerName: "Spark Events",
      bannerImage: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&q=80&w=800",
      status: "Approved"
    },
    {
      id: "evt-3",
      title: "Global Gastronomy Tasting Fair",
      description: "Savor gourmet cuisines crafted by award-winning global chefs representing 18 nations. Tickets include 5 custom tasting portions, premium masterclasses in pastry and plating, live jazz, and select artisanal beverage pairings curated by expert sommeliers.",
      category: "Food",
      venue: "Union Square Marketplace, San Francisco",
      date: "2026-07-28",
      time: "11:30",
      price: 45,
      availableSeats: 8,
      capacity: 100,
      organizerId: "usr-2",
      organizerName: "Spark Events",
      bannerImage: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&q=80&w=800",
      status: "Approved"
    },
    {
      id: "evt-4",
      title: "Contemporary Realism Art Salon",
      description: "An elegant evening exhibition showcasing dynamic realism work, custom stereoscopic projections, and architectural sculptures from leading modern visualists. Includes complementary artisan cheese spreads and live instrumental performance. Register for free entry.",
      category: "Arts",
      venue: "The Met Gallery Hub, NYC",
      date: "2026-07-10",
      time: "18:00",
      price: 0,
      availableSeats: 42,
      capacity: 150,
      organizerId: "usr-2",
      organizerName: "Spark Events",
      bannerImage: "https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?auto=format&fit=crop&q=80&w=800",
      status: "Approved"
    },
    {
      id: "evt-5",
      title: "National Arena Soccer Finals",
      description: "The official championship game of the regional soccer league. Live pre-show activities, massive fan zones, halftime shows, exclusive team shop clearances, and live post-game trophy presentation. Book fast, limited tickets remain.",
      category: "Sports",
      venue: "Metropolitan Stadium, Chicago",
      date: "2026-09-05",
      time: "15:00",
      price: 110,
      availableSeats: 0,
      capacity: 300,
      organizerId: "usr-2",
      organizerName: "Spark Events",
      bannerImage: "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&q=80&w=800",
      status: "Approved"
    },
    {
      id: "evt-6",
      title: "Generative Systems & AI Workshop",
      description: "Build, deploy, and fine-tune lightweight open models in a hands-on lab. Code along with developers building agentic interfaces and real-time structured schema systems. Prerequisite: Basic knowledge of Node.js and client API setups.",
      category: "Tech",
      venue: "Online Webinar (Google Meet Link Provided)",
      date: "2026-07-22",
      time: "14:00",
      price: 25,
      availableSeats: 250,
      capacity: 250,
      organizerId: "usr-2",
      organizerName: "Spark Events",
      bannerImage: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=800",
      status: "Pending"
    }
  ],
  bookings: [
    {
      id: "bkg-1",
      userId: "usr-1",
      userName: "Alex Johnson",
      userEmail: "user@eventhub.com",
      eventId: "evt-2",
      eventTitle: "Neon Pulse Music Festival",
      eventDate: "2026-08-02",
      eventVenue: "Brooklyn Outdoor Amphitheater, NY",
      ticketQuantity: 2,
      totalPrice: 170,
      paymentStatus: "Paid",
      qrCode: "EHB-HSH-771891-NEON",
      bookingDate: "2026-06-21T15:42:00Z",
      seatsBooked: ["A-3", "A-4"],
      checkedIn: false
    },
    {
      id: "bkg-2",
      userId: "usr-1",
      userName: "Alex Johnson",
      userEmail: "user@eventhub.com",
      eventId: "evt-3",
      eventTitle: "Global Gastronomy Tasting Fair",
      eventDate: "2026-07-28",
      eventVenue: "Union Square Marketplace, San Francisco",
      ticketQuantity: 1,
      totalPrice: 45,
      paymentStatus: "Paid",
      qrCode: "EHB-HSH-332904-FOOD",
      bookingDate: "2026-06-22T09:12:00Z",
      seatsBooked: ["C-12"],
      checkedIn: true,
      checkedInAt: "2026-07-28T11:45:00Z"
    }
  ],
  payments: [
    {
      id: "pay-1",
      bookingId: "bkg-1",
      amount: 170,
      method: "Stripe",
      transactionId: "ch_3Mv8x6Lkd9K7Yx3d4LpW7R91",
      status: "Success",
      createdAt: "2026-06-21T15:42:00Z"
    },
    {
      id: "pay-2",
      bookingId: "bkg-2",
      amount: 45,
      method: "PayPal",
      transactionId: "PAY-9118KL78A2290S",
      status: "Success",
      createdAt: "2026-06-22T09:12:00Z"
    }
  ],
  reviews: [
    {
      id: "rev-1",
      userId: "usr-1",
      userName: "Alex Johnson",
      userImage: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=150",
      eventId: "evt-2",
      rating: 5,
      comment: "Absolutely visual masterpiece! High-powered visual art installations paired with immaculate sound architecture. Highly recommend!",
      createdAt: "2026-06-22T19:30:00Z"
    },
    {
      id: "rev-2",
      userId: "usr-1",
      userName: "Sophia Loren",
      userImage: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150",
      eventId: "evt-3",
      rating: 4,
      comment: "Incredible selection of delicate tapas and master wine pairings. It was crowded, but everything tasted delicious.",
      createdAt: "2026-06-22T21:15:00Z"
    }
  ],
  categories: ["Concerts", "Tech", "Food", "Sports", "Arts", "Parties"]
};

// Database state management
let cachedDatabase: DatabaseState | null = null;

export function loadDatabase(): DatabaseState {
  if (cachedDatabase) return cachedDatabase;

  try {
    if (fs.existsSync(DB_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(DB_FILE, "utf-8"));
      // Basic schema health check
      if (parsed && parsed.users && parsed.events && parsed.bookings) {
        cachedDatabase = parsed;
        return cachedDatabase!;
      }
    }
  } catch (error) {
    console.error("Error reading database file, resetting to defaults", error);
  }

  cachedDatabase = JSON.parse(JSON.stringify(DEFAULT_DATABASE));
  saveDatabase(cachedDatabase!);
  return cachedDatabase!;
}

export function saveDatabase(data: DatabaseState) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf-8");
    cachedDatabase = data;
  } catch (error) {
    console.error("Error saving database file", error);
  }
}

// Lazy Gemini client helper
let aiClient: GoogleGenAI | null = null;

export function getAI(): GoogleGenAI | null {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (key && key !== "MY_GEMINI_API_KEY") {
      aiClient = new GoogleGenAI({
        apiKey: key,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });
    }
  }
  return aiClient;
}

// Generate an AI description for a given event configuration
export async function generateAIDescription(
  title: string,
  category: string,
  venue: string,
  customPrompt?: string
): Promise<string> {
  const model = "gemini-3.5-flash";
  const gemini = getAI();

  if (!gemini) {
    // Elegant fallback if no key is supplied
    return `Get ready for an extraordinary ${category} event! Ranging from premium networking sessions to live professional discussions, '${title}' taking place at '${venue}' is bound to be a landmark occasion. Reserve your spot today to make sure you do not miss this highly anticipated experience.`;
  }

  const prompt = `Write a captivating, informative, and polished promotional description (approx 150-180 words) for an event.
Event Title: "${title}"
Category: "${category}"
Venue/Location: "${venue}"
${customPrompt ? `Additional Organizer Context: "${customPrompt}"` : ""}

Format your output as clean, enticing paragraphs. Highlight why attendees must purchase tickets and reserve seats early. Do not include headers, labels, or formatting markers like markdown titles.`;

  try {
    const response = await gemini.models.generateContent({
      model,
      contents: prompt,
      config: {
        temperature: 0.8,
        systemInstruction: "You are an expert marketing copywriter for premium ticketing platforms and summits.",
      },
    });
    return response.text?.trim() || "";
  } catch (err) {
    console.error("Gemini API error during generation", err);
    return `Join us at the spectacular '${title}'! Settle in for an unbelievable ${category} assembly at ${venue}. Don't miss this opportunity to meet top professionals and celebrate incredible breakthroughs. Select your tickets now!`;
  }
}

// Generate a themed banner image URL suggestion
export function getBannerCategorySuggestion(category: string): string {
  const bannerMapping: Record<string, string> = {
    Concerts: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&q=80&w=800",
    Tech: "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&q=80&w=800",
    Food: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&q=80&w=800",
    Sports: "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&q=80&w=800",
    Arts: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&q=80&w=800",
    Parties: "https://images.unsplash.com/photo-1496337589254-7e19d01cedcd?auto=format&fit=crop&q=80&w=800"
  };
  return bannerMapping[category] || "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&q=80&w=800";
}

// Generate simulated system wide metrics and statistics
export function getSystemAnalytics() {
  const db = loadDatabase();
  const totalUsers = db.users.length;
  const totalOrganizers = db.users.filter(u => u.role === "Organizer").length;
  const totalEvents = db.events.length;
  
  const activeEvents = db.events.filter(e => e.status === "Approved" && e.availableSeats > 0).length;
  const cancelledEvents = db.events.filter(e => e.status === "Cancelled").length;
  
  // Total Revenue calculation
  let revenue = 0;
  db.bookings.forEach(b => {
    if (b.paymentStatus === "Paid") {
      revenue += b.totalPrice;
    }
  });

  const todaysBookings = db.bookings.length;

  return {
    totalUsers,
    totalOrganizers,
    totalEvents,
    activeEvents,
    cancelledEvents,
    revenue,
    todaysBookings,
    categories: db.categories
  };
}
