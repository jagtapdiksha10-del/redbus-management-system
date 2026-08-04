import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Ensure data folder exists for our persistent JSON-based relational database
const DB_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DB_DIR, "db.json");

if (!fs.existsSync(DB_DIR)) {
  fs.mkdirSync(DB_DIR, { recursive: true });
}

// Relational DB schemas seeded with premium real-world enterprise data
const defaultDb = {
  users: [
    {
      id: "usr-1",
      name: "Diksha Jagtap",
      email: "rambhajagtap2017@gmail.com",
      phone: "+91 98765 43210",
      role: "admin", // Admin privileges for testing
      walletBalance: 2500,
      createdAt: new Date().toISOString(),
      savedPassengers: [
        { id: "pass-1", name: "Diksha Jagtap", age: 28, gender: "Male" },
        { id: "pass-2", name: "Sita Jagtap", age: 26, gender: "Female" }
      ],
      favoriteRoutes: ["Pune - Mumbai", "Bangalore - Goa"],
      status: "active"
    },
    {
      id: "usr-2",
      name: "John Doe",
      email: "user@example.com",
      phone: "+91 99999 88888",
      role: "user",
      walletBalance: 850,
      createdAt: new Date().toISOString(),
      savedPassengers: [],
      favoriteRoutes: ["Mumbai - Pune"],
      status: "active"
    }
  ],
  operators: [
    { id: "op-1", name: "National Travels", email: "national@travels.com", phone: "+91 90000 11111", license: "L-9382", status: "verified", rating: 4.8 },
    { id: "op-2", name: "Intercity Express", email: "intercity@express.com", phone: "+91 90000 22222", license: "L-1122", status: "verified", rating: 4.5 },
    { id: "op-3", name: "Orange Tours", email: "orange@tours.com", phone: "+91 90000 33333", license: "L-5544", status: "verified", rating: 4.7 },
    { id: "op-4", name: "Neeta Travels", email: "neeta@travels.com", phone: "+91 90000 44444", license: "L-7722", status: "verified", rating: 4.2 }
  ],
  drivers: [
    { id: "drv-1", name: "Rajesh Kumar", phone: "+91 98980 12345", license: "DL-MH-12-9283", experience: 12, status: "active", rating: 4.9, imageUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150" },
    { id: "drv-2", name: "Suresh Patil", phone: "+91 98980 54321", license: "DL-KA-03-8832", experience: 8, status: "on-duty", rating: 4.6, imageUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150" },
    { id: "drv-3", name: "Vikram Singh", phone: "+91 98980 77777", license: "DL-DL-01-3829", experience: 15, status: "active", rating: 4.8, imageUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150" }
  ],
  cities: [
    { id: "cit-1", name: "Pune", code: "PNQ" },
    { id: "cit-2", name: "Mumbai", code: "BOM" },
    { id: "cit-3", name: "Bangalore", code: "BLR" },
    { id: "cit-4", name: "Goa", code: "GOI" },
    { id: "cit-5", name: "Hyderabad", code: "HYD" },
    { id: "cit-6", name: "Chennai", code: "MAA" }
  ],
  routes: [
    { id: "rt-1", fromCityId: "cit-1", toCityId: "cit-2", distance: 150, travelTime: "03:30", boardingPoints: ["Swargate", "Wakad", "Chinchwad"], droppingPoints: ["Kalamboli", "Vashi", "Dadar"] },
    { id: "rt-2", fromCityId: "cit-2", toCityId: "cit-1", distance: 150, travelTime: "03:30", boardingPoints: ["Dadar", "Vashi", "Kalamboli"], droppingPoints: ["Chinchwad", "Wakad", "Swargate"] },
    { id: "rt-3", fromCityId: "cit-3", toCityId: "cit-4", distance: 560, travelTime: "11:00", boardingPoints: ["Majestic", "Yeshwanthpur", "Nelamangala"], droppingPoints: ["Mapusa", "Panaji", "Margao"] },
    { id: "rt-4", fromCityId: "cit-1", toCityId: "cit-3", distance: 840, travelTime: "15:00", boardingPoints: ["Swargate", "Katraj", "Wakad"], droppingPoints: ["Tumkur", "Yeshwanthpur", "Majestic"] },
    { id: "rt-5", fromCityId: "cit-5", toCityId: "cit-3", distance: 580, travelTime: "10:30", boardingPoints: ["Gachibowli", "Ameerpet", "MGBS"], droppingPoints: ["Hebbal", "Majestic", "Silk Board"] }
  ],
  buses: [
    { id: "bus-1", busName: "Scania Multi-Axle Luxury", busNumber: "MH-12-Q-7832", operatorId: "op-1", driverId: "drv-1", busType: "Sleeper", ac: true, totalSeats: 30, price: 950, amenities: ["Wifi", "Charging Point", "Water Bottle", "Blanket", "GPS", "Emergency Exit"], rating: 4.8, images: ["https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=600"], status: "active" },
    { id: "bus-2", busName: "Volvo 9600 Multi-Axle", busNumber: "MH-12-X-1122", operatorId: "op-2", driverId: "drv-2", busType: "Semi-Sleeper", ac: true, totalSeats: 36, price: 650, amenities: ["Charging Point", "Water Bottle", "Blanket", "GPS"], rating: 4.4, images: ["https://images.unsplash.com/photo-1570125909232-eb263c188f7e?w=600"], status: "active" },
    { id: "bus-3", busName: "Mercedes-Benz Luxury", busNumber: "KA-03-A-9922", operatorId: "op-3", driverId: "drv-3", busType: "Sleeper", ac: true, totalSeats: 28, price: 1450, amenities: ["Wifi", "Charging Point", "Water Bottle", "Blanket", "GPS", "Personal TV"], rating: 4.9, images: ["https://images.unsplash.com/photo-1562620644-65ad6e373449?w=600"], status: "active" },
    { id: "bus-4", busName: "Eicher Non-AC Seater", busNumber: "MH-14-K-5544", operatorId: "op-4", driverId: "drv-2", busType: "Seater", ac: false, totalSeats: 40, price: 400, amenities: ["GPS"], rating: 3.9, images: ["https://images.unsplash.com/photo-1518241353330-0f7941c2d9b5?w=600"], status: "active" }
  ],
  schedules: [
    { id: "sch-1", busId: "bus-1", routeId: "rt-1", departureTime: "06:30", arrivalTime: "10:00", price: 950 },
    { id: "sch-2", busId: "bus-2", routeId: "rt-1", departureTime: "14:00", arrivalTime: "17:30", price: 650 },
    { id: "sch-3", busId: "bus-3", routeId: "rt-1", departureTime: "22:00", arrivalTime: "01:30", price: 1450 },
    { id: "sch-4", busId: "bus-1", routeId: "rt-2", departureTime: "11:30", arrivalTime: "15:00", price: 950 },
    { id: "sch-5", busId: "bus-3", routeId: "rt-3", departureTime: "20:00", arrivalTime: "07:00", price: 1650 },
    { id: "sch-6", busId: "bus-2", routeId: "rt-4", departureTime: "19:00", arrivalTime: "10:00", price: 1100 }
  ],
  bookings: [
    {
      id: "bkg-1",
      userId: "usr-1",
      scheduleId: "sch-3",
      pnr: "PNR83726419",
      bookingDate: "2026-07-20T14:32:00.000Z",
      travelDate: "2026-07-22",
      amountPaid: 1450,
      paymentMethod: "UPI (PhonePe)",
      paymentStatus: "Paid",
      bookingStatus: "Confirmed",
      seatNumbers: ["L8"],
      boardingPoint: "Wakad",
      droppingPoint: "Dadar",
      refundStatus: "None",
      passengerDetails: [
        { name: "Diksha Jagtap", age: 28, gender: "Male", seatNumber: "L8" }
      ]
    },
    {
      id: "bkg-2",
      userId: "usr-1",
      scheduleId: "sch-2",
      pnr: "PNR11094832",
      bookingDate: "2026-07-15T09:12:00.000Z",
      travelDate: "2026-07-17",
      amountPaid: 650,
      paymentMethod: "Credit Card",
      paymentStatus: "Paid",
      bookingStatus: "Completed",
      seatNumbers: ["12"],
      boardingPoint: "Swargate",
      droppingPoint: "Vashi",
      refundStatus: "None",
      passengerDetails: [
        { name: "Diksha Jagtap", age: 28, gender: "Male", seatNumber: "12" }
      ]
    }
  ],
  coupons: [
    { id: "cp-1", code: "SUPERBUS20", description: "Get 20% off up to ₹150 on major routes", discountType: "Percentage", value: 20, minBookingAmount: 500, status: "active" },
    { id: "cp-2", code: "FREERIDE", description: "Get ₹100 flat off on transactions above ₹800", discountType: "Fixed", value: 100, minBookingAmount: 800, status: "active" },
    { id: "cp-3", code: "FIRSTBREEZE", description: "Get flat ₹50 off on standard buses", discountType: "Fixed", value: 50, minBookingAmount: 300, status: "active" }
  ],
  offers: [
    { id: "of-1", title: "Monsoon Special Flat 25% Off", description: "Enjoy the scenic drives this monsoon with national travels. Maximum discount up to ₹250.", promoCode: "MONSOON25", bannerUrl: "https://images.unsplash.com/photo-1501854140801-50d01698950b?w=600" },
    { id: "of-2", title: "Corporate Traveler Bonus Reward", description: "Get double wallet cashback when paying with business cards.", promoCode: "CORPBIZ", bannerUrl: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=600" }
  ],
  notifications: [
    { id: "not-1", userId: "usr-1", title: "Booking Confirmed!", message: "Your trip to Dadar on MH-12-Q-7832 is confirmed. PNR: PNR83726419. Happy Journey!", type: "booking", read: false, date: new Date().toISOString() },
    { id: "not-2", userId: "usr-1", title: "Sign-up Bonus Credited!", message: "₹500 has been credited to your RedBus Master wallet as registration reward.", type: "offer", read: true, date: new Date().toISOString() }
  ],
  reviews: [
    { id: "rv-1", userId: "usr-2", userName: "Alekya K", busId: "bus-1", rating: 5, comment: "Superb neatness, punctuality was top notch. Recommended!", date: "2026-07-19" },
    { id: "rv-2", userId: "usr-1", userName: "Diksha Jagtap", busId: "bus-3", rating: 5, comment: "Luxury redefined, blanket was clean, personal tv was amazing.", date: "2026-07-20" }
  ],
  wallet: [
    { id: "w-1", userId: "usr-1", amount: 500, type: "credit", description: "Registration Promo Bonus", date: new Date().toISOString() },
    { id: "w-2", userId: "usr-1", amount: 2000, type: "credit", description: "UPI Direct Top Up", date: new Date().toISOString() }
  ],
  activityLogs: [
    { id: "log-1", userId: "usr-1", userName: "Diksha Jagtap", action: "Logged in via Web console", timestamp: new Date().toISOString() },
    { id: "log-2", userId: "usr-1", userName: "Diksha Jagtap", action: "Booked Bus Ticket PNR83726419", timestamp: new Date().toISOString() }
  ],
  settings: {
    id: "set-1",
    theme: "dark",
    notificationsEnabled: true,
    smsAlertsEnabled: true,
    whatsappAlertsEnabled: true,
    language: "en"
  }
};

// Database persistence read/write helper
function loadDb() {
  if (!fs.existsSync(DB_PATH)) {
    saveDb(defaultDb);
    return defaultDb;
  }
  try {
    const data = fs.readFileSync(DB_PATH, "utf8");
    return JSON.parse(data);
  } catch (err) {
    console.error("Error reading database file, resetting to default seed data:", err);
    saveDb(defaultDb);
    return defaultDb;
  }
}

function saveDb(data: any) {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), "utf8");
  } catch (err) {
    console.error("Error writing database file:", err);
  }
}

// ----------------------------------------------------
// GOOGLE GENAI RECOMMENDATION UTILITY (Server-side)
// ----------------------------------------------------
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

async function getGeminiBusRecommendations(userPref: string, buses: any[], routes: any[]) {
  if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === "MY_GEMINI_API_KEY") {
    // Elegant fallback mock if Gemini API key is missing
    return {
      recommendations: [
        {
          busId: "bus-3",
          confidenceScore: 98,
          reasoning: "Selected because of maximum safety ratings, exceptional 4.9 reviews, and comprehensive premium amenities like WiFi, Blankets, and Personal TV, matching high comfort preferences."
        },
        {
          busId: "bus-1",
          confidenceScore: 92,
          reasoning: "Best Scania Sleeper value alternative combining reasonable ticket rates with high-efficiency GPS, air conditioning, and top boarding point accessibility."
        }
      ],
      travelTips: [
        "Plan night journeys for Sleeper coaches to optimize travel schedules.",
        "Ensure luggage tags are printed and emergency contacts are validated before departure."
      ]
    };
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `You are RedBus Master AI Co-Pilot. Recommend the best buses based on user preferences.
User query/preference: "${userPref}"
Available Buses: ${JSON.stringify(buses.map(b => ({ id: b.id, name: b.busName, price: b.price, amenities: b.amenities, rating: b.rating, type: b.busType, ac: b.ac })))}

Format your output strictly as a JSON object of schema:
{
  "recommendations": [
    { "busId": "string", "confidenceScore": number, "reasoning": "string" }
  ],
  "travelTips": ["string"]
}`,
      config: {
        responseMimeType: "application/json"
      }
    });

    const parsed = JSON.parse(response.text.trim());
    return parsed;
  } catch (err) {
    console.error("Gemini model execution error, falling back:", err);
    return {
      recommendations: [
        { busId: "bus-3", confidenceScore: 95, reasoning: "Premium Mercedes coach matches high-end comfort demand." }
      ],
      travelTips: ["Verify departure schedules from Swargate bus rail."]
    };
  }
}

