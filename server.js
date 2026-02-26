require('dotenv').config();
const express = require('express');
const cors = require('cors');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

// ─── In-Memory Booking Store ───────────────────────────────────────
const bookings = [];

// ─── Available Time Slots ──────────────────────────────────────────
function generateSlots(dateStr) {
    const slots = [];
    const times = [
        '11:30', '12:00', '12:30', '13:00', '13:30',
        '18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00'
    ];
    const booked = bookings
        .filter(b => b.date === dateStr)
        .map(b => b.time);

    times.forEach(time => {
        slots.push({
            time,
            available: !booked.includes(time)
        });
    });
    return slots;
}

// ─── GET /api/slots?date=YYYY-MM-DD ───────────────────────────────
app.get('/api/slots', (req, res) => {
    const { date } = req.query;
    if (!date) return res.status(400).json({ error: 'Date parameter required' });
    const slots = generateSlots(date);
    res.json({ date, slots });
});

// ─── POST /api/create-payment-intent ──────────────────────────────
app.post('/api/create-payment-intent', async (req, res) => {
    try {
        const { amount, currency } = req.body;
        const paymentIntent = await stripe.paymentIntents.create({
            amount: amount || 2500, // $25.00 deposit
            currency: currency || 'usd',
            metadata: { purpose: 'table_booking_deposit' }
        });
        res.json({
            clientSecret: paymentIntent.client_secret,
            paymentIntentId: paymentIntent.id
        });
    } catch (err) {
        console.error('Stripe error:', err.message);
        res.status(500).json({ error: err.message });
    }
});

// ─── POST /api/booking ────────────────────────────────────────────
app.post('/api/booking', (req, res) => {
    const { name, email, phone, date, time, guests, specialRequests, paymentIntentId } = req.body;

    if (!name || !email || !date || !time || !guests) {
        return res.status(400).json({ error: 'Missing required fields' });
    }

    // Check slot availability
    const existingBooking = bookings.find(b => b.date === date && b.time === time);
    if (existingBooking) {
        return res.status(409).json({ error: 'This time slot is already booked' });
    }

    const booking = {
        id: `BK-${Date.now()}`,
        name,
        email,
        phone: phone || '',
        date,
        time,
        guests: parseInt(guests),
        specialRequests: specialRequests || '',
        paymentIntentId: paymentIntentId || null,
        createdAt: new Date().toISOString()
    };

    bookings.push(booking);
    console.log(`✅ New booking: ${booking.id} — ${name} on ${date} at ${time}`);

    res.json({
        success: true,
        booking: {
            id: booking.id,
            name: booking.name,
            date: booking.date,
            time: booking.time,
            guests: booking.guests
        }
    });
});

// ─── GET /api/bookings (admin) ────────────────────────────────────
app.get('/api/bookings', (req, res) => {
    res.json({ bookings });
});

// ─── POST /api/chat — AI Chat Bot ─────────────────────────────────
const chatKnowledge = {
    hours: "We're open Tuesday–Sunday. Lunch: 11:30 AM – 2:30 PM. Dinner: 6:00 PM – 11:00 PM. We're closed on Mondays.",
    location: "We're located at 42 Rue de la Gastronomie, Downtown District. Valet parking is available on weekends.",
    menu: "Our menu changes seasonally. Current highlights include: Truffle Risotto ($34), Wagyu Beef Tartare ($42), Pan-Seared Chilean Sea Bass ($48), and our signature Noir Chocolate Soufflé ($18). We also have a curated wine list with over 200 selections.",
    booking: "You can book a table right on our website! Click the 'Reserve a Table' button or visit our booking page. We require a $25 refundable deposit to confirm your reservation. We accept parties of 1–8 guests.",
    dietary: "We accommodate all dietary needs! We offer vegetarian, vegan, gluten-free, and allergen-friendly options. Just let your server know or mention it in your booking notes.",
    dress: "We have a smart-casual dress code. Collared shirts and closed-toe shoes are appreciated for dinner service. No athleisure or beachwear please.",
    parking: "We offer complimentary valet parking on Friday and Saturday evenings. Street parking and a public garage are available within a 2-minute walk.",
    events: "We host private events for up to 40 guests in our Velvet Room. We also offer wine tasting dinners monthly. Contact us for corporate event packages!",
    chef: "Our Executive Chef, Marcus Dubois, trained at Le Cordon Bleu Paris and has 15 years of experience in Michelin-starred kitchens. His philosophy is 'respect the ingredient, elevate the experience.'",
    wine: "Our sommelier, Elena Vasquez, curates our 200+ bottle wine list. We offer wine pairings with our tasting menus starting at $45. Ask about our rare vintage collection!",
    delivery: "We currently don't offer delivery, but we do offer a special takeaway experience on select dishes. Check with us for availability.",
    payment: "We accept all major credit cards, Apple Pay, and Google Pay. For large parties, we can split the bill up to 4 ways.",
    default: "I'd love to help you with that! Could you ask me about our menu, hours, location, booking a table, dietary options, events, or anything else about Noir Kitchen? 🍽️"
};

