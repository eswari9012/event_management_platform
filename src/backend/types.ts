export interface User {
  id: string;
  name: string;
  email: string;
  role: "User" | "Organizer" | "Admin";
  phone: string;
  profileImage: string;
  createdAt: string;
  wishlist: string[];
}

export interface Event {
  id: string;
  title: string;
  description: string;
  category: "Concerts" | "Tech" | "Food" | "Sports" | "Arts" | "Parties";
  venue: string;
  date: string;
  time: string;
  price: number;
  availableSeats: number;
  capacity: number;
  organizerId: string;
  organizerName: string;
  bannerImage: string;
  status: "Approved" | "Pending" | "Cancelled";
  reviews?: Review[];
}

export interface Booking {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  eventId: string;
  eventTitle: string;
  eventDate: string;
  eventVenue: string;
  ticketQuantity: number;
  totalPrice: number;
  paymentStatus: "Paid" | "Refunded" | "Pending";
  qrCode: string;
  bookingDate: string;
  seatsBooked: string[];
  checkedIn: boolean;
  checkedInAt?: string;
}

export interface Payment {
  id: string;
  bookingId: string;
  amount: number;
  method: "Stripe" | "PayPal" | "Razorpay";
  transactionId: string;
  status: "Success" | "Failed";
  createdAt: string;
}

export interface Review {
  id: string;
  userId: string;
  userName: string;
  userImage: string;
  eventId: string;
  rating: number;
  comment: string;
  createdAt: string;
}