// ----------------------------------------------------
// EXPORTS & API IMPLEMENTATIONS
// ----------------------------------------------------

// Admin log recorder
function logActivity(userId: string, userName: string, action: string) {
  const db = loadDb();
  db.activityLogs.unshift({
    id: `log-${Date.now()}`,
    userId,
    userName,
    action,
    timestamp: new Date().toISOString()
  });
  // Keep logs at a reasonable length
  if (db.activityLogs.length > 50) {
    db.activityLogs = db.activityLogs.slice(0, 50);
  }
  saveDb(db);
}

// AUTHENTICATION ENDPOINTS
app.post("/api/auth/login", (req, res) => {
  const { username, email, password } = req.body;
  const db = loadDb();
  
  const searchInput = String(username || email || "").trim().toLowerCase();
  
  let user = db.users.find((u: any) => 
    u.name.toLowerCase() === searchInput || 
    u.email.toLowerCase() === searchInput
  );

  // Fallbacks for direct admin/user keywords
  if (!user) {
    if (searchInput === "admin") {
      user = db.users.find((u: any) => u.role === "admin");
    } else if (searchInput === "user") {
      user = db.users.find((u: any) => u.role === "user");
    }
  }

  if (!user) {
    return res.status(401).json({ success: false, message: "Invalid username, name or credentials." });
  }

  logActivity(user.id, user.name, "Successfully logged in to console");
  res.json({ success: true, user, token: `simulated-jwt-${user.id}-${Date.now()}` });
});