function getAIResponse(message) {
    const msg = message.toLowerCase();

    // Greeting detection
    if (/^(hi|hello|hey|greetings|good\s*(morning|afternoon|evening))/.test(msg)) {
        return "Welcome to Noir Kitchen! 🌟 I'm your AI concierge. How can I help you today? I can tell you about our menu, hours, help with reservations, or answer any other questions!";
    }

    // Thank you
    if (/thank|thanks|thx/.test(msg)) {
        return "You're welcome! 😊 Is there anything else I can help you with? We'd love to see you at Noir Kitchen soon!";
    }

    // Goodbye
    if (/bye|goodbye|see you|later/.test(msg)) {
        return "Thank you for chatting with us! We look forward to welcoming you at Noir Kitchen. Have a wonderful day! ✨";
    }

    // Topic matching
    if (/hour|open|close|time|when/.test(msg)) return chatKnowledge.hours;
    if (/where|location|address|direction|find you|map/.test(msg)) return chatKnowledge.location;
    if (/menu|food|dish|eat|special|recommend|course|appetiz|entree|dessert|soup|salad/.test(msg)) return chatKnowledge.menu;
    if (/book|reserv|table|seat/.test(msg)) return chatKnowledge.booking;
    if (/vegan|vegetarian|gluten|allerg|diet|celiac|nut-free|dairy/.test(msg)) return chatKnowledge.dietary;
    if (/dress|wear|attire|outfit/.test(msg)) return chatKnowledge.dress;
    if (/park|valet|garage/.test(msg)) return chatKnowledge.parking;
    if (/event|private|party|corporate|celebrate|birthday|anniversary/.test(msg)) return chatKnowledge.events;
    if (/chef|cook|kitchen/.test(msg)) return chatKnowledge.chef;
    if (/wine|somm|pair|bottle|vintage/.test(msg)) return chatKnowledge.wine;
    if (/deliver|takeout|takeaway|pickup/.test(msg)) return chatKnowledge.delivery;
    if (/pay|card|credit|bill|split/.test(msg)) return chatKnowledge.payment;
    if (/price|cost|expensive|cheap|afford|budget/.test(msg)) return "Our dishes range from $18–$52 for mains. We also offer a Chef's Tasting Menu at $95 per person (wine pairing +$45). We believe in delivering exceptional value for an extraordinary dining experience.";

    return chatKnowledge.default;
}

app.post('/api/chat', (req, res) => {
    const { message } = req.body;
    if (!message) return res.status(400).json({ error: 'Message required' });

    const reply = getAIResponse(message);
    res.json({
        reply,
        timestamp: new Date().toISOString()
    });
});

// ─── GET /api/config — Public Stripe key ──────────────────────────
app.get('/api/config', (req, res) => {
    res.json({
        stripePublishableKey: process.env.STRIPE_PUBLISHABLE_KEY
    });
});

// ─── Fallback ─────────────────────────────────────────────────────
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// ─── Start Server ─────────────────────────────────────────────────
app.listen(PORT, () => {
    console.log(`
  ╔══════════════════════════════════════════╗
  ║   🍽️  Noir Kitchen Server Running        ║
  ║   → http://localhost:${PORT}               ║
  ║   → Stripe: ${process.env.STRIPE_SECRET_KEY ? '✅ Configured' : '❌ Missing key'}          ║
  ╚══════════════════════════════════════════╝
  `);
});
