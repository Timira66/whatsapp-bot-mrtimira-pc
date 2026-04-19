const {
    default: makeWASocket,
    useMultiFileAuthState,
    DisconnectReason,
    fetchLatestBaileysVersion
} = require('@whiskeysockets/baileys');
const qrcode = require('qrcode-terminal');
const pino = require('pino');

const FIREBASE_URL = process.env.FIREBASE_URL;

// ============================================================
//  CODESTRA TECHNOLOGY — WEB PROJECT PORTFOLIO
//  These details are shown when a user selects Web Development
// ============================================================
const WEB_PROJECTS = [
    {
        label: "P1",
        category: "🏢 Business Web",
        name: "Corporate Business Website",
        description: "A professional, SEO-optimised corporate site with services showcase, portfolio, team section, and contact form.",
        price: "Rs. 10,000.00",
        features: ["Services Showcase", "Portfolio Section", "Contact Form", "Mobile Responsive", "SEO Optimised"],
        note: "No Domain & Hosting included."
    },
    {
        label: "P2",
        category: "🏨 Hotel Site",
        name: "Hotel & Resort Website",
        description: "A stunning hotel website with room gallery, online booking form, amenities listing, and admin panel.",
        price: "Rs. 35,000.00",
        features: ["Online Room Booking", "Room Gallery", "Amenities Page", "Admin Dashboard", "Mobile Responsive"],
        note: "No Domain & Hosting included."
    },
    {
        label: "P3",
        category: "✈️ Tourism Site",
        name: "Tourism & Travel Portal",
        description: "An attractive tourism portal featuring tour packages, destination galleries, booking system, and maps integration.",
        price: "Rs. 30,000.00",
        features: ["Tour Packages", "Destination Gallery", "Online Booking", "Maps Integration", "Mobile Responsive"],
        note: "No Domain & Hosting included."
    },
    {
        label: "P4",
        category: "🛒 Shopping Site",
        name: "E-Commerce Shopping Platform",
        description: "A complete online store with product listings, shopping cart, payment gateway integration, and order tracking.",
        price: "Rs. 45,000.00",
        features: ["Product Catalog", "Shopping Cart", "Payment Gateway", "Order Tracking", "Admin Panel"],
        note: "No Domain & Hosting included."
    },
    {
        label: "P5",
        category: "🎓 Education System",
        name: "School & Education Platform",
        description: "A full education management system with student portal, LMS, course management, and QR attendance.",
        price: "Rs. 50,000.00",
        features: ["Student Portal", "LMS Integration", "Course Management", "QR Attendance", "Admin Dashboard"],
        note: "No Domain & Hosting included."
    }
];

// Per-user session state (tracks where the user is in the menu)
const userSessions = {};

// ============================================================
//  HELPER — Send a formatted project detail card
// ============================================================
async function sendProjectCard(sock, sender, project) {
    const featureList = project.features.map(f => `   ✔️ ${f}`).join('\n');
    const msg =
`━━━━━━━━━━━━━━━━━━━━━━━━━━━
${project.category}
*${project.name}*
━━━━━━━━━━━━━━━━━━━━━━━━━━━

📋 *Description:*
${project.description}

🔧 *Key Features:*
${featureList}

💰 *Price:* ${project.price}
⚠️ _${project.note}_

━━━━━━━━━━━━━━━━━━━━━━━━━━━
📌 Type *P1–P5* to view another project
📌 Type *Contact* to discuss this project
📌 Type *Menu* to return to the main menu`;
    await sock.sendMessage(sender, { text: msg });
}