app.post("/api/auth/register", (req, res) => {
  const { name, phone, role } = req.body;
  const db = loadDb();
  
  const searchName = String(name || "").trim().toLowerCase();
  if (db.users.some((u: any) => u.name.toLowerCase() === searchName)) {
    return res.status(400).json({ success: false, message: "This name/username is already registered." });
  }

  const generatedEmail = `${searchName.replace(/[^a-z0-9]/g, '') || 'user'}@example.com`;

  const newUser = {
    id: `usr-${Date.now()}`,
    name,
    email: generatedEmail,
    phone,
    role: role || (searchName.includes('admin') ? "admin" : "user"),
    walletBalance: 500, // Registration wallet benefit!
    createdAt: new Date().toISOString(),
    savedPassengers: [],
    favoriteRoutes: [],
    status: "active"
  };

  db.users.push(newUser);
  // Add direct welcome notification and activity log
  db.notifications.unshift({
    id: `not-${Date.now()}`,
    userId: newUser.id,
    title: "Welcome aboard!",
    message: "Thank you for registering on RedBus Master. Enjoy flat ₹500 discount automatically loaded in your wallet.",
    type: "offer",
    read: false,
    date: new Date().toISOString()
  });

  saveDb(db);
  logActivity(newUser.id, newUser.name, "Registered a new account");
  res.json({ success: true, user: newUser, token: `simulated-jwt-${newUser.id}-${Date.now()}` });
});

app.post("/api/auth/otp-send", (req, res) => {
  const { phone } = req.body;
  res.json({ success: true, message: `OTP successfully generated and sent to ${phone || 'registered phone'}.` });
});

app.post("/api/auth/reset-password", (req, res) => {
  const { username, password } = req.body;
  const db = loadDb();
  const searchInput = String(username || "").trim().toLowerCase();
  
  let user = db.users.find((u: any) => 
    u.name.toLowerCase() === searchInput || 
    u.email.toLowerCase() === searchInput
  );

  if (!user) {
    if (searchInput === "admin") {
      user = db.users.find((u: any) => u.role === "admin");
    } else if (searchInput === "user") {
      user = db.users.find((u: any) => u.role === "user");
    }
  }

  if (user) {
    logActivity(user.id, user.name, "Reset account security credentials");
    return res.json({ success: true, message: "Password updated successfully." });
  }
  res.status(404).json({ success: false, message: "Username/name not found." });
});

// CORE SEARCH BUS API
app.get("/api/buses/search", (req, res) => {
  const { from, to, date } = req.query;
  const db = loadDb();

  const fromStr = String(from || "").trim();
  const toStr = String(to || "").trim();

  if (!fromStr || !toStr) {
    return res.json({ success: true, buses: [], route: null });
  }

  // Ensure 'from' city exists
  let fromCity = db.cities.find((c: any) => c.name.toLowerCase() === fromStr.toLowerCase());
  if (!fromCity) {
    fromCity = { id: `cit-${Date.now()}-f`, name: fromStr, code: fromStr.substring(0, 3).toUpperCase() };
    db.cities.push(fromCity);
  }

  // Ensure 'to' city exists
  let toCity = db.cities.find((c: any) => c.name.toLowerCase() === toStr.toLowerCase());
  if (!toCity) {
    toCity = { id: `cit-${Date.now()}-t`, name: toStr, code: toStr.substring(0, 3).toUpperCase() };
    db.cities.push(toCity);
  }

  // Find routing
  let route = db.routes.find((r: any) => {
    return (
      (r.fromCityId === fromCity.id || String(r.fromCityId).toLowerCase() === fromStr.toLowerCase()) &&
      (r.toCityId === toCity.id || String(r.toCityId).toLowerCase() === toStr.toLowerCase())
    );
  });

  let modified = false;

  // Auto-create route if it doesn't exist
  if (!route) {
    route = {
      id: `rt-${fromCity.id}-${toCity.id}`,
      fromCityId: fromCity.id,
      toCityId: toCity.id,
      distance: Math.floor(180 + Math.random() * 450),
      travelTime: "05:30",
      boardingPoints: [`${fromCity.name} Swargate/Central Stand`, `${fromCity.name} Highway Bypass`, `${fromCity.name} Terminal`],
      droppingPoints: [`${toCity.name} Main Bus Stand`, `${toCity.name} City Center Flyover`, `${toCity.name} Express Circle`]
    };
    db.routes.push(route);
    modified = true;
  }

  // Get matching schedules for this route
  let matchedSchedules = db.schedules.filter((s: any) => s.routeId === route.id);

  // If no schedules exist for this route, dynamically assign buses with departure/arrival times
  if (matchedSchedules.length === 0) {
    const timeSlots = [
      { dep: "06:30", arr: "11:00", priceMult: 1.0 },
      { dep: "10:15", arr: "15:00", priceMult: 0.8 },
      { dep: "16:30", arr: "21:15", priceMult: 1.1 },
      { dep: "22:00", arr: "04:30", priceMult: 1.3 }
    ];

    db.buses.forEach((bus: any, index: number) => {
      const slot = timeSlots[index % timeSlots.length];
      const newSchedule = {
        id: `sch-${route.id}-${bus.id}`,
        busId: bus.id,
        routeId: route.id,
        departureTime: slot.dep,
        arrivalTime: slot.arr,
        price: Math.round((bus.price || 800) * slot.priceMult)
      };
      db.schedules.push(newSchedule);
      matchedSchedules.push(newSchedule);
    });
    modified = true;
  }

  if (modified) {
    saveDb(db);
  }

  // Hydrate schedules with Bus details, Driver details, and Operator details
  const searchResults = matchedSchedules.map((sch: any) => {
    const bus = db.buses.find((b: any) => b.id === sch.busId);
    const operator = db.operators.find((o: any) => o.id === bus?.operatorId);
    const driver = db.drivers.find((d: any) => d.id === bus?.driverId);

    // Dynamic Live Seat count calculation by checking existing bookings for this schedule on the selected date
    const bookedForThisDate = db.bookings
      .filter((b: any) => b.scheduleId === sch.id && b.travelDate === date && b.bookingStatus !== 'Cancelled')
      .flatMap((b: any) => b.seatNumbers);

    return {
      scheduleId: sch.id,
      busId: bus?.id,
      busName: bus?.busName,
      busNumber: bus?.busNumber,
      busType: bus?.busType,
      ac: bus?.ac,
      price: sch.price,
      departureTime: sch.departureTime,
      arrivalTime: sch.arrivalTime,
      amenities: bus?.amenities || [],
      rating: bus?.rating || 4.5,
      operator: operator || { name: "National Travels" },
      driver: driver || { name: "Certified RedBus Driver" },
      totalSeats: bus?.totalSeats || 30,
      bookedSeats: bookedForThisDate,
      availableSeatsCount: (bus?.totalSeats || 30) - bookedForThisDate.length
    };
  });

  res.json({ success: true, buses: searchResults, route });
});

// GET INDIVIDUAL BUS DETAILS
app.get("/api/buses/:id", (req, res) => {
  const db = loadDb();
  const bus = db.buses.find((b: any) => b.id === req.params.id);
  if (!bus) return res.status(404).json({ success: false, message: "Bus not found." });

  const operator = db.operators.find((o: any) => o.id === bus.operatorId);
  const driver = db.drivers.find((d: any) => d.id === bus.driverId);
  const reviews = db.reviews.filter((r: any) => r.busId === bus.id);

  res.json({
    success: true,
    bus: {
      ...bus,
      operator,
      driver,
      reviews
    }
  });
});

// AI BUS CO-PILOT RECOMMENDATION
app.post("/api/ai/recommend", async (req, res) => {
  const { preferences } = req.body;
  const db = loadDb();
  const recommendations = await getGeminiBusRecommendations(preferences, db.buses, db.routes);
  res.json({ success: true, ...recommendations });
});