// ============================================================
//  MAIN BOT
// ============================================================
async function startBot() {
    const { state, saveCreds } = await useMultiFileAuthState('session_data');
    const { version } = await fetchLatestBaileysVersion();

    const sock = makeWASocket({
        version,
        auth: state,
        printQRInTerminal: false,
        logger: pino({ level: 'silent' }),
        browser: ["Codestra", "Tech", "1"]
    });

    // --- Connection & QR ---
    sock.ev.on('connection.update', (update) => {
        const { connection, lastDisconnect, qr } = update;

        if (qr) {
            console.clear();
            console.log('\n==================================================');
            console.log('  Codestra Technology Bot — Scan QR to Start');
            console.log('==================================================\n');
            qrcode.generate(qr, { small: true });
        }

        if (connection === 'open')  console.log('✅ CODESTRA TECHNOLOGY BOT IS ONLINE!');
        if (connection === 'close') {
            const reason = lastDisconnect?.error?.output?.statusCode;
            if (reason !== DisconnectReason.loggedOut) startBot();
        }
    });

    sock.ev.on('creds.update', saveCreds);

    // --- Message Handler ---
    sock.ev.on('messages.upsert', async (m) => {
        const msg = m.messages[0];
        if (!msg.message || msg.key.remoteJid === 'status@broadcast') return;
        if (msg.key.fromMe) return;

        const sender = msg.key.remoteJid;
        const rawText = (msg.message.conversation || msg.message.extendedTextMessage?.text || "").trim();
        const text = rawText.toLowerCase();

        console.log(`📩 Inquiry from ${sender}: ${rawText}`);

        // Initialise session
        if (!userSessions[sender]) userSessions[sender] = { lastMenu: 'main' };
        const session = userSessions[sender];

        // ── MAIN MENU ──────────────────────────────────────────────────
        if (["hi", "hello", "hey", "start", "menu", "0", "main"].some(k => text === k) ||
            text.includes("hi") || text.includes("hello") || text.includes("hey") || text === "start") {

            session.lastMenu = 'main';
            const welcome =
`👋 *Welcome to Codestra Technology!* 🚀

We provide modern, secure websites and 24-hour service to help your business grow.

━━━━━━━━━━━━━━━━━━━━━━━━━━━
*How can I help you today?*

1️⃣  Web Development
2️⃣  Software Systems
3️⃣  Mobile Apps & Web
4️⃣  Pricing
5️⃣  Graphics & Video Designing
6️⃣  About Us
7️⃣  Contact Admin
━━━━━━━━━━━━━━━━━━━━━━━━━━━
_Type a number or keyword (e.g., "1", "Web", "Pricing")_`;
            await sock.sendMessage(sender, { text: welcome });
        }

        // ── 1. WEB DEVELOPMENT (with project sub-menu) ─────────────────
        else if (text === "1" || text.includes("web dev") || text.includes("web page") ||
                 text.includes("website") || (text === "web" && session.lastMenu !== 'web')) {

            session.lastMenu = 'web';
            const webMsg =
`🌐 *Web Development Services*
━━━━━━━━━━━━━━━━━━━━━━━━━━━
We create high-quality websites across 5 categories:

1️⃣  🏢 *Business Web* — Rs. 10,000.00
2️⃣  🏨 *Hotel Site* — Rs. 35,000.00
3️⃣  ✈️  *Tourism Site* — Rs. 30,000.00
4️⃣  🛒 *Shopping Site* — Rs. 45,000.00
5️⃣  🎓 *Education System* — Rs. 50,000.00

━━━━━━━━━━━━━━━━━━━━━━━━━━━
📂 *View Full Project Details & Pricing:*

Type *P1* → Business Web Project
Type *P2* → Hotel Site Project
Type *P3* → Tourism Site Project
Type *P4* → Shopping Site Project
Type *P5* → Education System Project

━━━━━━━━━━━━━━━━━━━━━━━━━━━
⚠️ _All prices are for development only._
_Domain & Hosting are NOT included._

_Type *Menu* to return to the main menu_`;
            await sock.sendMessage(sender, { text: webMsg });
        }

        // ── PROJECT CARDS P1–P5 ────────────────────────────────────────
        else if (text === "p1") { session.lastMenu = 'web'; await sendProjectCard(sock, sender, WEB_PROJECTS[0]); }
        else if (text === "p2") { session.lastMenu = 'web'; await sendProjectCard(sock, sender, WEB_PROJECTS[1]); }
        else if (text === "p3") { session.lastMenu = 'web'; await sendProjectCard(sock, sender, WEB_PROJECTS[2]); }
        else if (text === "p4") { session.lastMenu = 'web'; await sendProjectCard(sock, sender, WEB_PROJECTS[3]); }
        else if (text === "p5") { session.lastMenu = 'web'; await sendProjectCard(sock, sender, WEB_PROJECTS[4]); }

        // ── 2. SOFTWARE SYSTEMS ────────────────────────────────────────
        else if (text === "2" || text.includes("system") || text.includes("software") ||
                 text.includes("lms") || text.includes("pos") || text.includes("qr")) {

            session.lastMenu = 'system';
            const sysMsg =
`💻 *Software Systems*
━━━━━━━━━━━━━━━━━━━━━━━━━━━
Automate your business with our custom-built systems:

🔹 *LMS System* (Learning Management)
   Rs. 30,000.00
   Online courses, student management & results

🔹 *POS System* (Point of Sale)
   Rs. 20,000.00
   Sales tracking, inventory & billing

🔹 *QR Attendance System*
   Rs. 25,000.00
   Smart attendance tracking via QR codes

🔹 *Custom QR Systems*
   Rs. 25,000.00
   QR menus, digital cards & more

━━━━━━━━━━━━━━━━━━━━━━━━━━━
⚠️ _Prices are for development only._
_Domain & Hosting are NOT included._

_Type *Contact* to discuss your project!_
_Type *Menu* to return to the main menu_`;
            await sock.sendMessage(sender, { text: sysMsg });
        }

        // ── 3. MOBILE APPS & WEB ───────────────────────────────────────
        else if (text === "3" || text.includes("mobile") || text.includes("app")) {
            session.lastMenu = 'app';
            const appMsg =
`📱 *Mobile Apps & Web Development*
━━━━━━━━━━━━━━━━━━━━━━━━━━━
We build cross-platform web & app solutions:

🌐 *Web Categories:*
   ✅ Business Web
   ✅ Hotel Site
   ✅ Tourism Site
   ✅ Shopping Site (E-commerce)
   ✅ Education System

⚙️ *System Integrations:*
   ✅ LMS System
   ✅ POS System
   ✅ QR Attendance System
   ✅ Custom QR Systems

━━━━━━━━━━━━━━━━━━━━━━━━━━━
All solutions are mobile-responsive and built
for modern browsers and devices.

_Type *Pricing* to see our rates!_
_Type *Contact* to reach our admin!_
_Type *Menu* to return to the main menu_`;
            await sock.sendMessage(sender, { text: appMsg });
        }

        // ── 4. PRICING ─────────────────────────────────────────────────
        else if (text === "4" || text.includes("price") || text.includes("pricing") || text.includes("cost") || text.includes("rate")) {
            session.lastMenu = 'pricing';
            const pricingMsg =
`💰 *Codestra Technology — Pricing List*
━━━━━━━━━━━━━━━━━━━━━━━━━━━
🌍 *Website Development (Sri Lanka)*

🌐 Standard / Business Website
   → Rs. 10,000.00

🏨 Hotel Website
   → Rs. 35,000.00

✈️  Tourism Website
   → Rs. 30,000.00

🛒 Shopping / E-Commerce Site
   → Rs. 45,000.00

🎓 Education System
   → Rs. 50,000.00

━━━━━━━━━━━━━━━━━━━━━━━━━━━
⚙️ *System Development*

📚 LMS System
   → Rs. 30,000.00

🧾 POS System
   → Rs. 20,000.00

📲 QR Code / QR Attendance System
   → Rs. 25,000.00

━━━━━━━━━━━━━━━━━━━━━━━━━━━
⚠️ _All prices are for development only._
_Domain & Hosting are NOT included._

_Type *Contact* to place an inquiry!_
_Type *Menu* to return to the main menu_`;
            await sock.sendMessage(sender, { text: pricingMsg });
        }

        // ── 5. GRAPHICS & VIDEO DESIGNING ─────────────────────────────
        else if (text === "5" || text.includes("graphic") || text.includes("design") ||
                 text.includes("video") || text.includes("logo") || text.includes("banner")) {

            session.lastMenu = 'design';
            const designMsg =
`🎨 *Graphics & Video Designing*
━━━━━━━━━━━━━━━━━━━━━━━━━━━
We offer a full range of creative design services:

✨ Logo Designing
✨ Post Designing
✨ Anime Video Designing
✨ Banner Designing
✨ File Designing
✨ YouTube Cover Designing
✨ AI Advertisement Designing

━━━━━━━━━━━━━━━━━━━━━━━━━━━
_Contact us for a custom quote on any design service!_

_Type *Contact* to reach our admin!_
_Type *Menu* to return to the main menu_`;
            await sock.sendMessage(sender, { text: designMsg });
        }

        // ── 6. ABOUT US ────────────────────────────────────────────────
        else if (text === "6" || text.includes("about") || text.includes("info") || text.includes("company")) {
            session.lastMenu = 'about';
            const aboutMsg =
`🏢 *About Codestra Technology*
━━━━━━━━━━━━━━━━━━━━━━━━━━━

You can get good and modern secure websites and twenty-four hour service from us.

We prioritize security, performance, and quality in every project we deliver — from simple business websites to full enterprise software systems.

Our Services:
   🌐 Web Development
   💻 Software Systems
   📱 Mobile App Solutions
   🎨 Graphics & Video Design

━━━━━━━━━━━━━━━━━━━━━━━━━━━
*Thank you and congratulations to you for working with us!* 🎉

_Type *Menu* to return to the main menu_`;
            await sock.sendMessage(sender, { text: aboutMsg });
        }

        // ── 7. CONTACT ADMIN ───────────────────────────────────────────
        else if (text === "7" || text.includes("contact") || text.includes("call") ||
                 text.includes("number") || text.includes("admin") || text.includes("whatsapp")) {

            session.lastMenu = 'contact';
            const contactMsg =
`📞 *Contact Codestra Technology*
━━━━━━━━━━━━━━━━━━━━━━━━━━━

👤 *Admin & Business Line:*
   📱 Call: *0756667333*
   💬 WhatsApp: *0743186648*

━━━━━━━━━━━━━━━━━━━━━━━━━━━
We are available *24 hours a day, 7 days a week*
to assist you with any inquiry!

_Type *Menu* to return to the main menu_`;
            await sock.sendMessage(sender, { text: contactMsg });
        }

        // ── DEFAULT / FALLBACK ─────────────────────────────────────────
        else {
            const fallback =
`🤔 Sorry, I didn't quite catch that.

Type one of the following to get started:

1️⃣  *Web* — Web Development
2️⃣  *System* — Software Systems
3️⃣  *App* — Mobile Apps & Web
4️⃣  *Pricing* — Our Price List
5️⃣  *Design* — Graphics & Video
6️⃣  *About* — About Us
7️⃣  *Contact* — Reach Admin

Or type *Menu* to see the full menu!`;
            await sock.sendMessage(sender, { text: fallback });
        }
    });
}

startBot().catch(err => console.error("Critical Error:", err));