// CREATE TICKET BOOKING
app.post("/api/bookings/create", (req, res) => {
  const { userId, scheduleId, travelDate, seatNumbers, boardingPoint, droppingPoint, paymentMethod, passengerDetails, couponCode } = req.body;
  const db = loadDb();

  const user = db.users.find((u: any) => u.id === userId);
  const schedule = db.schedules.find((s: any) => s.id === scheduleId);
  const bus = db.buses.find((b: any) => b.id === schedule?.busId);

  if (!user || !schedule || !bus) {
    return res.status(400).json({ success: false, message: "Incomplete details to process booking." });
  }

  // Calculate Base Fare
  let baseFare = schedule.price * seatNumbers.length;
  let discount = 0;

  // Apply Coupon discount
  if (couponCode) {
    const coupon = db.coupons.find((c: any) => c.code.toUpperCase() === couponCode.toUpperCase() && c.status === "active");
    if (coupon) {
      if (coupon.discountType === "Percentage") {
        discount = Math.min((baseFare * coupon.value) / 100, 150);
      } else {
        discount = coupon.value;
      }
    }
  }

  const finalAmount = baseFare - discount + 50; // +50 booking taxes

  // Handle Wallet reduction if paying with wallet
  if (paymentMethod === "Wallet") {
    if (user.walletBalance < finalAmount) {
      return res.status(400).json({ success: false, message: "Insufficient wallet balance." });
    }
    user.walletBalance -= finalAmount;
    db.wallet.unshift({
      id: `w-${Date.now()}`,
      userId: user.id,
      amount: finalAmount,
      type: "debit",
      description: `Booked ticket for ${bus.busName} seats: ${seatNumbers.join(",")}`,
      date: new Date().toISOString()
    });
  }

  const pnr = "PNR" + Math.floor(10000000 + Math.random() * 90000000);
  const bookingId = `bkg-${Date.now()}`;

  const newBooking = {
    id: bookingId,
    userId,
    scheduleId,
    pnr,
    bookingDate: new Date().toISOString(),
    travelDate,
    amountPaid: finalAmount,
    paymentMethod: paymentMethod || "UPI",
    paymentStatus: "Paid",
    bookingStatus: "Confirmed",
    seatNumbers,
    boardingPoint,
    droppingPoint,
    refundStatus: "None",
    passengerDetails
  };

  db.bookings.unshift(newBooking);

  // Send Notification
  db.notifications.unshift({
    id: `not-${Date.now()}`,
    userId,
    title: "Trip Booked Successfully!",
    message: `Your booking for PNR: ${pnr} to board at ${boardingPoint} is confirmed. Download your PWA ticket.`,
    type: "booking",
    read: false,
    date: new Date().toISOString()
  });

  saveDb(db);
  logActivity(userId, user.name, `Booked Ticket ${pnr} for ₹${finalAmount}`);

  res.json({ success: true, booking: newBooking, pnr, walletBalance: user.walletBalance });
});

// CANCEL BOOKING & REFUND
app.post("/api/bookings/:id/cancel", (req, res) => {
  const db = loadDb();
  const booking = db.bookings.find((b: any) => b.id === req.params.id);
  if (!booking) return res.status(404).json({ success: false, message: "Booking record not found." });

  if (booking.bookingStatus === "Cancelled") {
    return res.status(400).json({ success: false, message: "Ticket is already cancelled." });
  }

  booking.bookingStatus = "Cancelled";
  booking.refundStatus = "Processed";
  const refundAmount = Math.max(0, booking.amountPaid - 150); // ₹150 cancellation charge
  booking.refundAmount = refundAmount;

  // Refund directly to user's wallet
  const user = db.users.find((u: any) => u.id === booking.userId);
  if (user) {
    user.walletBalance += refundAmount;
    db.wallet.unshift({
      id: `w-${Date.now()}`,
      userId: user.id,
      amount: refundAmount,
      type: "credit",
      description: `Refund for Cancelled Ticket ${booking.pnr}`,
      date: new Date().toISOString()
    });

    db.notifications.unshift({
      id: `not-${Date.now()}`,
      userId: user.id,
      title: "Refund Processed",
      message: `₹${refundAmount} has been credited back to your wallet for cancelled booking ${booking.pnr}.`,
      type: "refund",
      read: false,
      date: new Date().toISOString()
    });

    logActivity(user.id, user.name, `Cancelled booking ${booking.pnr} (Refunded ₹${refundAmount})`);
  }

  saveDb(db);
  res.json({ success: true, booking, walletBalance: user?.walletBalance });
});

// WALLET TRANSACTIONS & TOP-UP
app.post("/api/wallet/topup", (req, res) => {
  const { userId, amount } = req.body;
  const db = loadDb();
  const user = db.users.find((u: any) => u.id === userId);
  if (!user) return res.status(404).json({ success: false, message: "User not found." });

  user.walletBalance += Number(amount);
  db.wallet.unshift({
    id: `w-${Date.now()}`,
    userId: user.id,
    amount: Number(amount),
    type: "credit",
    description: "Manual Wallet Credit Top-up",
    date: new Date().toISOString()
  });

  db.notifications.unshift({
    id: `not-${Date.now()}`,
    userId: user.id,
    title: "Wallet Topped Up",
    message: `₹${amount} added successfully to your RedBus wallet.`,
    type: "offer",
    read: false,
    date: new Date().toISOString()
  });

  saveDb(db);
  logActivity(userId, user.name, `Loaded ₹${amount} into Wallet`);
  res.json({ success: true, walletBalance: user.walletBalance, walletHistory: db.wallet.filter((w: any) => w.userId === userId) });
});

// GET USER DASHBOARD STATS & NOTIFICATIONS
app.get("/api/users/:id/dashboard", (req, res) => {
  const db = loadDb();
  const userId = req.params.id;
  const user = db.users.find((u: any) => u.id === userId);
  if (!user) return res.status(404).json({ success: false, message: "User not found." });

  const userBookings = db.bookings.filter((b: any) => b.userId === userId);
  const notifications = db.notifications.filter((n: any) => n.userId === userId);
  const walletHistory = db.wallet.filter((w: any) => w.userId === userId);

  res.json({
    success: true,
    user,
    bookings: userBookings,
    notifications,
    walletHistory
  });
});

// SUBMIT REVIEW
app.post("/api/reviews/create", (req, res) => {
  const { userId, userName, busId, rating, comment } = req.body;
  const db = loadDb();

  const newReview = {
    id: `rv-${Date.now()}`,
    userId,
    userName,
    busId,
    rating: Number(rating),
    comment,
    date: new Date().toISOString().split("T")[0]
  };

  db.reviews.unshift(newReview);
  saveDb(db);
  res.json({ success: true, review: newReview });
});

// SAVE PASSENGER
app.post("/api/users/:id/passengers", (req, res) => {
  const db = loadDb();
  const user = db.users.find((u: any) => u.id === req.params.id);
  if (!user) return res.status(404).json({ success: false, message: "User not found." });

  const newPassenger = {
    id: `pass-${Date.now()}`,
    name: req.body.name,
    age: Number(req.body.age),
    gender: req.body.gender
  };

  user.savedPassengers.push(newPassenger);
  saveDb(db);
  res.json({ success: true, savedPassengers: user.savedPassengers });
});

// DELETE SAVED PASSENGER
app.delete("/api/users/:id/passengers/:passId", (req, res) => {
  const db = loadDb();
  const user = db.users.find((u: any) => u.id === req.params.id);
  if (!user) return res.status(404).json({ success: false, message: "User not found." });

  user.savedPassengers = user.savedPassengers.filter((p: any) => p.id !== req.params.passId);
  saveDb(db);
  res.json({ success: true, savedPassengers: user.savedPassengers });
});

// TOGGLE FAVORITE ROUTE
app.post("/api/users/:id/favorites", (req, res) => {
  const { routeName } = req.body;
  const db = loadDb();
  const user = db.users.find((u: any) => u.id === req.params.id);
  if (!user) return res.status(404).json({ success: false, message: "User not found." });

  const index = user.favoriteRoutes.indexOf(routeName);
  if (index > -1) {
    user.favoriteRoutes.splice(index, 1);
  } else {
    user.favoriteRoutes.push(routeName);
  }
  saveDb(db);
  res.json({ success: true, favoriteRoutes: user.favoriteRoutes });
});

// UPDATE USER PROFILE
app.put("/api/users/:id", (req, res) => {
  const { name, email, phone, password } = req.body;
  const db = loadDb();
  const user = db.users.find((u: any) => u.id === req.params.id);
  if (!user) return res.status(404).json({ success: false, message: "User not found." });

  // If email is being changed, check if it already exists for another user
  if (email && email !== user.email) {
    if (db.users.some((u: any) => u.email === email && u.id !== req.params.id)) {
      return res.status(400).json({ success: false, message: "Email address is already registered to another account." });
    }
    user.email = email;
  }

  if (name) user.name = name;
  if (phone) user.phone = phone;
  if (password) user.password = password;

  saveDb(db);
  logActivity(user.id, user.name, "Updated user profile details and credentials");
  res.json({ success: true, user });
});

// ----------------------------------------------------
// ADMIN OPERATIONS & TELEMETRY
// ----------------------------------------------------
app.get("/api/admin/analytics", (req, res) => {
  const db = loadDb();

  // Financial analytics calculations
  const totalRevenue = db.bookings
    .filter((b: any) => b.paymentStatus === "Paid" && b.bookingStatus !== "Cancelled")
    .reduce((sum: number, b: any) => sum + b.amountPaid, 0);

  const bookingsCount = db.bookings.length;
  const activeBusesCount = db.buses.filter((b: any) => b.status === "active").length;
  const activeUsersCount = db.users.length;
  const operatorsCount = db.operators.length;
  const driversCount = db.drivers.length;

  // Monthly revenue mock calculation based on real bookings
  const monthlyRevenue = [
    { name: "Jan", revenue: 45000 },
    { name: "Feb", revenue: 52000 },
    { name: "Mar", revenue: 61000 },
    { name: "Apr", revenue: 58000 },
    { name: "May", revenue: 72000 },
    { name: "Jun", revenue: 84000 },
    { name: "Jul", revenue: totalRevenue + 34000 }
  ];

  const bookingsByType = [
    { name: "Sleeper AC", value: db.bookings.filter((b: any) => b.amountPaid > 900).length },
    { name: "Semi-Sleeper AC", value: db.bookings.filter((b: any) => b.amountPaid <= 900 && b.amountPaid > 500).length },
    { name: "Non-AC Seater", value: db.bookings.filter((b: any) => b.amountPaid <= 500).length }
  ];

  res.json({
    success: true,
    stats: {
      totalRevenue,
      todayRevenue: 2850,
      bookingsCount,
      activeBusesCount,
      activeUsersCount,
      operatorsCount,
      driversCount
    },
    monthlyRevenue,
    bookingsByType,
    activityLogs: db.activityLogs,
    buses: db.buses,
    operators: db.operators,
    drivers: db.drivers,
    routes: db.routes,
    cities: db.cities,
    coupons: db.coupons,
    bookings: db.bookings
  });
});

// ADMIN BUS MANAGEMENT
app.post("/api/admin/buses", (req, res) => {
  const db = loadDb();
  const newBus = {
    id: `bus-${Date.now()}`,
    ...req.body,
    rating: 4.0,
    status: "active"
  };
  db.buses.unshift(newBus);
  saveDb(db);
  res.json({ success: true, bus: newBus });
});

app.put("/api/admin/buses/:id", (req, res) => {
  const db = loadDb();
  const busIndex = db.buses.findIndex((b: any) => b.id === req.params.id);
  if (busIndex === -1) return res.status(404).json({ success: false, message: "Bus not found" });

  db.buses[busIndex] = { ...db.buses[busIndex], ...req.body };
  saveDb(db);
  res.json({ success: true, bus: db.buses[busIndex] });
});

app.delete("/api/admin/buses/:id", (req, res) => {
  const db = loadDb();
  db.buses = db.buses.filter((b: any) => b.id !== req.params.id);
  saveDb(db);
  res.json({ success: true, message: "Bus deleted successfully" });
});

// ADMIN OPERATOR MANAGEMENT
app.post("/api/admin/operators", (req, res) => {
  const db = loadDb();
  const newOp = {
    id: `op-${Date.now()}`,
    ...req.body,
    rating: 4.5,
    status: "verified"
  };
  db.operators.unshift(newOp);
  saveDb(db);
  res.json({ success: true, operator: newOp });
});

app.put("/api/admin/operators/:id", (req, res) => {
  const db = loadDb();
  const opIndex = db.operators.findIndex((o: any) => o.id === req.params.id);
  if (opIndex === -1) return res.status(404).json({ success: false, message: "Operator not found" });

  db.operators[opIndex] = { ...db.operators[opIndex], ...req.body };
  saveDb(db);
  res.json({ success: true, operator: db.operators[opIndex] });
});

app.delete("/api/admin/operators/:id", (req, res) => {
  const db = loadDb();
  db.operators = db.operators.filter((o: any) => o.id !== req.params.id);
  saveDb(db);
  res.json({ success: true, message: "Operator deleted successfully" });
});

// ADMIN DRIVER MANAGEMENT
app.post("/api/admin/drivers", (req, res) => {
  const db = loadDb();
  const newDrv = {
    id: `drv-${Date.now()}`,
    ...req.body,
    rating: 4.5,
    status: "active"
  };
  db.drivers.unshift(newDrv);
  saveDb(db);
  res.json({ success: true, driver: newDrv });
});

app.put("/api/admin/drivers/:id", (req, res) => {
  const db = loadDb();
  const drvIndex = db.drivers.findIndex((d: any) => d.id === req.params.id);
  if (drvIndex === -1) return res.status(404).json({ success: false, message: "Driver not found" });

  db.drivers[drvIndex] = { ...db.drivers[drvIndex], ...req.body };
  saveDb(db);
  res.json({ success: true, driver: db.drivers[drvIndex] });
});

app.delete("/api/admin/drivers/:id", (req, res) => {
  const db = loadDb();
  db.drivers = db.drivers.filter((d: any) => d.id !== req.params.id);
  saveDb(db);
  res.json({ success: true, message: "Driver deleted successfully" });
});

// ADMIN CITY & ROUTE MANAGEMENT
app.post("/api/admin/cities", (req, res) => {
  const db = loadDb();
  const newCity = {
    id: `cit-${Date.now()}`,
    ...req.body
  };
  db.cities.push(newCity);
  saveDb(db);
  res.json({ success: true, city: newCity });
});

app.post("/api/admin/routes", (req, res) => {
  const db = loadDb();
  const newRoute = {
    id: `rt-${Date.now()}`,
    ...req.body,
    boardingPoints: req.body.boardingPoints || ["Point A", "Point B"],
    droppingPoints: req.body.droppingPoints || ["Point C", "Point D"]
  };
  db.routes.push(newRoute);
  saveDb(db);
  res.json({ success: true, route: newRoute });
});

app.put("/api/admin/routes/:id", (req, res) => {
  const db = loadDb();
  const idx = db.routes.findIndex((r: any) => r.id === req.params.id);
  if (idx === -1) return res.status(404).json({ success: false, message: "Route not found" });
  db.routes[idx] = { ...db.routes[idx], ...req.body };
  saveDb(db);
  res.json({ success: true, route: db.routes[idx] });
});

app.delete("/api/admin/routes/:id", (req, res) => {
  const db = loadDb();
  db.routes = db.routes.filter((r: any) => r.id !== req.params.id);
  saveDb(db);
  res.json({ success: true, message: "Route deleted successfully" });
});

// ADMIN SCHEDULE MANAGEMENT
app.post("/api/admin/schedules", (req, res) => {
  const db = loadDb();
  const newSch = {
    id: `sch-${Date.now()}`,
    ...req.body,
    price: Number(req.body.price || 950)
  };
  db.schedules.push(newSch);
  saveDb(db);
  res.json({ success: true, schedule: newSch });
});

app.put("/api/admin/schedules/:id", (req, res) => {
  const db = loadDb();
  const idx = db.schedules.findIndex((s: any) => s.id === req.params.id);
  if (idx === -1) return res.status(404).json({ success: false, message: "Schedule not found" });
  db.schedules[idx] = { ...db.schedules[idx], ...req.body, price: Number(req.body.price || db.schedules[idx].price) };
  saveDb(db);
  res.json({ success: true, schedule: db.schedules[idx] });
});

app.delete("/api/admin/schedules/:id", (req, res) => {
  const db = loadDb();
  db.schedules = db.schedules.filter((s: any) => s.id !== req.params.id);
  saveDb(db);
  res.json({ success: true, message: "Schedule deleted successfully" });
});

// ADMIN BOOKINGS MANAGEMENT (Update Status, Approve, Cancel, Refund)
app.put("/api/admin/bookings/:id/status", (req, res) => {
  const { bookingStatus, refundStatus, refundAmount } = req.body;
  const db = loadDb();
  const booking = db.bookings.find((b: any) => b.id === req.params.id);
  if (!booking) return res.status(404).json({ success: false, message: "Booking not found" });

  if (bookingStatus) booking.bookingStatus = bookingStatus;
  if (refundStatus) booking.refundStatus = refundStatus;
  if (refundAmount !== undefined) booking.refundAmount = Number(refundAmount);

  // If approved refund, credit user wallet
  if (refundStatus === 'Processed' && booking.userId) {
    const user = db.users.find((u: any) => u.id === booking.userId);
    if (user) {
      const amt = Number(refundAmount || booking.amountPaid - 150);
      user.walletBalance += amt;
      db.wallet.unshift({
        id: `w-${Date.now()}`,
        userId: user.id,
        amount: amt,
        type: "credit",
        description: `Admin Approved Refund for PNR ${booking.pnr}`,
        date: new Date().toISOString()
      });
      db.notifications.unshift({
        id: `not-${Date.now()}`,
        userId: user.id,
        title: "Refund Approved & Processed",
        message: `₹${amt} credited back to your RedBus Wallet for booking PNR: ${booking.pnr}`,
        type: "refund",
        read: false,
        date: new Date().toISOString()
      });
    }
  }

  saveDb(db);
  res.json({ success: true, booking });
});

// ADMIN USER MANAGEMENT
app.put("/api/admin/users/:id/status", (req, res) => {
  const { status, role } = req.body;
  const db = loadDb();
  const user = db.users.find((u: any) => u.id === req.params.id);
  if (!user) return res.status(404).json({ success: false, message: "User not found" });

  if (status) user.status = status;
  if (role) user.role = role;

  saveDb(db);
  res.json({ success: true, user });
});

app.delete("/api/admin/users/:id", (req, res) => {
  const db = loadDb();
  db.users = db.users.filter((u: any) => u.id !== req.params.id);
  saveDb(db);
  res.json({ success: true, message: "User deleted successfully" });
});

// ADMIN COUPON MANAGEMENT
app.post("/api/admin/coupons", (req, res) => {
  const db = loadDb();
  const newCoupon = {
    id: `cp-${Date.now()}`,
    code: req.body.code.toUpperCase(),
    description: req.body.description,
    discountType: req.body.discountType || "Percentage",
    value: Number(req.body.value),
    minBookingAmount: Number(req.body.minBookingAmount || 500),
    status: "active"
  };
  db.coupons.unshift(newCoupon);
  saveDb(db);
  res.json({ success: true, coupon: newCoupon });
});

app.put("/api/admin/coupons/:id", (req, res) => {
  const db = loadDb();
  const idx = db.coupons.findIndex((c: any) => c.id === req.params.id);
  if (idx === -1) return res.status(404).json({ success: false, message: "Coupon not found" });
  db.coupons[idx] = { ...db.coupons[idx], ...req.body };
  saveDb(db);
  res.json({ success: true, coupon: db.coupons[idx] });
});

app.delete("/api/admin/coupons/:id", (req, res) => {
  const db = loadDb();
  db.coupons = db.coupons.filter((c: any) => c.id !== req.params.id);
  saveDb(db);
  res.json({ success: true, message: "Coupon deleted successfully" });
});

// ADMIN OFFERS & BANNERS MANAGEMENT
app.post("/api/admin/offers", (req, res) => {
  const db = loadDb();
  const newOffer = {
    id: `of-${Date.now()}`,
    title: req.body.title,
    description: req.body.description,
    promoCode: req.body.promoCode?.toUpperCase() || "PROMO",
    bannerUrl: req.body.bannerUrl || "https://images.unsplash.com/photo-1501854140801-50d01698950b?w=600"
  };
  db.offers.unshift(newOffer);
  saveDb(db);
  res.json({ success: true, offer: newOffer });
});

app.delete("/api/admin/offers/:id", (req, res) => {
  const db = loadDb();
  db.offers = db.offers.filter((o: any) => o.id !== req.params.id);
  saveDb(db);
  res.json({ success: true, message: "Offer deleted successfully" });
});

// ADMIN REVIEWS MANAGEMENT
app.put("/api/admin/reviews/:id/approve", (req, res) => {
  const db = loadDb();
  const review = db.reviews.find((r: any) => r.id === req.params.id);
  if (review) review.status = "approved";
  saveDb(db);
  res.json({ success: true, review });
});

app.delete("/api/admin/reviews/:id", (req, res) => {
  const db = loadDb();
  db.reviews = db.reviews.filter((r: any) => r.id !== req.params.id);
  saveDb(db);
  res.json({ success: true, message: "Review deleted" });
});

// ADMIN NOTIFICATIONS BROADCAST
app.post("/api/admin/notifications/broadcast", (req, res) => {
  const { title, message, type, targetUserId } = req.body;
  const db = loadDb();

  if (targetUserId) {
    db.notifications.unshift({
      id: `not-${Date.now()}`,
      userId: targetUserId,
      title,
      message,
      type: type || "offer",
      read: false,
      date: new Date().toISOString()
    });
  } else {
    // Broadcast to all users
    db.users.forEach((u: any) => {
      db.notifications.unshift({
        id: `not-${Date.now()}-${u.id}`,
        userId: u.id,
        title,
        message,
        type: type || "offer",
        read: false,
        date: new Date().toISOString()
      });
    });
  }

  saveDb(db);
  res.json({ success: true, message: "Notification broadcast sent successfully!" });
});

// ADMIN SETTINGS UPDATE
app.put("/api/admin/settings", (req, res) => {
  const db = loadDb();
  db.settings = { ...db.settings, ...req.body };
  saveDb(db);
  res.json({ success: true, settings: db.settings });
});

// GLOBAL CONFIG DATA ENDPOINT
app.get("/api/config", (req, res) => {
  const db = loadDb();
  res.json({
    success: true,
    cities: db.cities,
    coupons: db.coupons,
    offers: db.offers,
    buses: db.buses
  });
});

// AI TRAVEL ASSISTANT ENDPOINT
app.post("/api/ai/travel-assistant", async (req, res) => {
  const { prompt, userQuery } = req.body;
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.json({
        success: true,
        reply: "Greetings from RedBus Master AI Concierge! I can recommend premium Volvo and Scania AC Sleeper routes, best boarding points (e.g., Swargate, Dadar, Majestic), timing suggestions, and luggage guidelines."
      });
    }

    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [
        {
          role: "user",
          parts: [
            {
              text: `You are RedBus Master AI Concierge, a luxury intercity bus travel assistant for India's premier bus booking SaaS platform. Provide concise, friendly, elegant travel advice regarding routes, bus types (Volvo, Scania, Mercedes), sleeper berths, boarding locations, and fares.\nUser Query: ${userQuery || prompt}`
            }
          ]
        }
      ]
    });

    res.json({
      success: true,
      reply: response.text
    });
  } catch (err: any) {
    console.error("AI Assistant error:", err);
    res.json({
      success: true,
      reply: "RedBus Master AI Concierge: For comfortable intercity travel, we recommend our Scania 2x1 AC Sleeper buses equipped with individual reading lights, charging ports, and free WiFi!"
    });
  }
});

// Serve frontend with Vite middleware
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
