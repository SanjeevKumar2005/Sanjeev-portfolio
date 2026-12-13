const dns = require('dns');
dns.setServers(['8.8.8.8', '1.1.1.1']);
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const nodemailer = require('nodemailer');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { body, validationResult } = require('express-validator');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const app = express();
app.set('trust proxy', 1);
const PORT = process.env.PORT || 5000;

// ==========================================
// 1. MIDDLEWARES & SECURITY
// ==========================================
app.use(express.json({ limit: '50kb' }));
app.use(cors());
app.use(helmet());

// Strict Rate Limiter (Contact, Guestbook & Admin Login ke liye)
const strictLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 5,
    message: { success: false, message: 'Too many requests from this IP, please try again after 15 minutes.' }
});

// AI Chat & JD Match Limiter
const aiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 25,
    message: { success: false, message: 'AI limit reached. Please try again in a few minutes.' }
});

// Live Metrics & Read Limiter
const metricsLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 80,
    message: { success: false, message: 'Too many metric requests.' }
});

// ==========================================
// 2. DATABASE CONNECTION
// ==========================================
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('✅ MongoDB Connected Successfully!'))
    .catch(err => console.log('❌ MongoDB Connection Error: ', err));

// ==========================================
// 3. SCHEMAS & MODELS
// ==========================================
const ContactSchema = new mongoose.Schema({
    name: String,
    email: String,
    message: String,
    date: { type: Date, default: Date.now }
});
const Contact = mongoose.model('Contact', ContactSchema);

const ProjectSchema = new mongoose.Schema({
    title: String,
    desc: String,
    tech: String,
    github: String
});
const Project = mongoose.model('Project', ProjectSchema);

const SiteMetricSchema = new mongoose.Schema({
    key:       { type: String, unique: true, default: 'portfolio_main' },
    visits:    { type: Number, default: 120 },
    claps:     { type: Number, default: 24 },
    updatedAt: { type: Date, default: Date.now }
});
const SiteMetric = mongoose.model('SiteMetric', SiteMetricSchema);

const GuestbookSchema = new mongoose.Schema({
    name:    { type: String, required: true, trim: true, maxlength: 50 },
    role:    { type: String, default: 'Visitor', trim: true, maxlength: 60 },
    message: { type: String, required: true, trim: true, maxlength: 220 },
    date:    { type: Date, default: Date.now }
});
const Guestbook = mongoose.model('Guestbook', GuestbookSchema);

// ==========================================
// 4. EXISTING ROUTES
// ==========================================
app.get('/api/health', (req, res) => {
    res.json({ success: true, message: 'Backend Server Chal Raha Hai!' });
});

app.post('/api/admin/login', strictLimiter, (req, res) => {
    const { username, password } = req.body;

    if (username === process.env.ADMIN_USERNAME && password === process.env.ADMIN_PASSWORD) {
        const token = jwt.sign({ role: 'admin' }, process.env.JWT_SECRET, { expiresIn: '1h' });
        res.json({ success: true, message: 'Login successful!', token });
    } else {
        res.status(401).json({ success: false, message: 'Invalid username or password' });
    }
});

function verifyToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ success: false, message: 'Access Denied: No token provided' });
    }

    try {
        req.user = jwt.verify(token, process.env.JWT_SECRET);
        next();
    } catch (err) {
        res.status(400).json({ success: false, message: 'Invalid Token' });
    }
}

app.get('/api/admin/messages', verifyToken, async (req, res) => {
    try {
        const messages = await Contact.find().sort({ date: -1 });
        res.json({ success: true, data: messages });
    } catch (error) {
        console.log('❌ ASLI ERROR YAHAN HAI:', error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
});


const contactSpamLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5, // 1 IP se 15 min mein max 5 messages
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: 'Too many messages sent. Please try again after 15 minutes.' }
});

app.post('/api/contact', contactSpamLimiter, async (req, res) => {
    try {
        const name    = String(req.body.name || 'Visitor').trim().slice(0, 100) || 'Visitor';
        const email   = String(req.body.email || 'Not provided').trim().slice(0, 150) || 'Not provided';
        const message = String(req.body.message || '').trim();

        if (!message) {
            return res.status(400).json({ success: false, message: 'Message cannot be empty.' });
        }

        if (message.length > 2000) {
            return res.status(400).json({ success: false, message: 'Message is too long (max 2000 characters).' });
        }

        // Same message 30 min mein 2 baar se zyada repeat hone par block
        const thirtyMinsAgo = Date.now() - 30 * 60 * 1000;
        const recentMsgs = await Contact.find().sort({ _id: -1 }).limit(20).select('message').lean();
        const repeatCount = recentMsgs.filter(m => {
            const msgTime = m._id && typeof m._id.getTimestamp === 'function' ? m._id.getTimestamp().getTime() : 0;
            return msgTime >= thirtyMinsAgo && String(m.message || '').trim().toLowerCase() === message.toLowerCase();
        }).length;

        if (repeatCount >= 2) {
            return res.status(429).json({
                success: false,
                message: 'Duplicate message detected. Please avoid sending the same message repeatedly.'
            });
        }

        const newContact = new Contact({ name, email, message });

                    await newContact.save();

        // 1. Pehle turant frontend ko response bhejo — ab "Sending..." kabhi stuck nahi hoga
        res.status(201).json({
            success: true,
            message: 'Message sent successfully!'
        });

        // 2. Background mein HTTPS API (Resend) se Gmail par instant alert bhejo
        if (process.env.RESEND_API_KEY) {
            const safe = (str) => String(str || '').replace(/[&<>"']/g, (m) => ({
                '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
            }[m]));

            fetch('https://api.resend.com/emails', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${process.env.RESEND_API_KEY}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    from: 'Sanjeev Portfolio <onboarding@resend.dev>',
                    to: [process.env.RECEIVER_EMAIL || 'sanjeevksingh.dev@gmail.com'],
                    ...(email.includes('@') ? { reply_to: email } : {}),
                    subject: `New Portfolio Message from ${name}`,

                    html: `
                        <h3>New Contact Message</h3>
                        <p><strong>Name:</strong> ${safe(name)}</p>
                        <p><strong>Email:</strong> ${safe(email)}</p>
                        <p><strong>Message:</strong><br/>${safe(message).replace(/\n/g, '<br/>')}</p>
                    `
                })
            })
            .then(async (r) => {
                if (!r.ok) console.error('Resend Email Error:', await r.text());
                else console.log('Email alert sent via Resend!');
            })
            .catch((err) => console.error('Email Background Error:', err.message));
        }
    } catch (error) {
        console.error('Contact Error:', error);
        if (!res.headersSent) {
            res.status(500).json({ success: false, message: 'Server error' });
        }
    }
});


// ==========================================
// 5. LIVE METRICS ROUTES (MongoDB)
// ==========================================
async function getOrCreateMetrics() {
    let doc = await SiteMetric.findOne({ key: 'portfolio_main' });
    if (!doc) doc = await SiteMetric.create({ key: 'portfolio_main', visits: 120, claps: 24 });
    return doc;
}

app.get('/api/metrics', metricsLimiter, async (req, res) => {
    try {
        const doc = await getOrCreateMetrics();
        res.json({ success: true, visits: doc.visits, claps: doc.claps });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Metrics error' });
    }
});

app.post('/api/metrics/visit', metricsLimiter, async (req, res) => {
    try {
        const doc = await SiteMetric.findOneAndUpdate(
            { key: 'portfolio_main' },
            { $inc: { visits: 1 }, $set: { updatedAt: new Date() } },
            { returnDocument: 'after', upsert: true, setDefaultsOnInsert: true }
        );
        res.json({ success: true, visits: doc.visits, claps: doc.claps });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Visit update failed' });
    }
});

app.post('/api/metrics/clap', metricsLimiter, async (req, res) => {
    try {
        const doc = await SiteMetric.findOneAndUpdate(
            { key: 'portfolio_main' },
            { $inc: { claps: 1 }, $set: { updatedAt: new Date() } },
            { returnDocument: 'after', upsert: true, setDefaultsOnInsert: true }
        );
        res.json({ success: true, visits: doc.visits, claps: doc.claps });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Clap update failed' });
    }
});

// ==========================================
// 6. MULTI-LANGUAGE VOICE AI CONCIERGE ROUTE
// ==========================================
function pickSuggestedAction(query) {
    const q = query.toLowerCase();
    if (/(project|pg life|sales|library|github|repo|build)/.test(q)) {
        return { label: 'View Projects', href: '#projects' };
    }
    if (/(skill|stack|tech|python|react|node|dsa|ai|ml|rag)/.test(q)) {
        return { label: 'Explore Skills', href: '#skills' };
    }
    if (/(cert|isro|google|oracle|nptel)/.test(q)) {
        return { label: 'Certifications', href: '#certifications' };
    }
    if (/(contact|hire|email|reach|intern|job)/.test(q)) {
        return { label: 'Quick Ping', action: 'open-ping' };
    }
    if (/(activity|commit|contrib)/.test(q)) {
        return { label: 'Live GitHub', href: '#activity' };
    }
    return null;
}

function detectFallbackLang(text) {
    if (/[\u0900-\u097F]/.test(text)) return 'hi-script';
    if (/\b(kya|kaise|kaun|kab|kaha|kahan|batao|bata|hai|hain|ho|kar|kiya|liye|ke baare|padhai|college|naam|bolo|chahiye|banaya|kaam|kitna|kitne|kaunsa|kaunsi|konsa|apna|baare|aata|jante|jaante|tum|aap|mera|uska|unka)\b/i.test(text)) {
        return 'hinglish';
    }
    return 'en-IN';
}

function buildSmartFallback(query, dbProjects) {
    const q = query.toLowerCase();
    const mode = detectFallbackLang(query);
    const projNames = dbProjects.length
        ? dbProjects.map(p => p.title).slice(0, 4).join(', ')
        : 'Employee Salary Prediction, Amazon Sales Analysis Dashboard, and PG-Life';

    let en = '';
    let hinglish = '';
    let hindiSpeech = '';

    if (/(project|work|build|app|pg life|banaya|kaam)/.test(q)) {
        en = `Sanjeev has built hands-on projects including ${projNames}. Every project focuses on clean UI, practical backend logic, and real-world usability.`;
        hinglish = `Sanjeev ne ${projNames} jaise practical projects banaye hain. Har project mein clean UI, real backend logic aur practical usability par focus hai.`;
        hindiSpeech = `संजीव ने ${projNames} जैसे प्रैक्टिकल प्रोजेक्ट्स बनाए हैं। हर प्रोजेक्ट में क्लीन यूआई, रियल बैकएंड लॉजिक और प्रैक्टिकल यूजेबिलिटी पर फोकस है।`;
    } else if (/(skill|stack|tech|python|react|node|mongo|java|dsa|ai|ml|rag|aata|jante|jaante)/.test(q)) {
        en = 'Sanjeev specializes in AI, Machine Learning, and Full-Stack Web Development. His core stack includes Python, React, Node.js, MongoDB, Java DSA, and Power BI.';
        hinglish = 'Sanjeev AI, Machine Learning aur Full-Stack Web Development mein strong hain. Unka core stack Python, React, Node.js, MongoDB, Java DSA aur Power BI hai.';
        hindiSpeech = 'संजीव AI, Machine Learning और Full-Stack Web Development में स्ट्रॉन्ग हैं। उनका कोर स्टैक Python, React, Node.js, MongoDB, Java DSA और Power BI है।';
    } else if (/(hire|why|strength|about|intro|who|kaun|baare|college|padhai|naam)/.test(q)) {
        en = 'Sanjeev Kumar Singh is a B.Tech CSE student at Sityog Institute of Technology with internships at IBM and Microsoft Elevate. He combines AI, Machine Learning, full-stack engineering, and DSA skills to ship practical software.';
        hinglish = 'Sanjeev Kumar Singh Sityog Institute of Technology se B.Tech CSE kar rahe hain. Unhone IBM aur Microsoft Elevate ke saath internships ki hain aur woh AI, ML aur Full-Stack software banate hain.';
        hindiSpeech = 'संजीव कुमार सिंह सित्योग इंस्टिट्यूट ऑफ टेक्नोलॉजी से B.Tech CSE कर रहे हैं। उन्होंने IBM और Microsoft Elevate के साथ इंटर्नशिप की है और वे AI, ML और Full-Stack सॉफ्टवेयर बनाते हैं।';
    } else if (/(cert|isro|google|oracle|nptel|certificate)/.test(q)) {
        en = 'Sanjeev holds verified certifications from ISRO, Oracle University, Google, IBM, and Microsoft Elevate.';
        hinglish = 'Sanjeev ke paas ISRO, Oracle University, Google, IBM aur Microsoft Elevate ke verified certifications hain.';
        hindiSpeech = 'संजीव के पास ISRO, Oracle University, Google, IBM और Microsoft Elevate के वेरिफाइड सर्टिफिकेशंस हैं।';
    } else if (/(contact|email|mail|reach|intern|job|baat|connect)/.test(q)) {
        en = 'You can reach Sanjeev at sanjeevksingh.dev@gmail.com, or switch to the Quick Ping tab right here to send a direct message.';
        hinglish = 'Aap Sanjeev ko sanjeevksingh.dev@gmail.com par mail kar sakte hain, ya yahin Quick Ping tab se direct message bhej sakte hain.';
        hindiSpeech = 'आप संजीव को sanjeevksingh.dev@gmail.com पर मेल कर सकते हैं, या यहीं Quick Ping टैब से डायरेक्ट मैसेज भेज सकते हैं।';
    } else if (/(github|repo|contrib|commit)/.test(q)) {
        en = "Sanjeev's live GitHub profile (@SanjeevKumar2005) tracks real-time commits, active repositories, and contribution streaks right inside the Activity section.";
        hinglish = 'Sanjeev ka live GitHub profile @SanjeevKumar2005 hai, jahan unke recent commits aur active repositories Activity section mein live sync hote hain.';
        hindiSpeech = 'संजीव का लाइव GitHub प्रोफाइल SanjeevKumar2005 है, जहाँ उनके रीसेंट कमिट्स और एक्टिव रिपॉजिटरीज Activity सेक्शन में लाइव सिंक होते हैं।';
    } else {
        en = `Sanjeev Kumar Singh is an AI, Machine Learning, and Full-Stack Developer skilled in Python, React, Node.js, MongoDB, and Java DSA. Feel free to ask about his projects (${projNames}), certifications, or send a Quick Ping!`;
        hinglish = `Sanjeev Kumar Singh ek AI, Machine Learning aur Full-Stack Developer hain jo Python, React, Node.js aur MongoDB par kaam karte hain. Aap unke projects, skills ya resume ke baare mein pooch sakte hain.`;
        hindiSpeech = 'संजीव कुमार सिंह एक AI, Machine Learning और Full-Stack डेवलपर हैं जो Python, React, Node.js और MongoDB पर काम करते हैं। आप उनके प्रोजेक्ट्स, स्किल्स या रिज्यूमे के बारे में पूछ सकते हैं।';
    }

    if (mode === 'hi-script') {
        return { reply: hindiSpeech, speechText: hindiSpeech, lang: 'hi-IN' };
    }
    if (mode === 'hinglish') {
        return { reply: hinglish, speechText: hindiSpeech, lang: 'hi-IN' };
    }
    return { reply: en, speechText: en, lang: 'en-IN' };
}

app.post('/api/ai-chat',
    aiLimiter,
    [
        body('message').trim().isLength({ min: 1, max: 500 }).withMessage('Please enter a valid question (max 500 chars).')
    ],
    async (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ success: false, message: errors.array()[0].msg });
        }

        const userMsg = req.body.message;
        const rawHistory = Array.isArray(req.body.history) ? req.body.history.slice(-6) : [];
        const currentSection = String(req.body.currentSection || 'home').replace(/[^a-z0-9_-]/gi, '').slice(0, 24) || 'home';
        const persona = req.body.persona === 'tech' ? 'tech' : 'recruiter';
        const personaGuide = persona === 'tech'
            ? 'MODE: TECH DEEP-DIVE — Speak like a sharp software engineer. Explain architecture, MERN security (Helmet, rate limiters, validation), 60fps canvas optimization, 3D Fibonacci sphere projection, ML preprocessing, and engineering tradeoffs concisely.'
            : 'MODE: RECRUITER BRIEF — Speak like a warm hiring concierge. Emphasize measurable impact (89k+ Amazon rows, IBM & Microsoft Elevate internships, CGPA 7.93, 16-tech stack) and role readiness.';
        const fallbackAction = typeof pickSuggestedAction === 'function' ? pickSuggestedAction(userMsg) : null;

        let dbProjects = [];
        let liveTelemetry = 'Live MongoDB Atlas connected';
        try {
            dbProjects = await Project.find().limit(10).lean();
            const models = req.app?.locals?.models || require('mongoose').models || {};
            const MetricModel = models.Metric || models.Metrics || models.Stat || models.Stats;
            const GuestModel  = models.Guestbook || models.Guest || models.Visitor || models.Note;
            const parts = [];
            if (MetricModel) {
                const m = await MetricModel.findOne().lean();
                if (m) {
                    if (m.visits != null) parts.push(`${m.visits} live portfolio views`);
                    if (m.claps != null) parts.push(`${m.claps} appreciation claps`);
                }
            }
            if (GuestModel) {
                const gCount = await GuestModel.countDocuments();
                parts.push(`${gCount} visitor wall notes`);
            }
            if (parts.length) liveTelemetry = parts.join(', ');
        } catch (e) {}

        const projectSummary = dbProjects.length
            ? dbProjects.map(p => `- ${p.title} (${p.tech || 'Tech'}): ${p.desc || ''}`).join('\n')
            : '- Employee Salary Prediction (Python, ML)\n- Amazon Sales Analysis (Power BI, Python)\n- PG-Life (HTML, CSS, JS, PHP, MySQL)';

        const staticCommands = new Set([
            'scroll:home', 'scroll:about', 'scroll:skills', 'scroll:projects',
            'scroll:experience', 'scroll:education', 'scroll:certifications',
            'scroll:activity', 'scroll:suite', 'scroll:contact',
            'theme:dark', 'theme:light', 'theme:toggle',
            'season:summer', 'season:autumn', 'season:winter',
            'resume:download', 'copy:email', 'tab:ping', 'terminal:open', 'tour:start',
            'skills:all', 'skills:ai', 'skills:web', 'skills:core', 'skills:globe', 'skills:circuit',
            'arch:salary', 'arch:amazon', 'arch:pg',
            'cert:isro', 'cert:oracle', 'cert:google', 'cert:ibm', 'cert:microsoft', 'cert:nptel'
        ]);

        const isValidUiCommand = (cmd) => {
            if (!cmd || typeof cmd !== 'string') return false;
            const trimmed = cmd.trim();
            if (staticCommands.has(trimmed.toLowerCase())) return true;
            if (/^jd:.{4,180}$/i.test(trimmed)) return true;
            if (/^ping:[^|]{1,60}\|.{5,400}$/i.test(trimmed)) return true;
            return false;
        };

        const buildEnglishFallback = (msg) => {
            const q = msg.toLowerCase();
                        // Conversational Intents (Greetings, Thanks, Compliments, Identity, Bye)
            const wordCount = q.split(/\s+/).filter(Boolean).length;
            const hasTopic = /\b(project\w*|skill\w*|intern\w*|certif\w*|resume|cv|arch\w*|jd|email|tour|terminal|theme|dark|light|winter|autumn|summer)\b/.test(q);

            if (!hasTopic && wordCount <= 6 && /\b(hi|hello|hey|hii+|good morning|good afternoon|good evening|namaste)\b/.test(q)) {
                return {
                    reply: persona === 'tech'
                        ? "Hello! Welcome to **Sanjeev's Tech Deep-Dive AI**. Ask me about the **Portfolio Architecture**, **3D Skills Core math**, **Backend Security**, or his **AI/ML & MERN projects**."
                        : "Hello! Welcome to **Sanjeev Kumar Singh's portfolio**. Would you like to explore his **Featured Projects**, check his **Internships**, or run a **JD Role-Fit** check?",
                    uiCommand: null,
                    action: null,
                    suggestions: persona === 'tech'
                        ? ['Portfolio Architecture', '3D Skills Core Math', 'Backend Security Stack']
                        : ['Featured Projects', 'Internship Experience', 'Why hire Sanjeev?']
                };
            }
            if (/\b(thank\w*|thx|tysm|appreciate)\b/.test(q)) {
                return {
                    reply: "You're very welcome! I'm glad I could help. Would you like to download **Sanjeev's Resume** or send him a quick message?",
                    uiCommand: null,
                    action: { label: 'Open Quick Ping', action: 'open-ping' },
                    suggestions: ['Download Resume', 'Draft recruiter message', 'Copy Email']
                };
            }
            if (!hasTopic && /\b(excellent|exclient|awesome|amazing|impressive|great|superb|fantastic|brilliant|nice|cool|love it|well done)\b/.test(q)) {
                return {
                    reply: "Thank you so much! Sanjeev put a lot of care into combining **AI/ML engineering** with clean interactive design. Want to inspect his **Projects** or test a live **JD Fit** score?",
                    uiCommand: null,
                    action: { label: 'Explore Projects', href: '#projects' },
                    suggestions: ['Amazon Sales Architecture', 'Highlight AI Skills', 'Check JD fit for AI/ML Intern']
                };
            }
            if (/\b(who are you|what are you|what can you do|your name|help me)\b/.test(q)) {
                return {
                    reply: "I'm **Sanjeev Kumar Singh's Agentic Portfolio AI**. I can walk you through his **AI/ML & Full-Stack work**, open **System Architecture modals & Certificates**, run a **JD Fit check**, or **auto-draft a message** to him!",
                    uiCommand: null,
                    action: null,
                    suggestions: ['Amazon Sales Architecture', 'Open ISRO Certificate', 'Draft recruiter message']
                };
            }
            if (!hasTopic && /\b(bye|goodbye|see you|take care|good night)\b/.test(q)) {
                return {
                    reply: "Goodbye, and thank you for visiting **Sanjeev's portfolio**! Feel free to connect anytime at **`sanjeevksingh.dev@gmail.com`**.",
                    uiCommand: null,
                    action: { label: 'Send Quick Ping', action: 'open-ping' },
                    suggestions: ['Download Resume', 'Copy Email', 'Featured Projects']
                };
            }

            if (/\b(message|ping|draft|write to|reach out to|send note)\b.*\b(sanjeev|him|recruiter|internship|role|job)\b|\b(draft recruiter message)\b/.test(q)) {
                const nameMatch = msg.match(/\b(?:i am|i'm|this is|from)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)/);
                const sender = nameMatch ? nameMatch[1] : 'Recruiter';
                const roleMatch = msg.match(/\b(?:for|about|regarding)\s+([^.?!]{4,70})/i);
                const topic = roleMatch ? roleMatch[1].trim() : 'an AI/ML or Full-Stack Software Engineering opportunity';
                const draft = `Hi Sanjeev, I reviewed your portfolio and would love to connect regarding ${topic}. Please share a good time to discuss.`;
                return {
                    reply: "I've opened **Quick Ping** and drafted a professional message to Sanjeev for you — just enter your email address and click **Send**!",
                    uiCommand: `ping:${sender}|${draft}`,
                    action: null,
                    suggestions: ['Download Resume', 'Copy Email', 'Why hire Sanjeev?']
                };
            }
            if (/\b(portfolio architecture|website architecture|this site.*architecture)\b/.test(q) || (persona === 'tech' && /\b(backend security|3d skills.*math|fibonacci|60fps|canvas)\b/.test(q))) {
                if (persona !== 'tech') {
                    return {
                        reply: '**Portfolio Highlights (Recruiter Overview):**\n- Built end-to-end on the **MERN Stack** with live **MongoDB Atlas** visitor telemetry, a **JD-to-PDF Brief Generator**, and a **Voice AI Concierge**.\n- Demonstrates production full-stack ownership, clean UI/UX engineering, and practical AI integration.',
                        uiCommand: null,
                        action: { label: 'Try JD Fit Analyzer', href: '#suite' },
                        suggestions: ['Why hire Sanjeev?', 'Check JD fit for AI/ML Intern', 'Download Resume']
                    };
                }
                if (/\b(3d|globe|math|fibonacci)\b/.test(q)) {
                    return { reply: '**3D Neural Skills Core Internals:**\n- Maps 16 DOM nodes onto a **3D Fibonacci Sphere** using golden-angle projection (`fov / (fov - z*r)`).\n- Renders synaptic pulses and a rotating octahedron on HTML5 Canvas, auto-pausing off-screen via `IntersectionObserver`.', uiCommand: 'skills:globe', action: null, suggestions: ['Backend Security Stack', 'Portfolio Architecture', 'Switch to Circuit View'] };
                }
                if (/\b(security|backend|express|mongo|rate)\b/.test(q)) {
                    return { reply: '**Backend Security & API Stack:**\n- **Node.js + Express + MongoDB Atlas** hardened with `helmet`, route-specific `express-rate-limit`, and `express-validator`.\n- **Gemini Agentic API** enforces strict JSON output with a 10s `AbortController` timeout and instant cold-start fallback.', uiCommand: null, action: null, suggestions: ['Portfolio Architecture', '3D Skills Core Math', 'Open Terminal'] };
                }
                return { reply: '**Portfolio System Architecture:**\n- **Frontend:** Vanilla ES6+, 60fps 1x-DPR **Season Canvas Engine**, 3D Fibonacci Skills Core, and Web Speech API with hands-free loop.\n- **Backend:** Express REST API + MongoDB Atlas (Visits, Claps, Projects, Guestbook) + **Gemini Agentic Tool-Calling**.', uiCommand: null, action: null, suggestions: ['Backend Security Stack', '3D Skills Core Math', 'Amazon Sales Architecture'] };
            }
            if (/\b(architecture|arch|pipeline)\b/.test(q) && !/\b(portfolio|website|this site)\b/.test(q)) {
                const key = /amazon|sales|power/.test(q) ? 'amazon' : /pg/.test(q) ? 'pg' : 'salary';
                return { reply: `Opening the interactive **System Architecture** breakdown for you right now.`, uiCommand: `arch:${key}`, action: null, suggestions: ['Amazon Sales Architecture', 'Highlight AI Skills', 'Download Resume'] };
            }
            if (/\b(open|show|view)\b.*\b(certif\w*|cert)\b|\b(isro|oracle|google|ibm|nptel|microsoft)\b.*\b(certif\w*|cert)\b/.test(q)) {
                const key = /isro/.test(q) ? 'isro' : /oracle/.test(q) ? 'oracle' : /google/.test(q) ? 'google' : /microsoft/.test(q) ? 'microsoft' : /nptel/.test(q) ? 'nptel' : 'ibm';
                return { reply: `Opening Sanjeev's verified **${key.toUpperCase()} Certificate** in the viewer.`, uiCommand: `cert:${key}`, action: null, suggestions: ['Open ISRO Certificate', 'Open Oracle Certificate', 'Show Internships'] };
            }
            if (/\b(jd|job description|role fit|check fit)\b/.test(q)) {
                const role = msg.replace(/^.*?\b(for|with|:)\s*/i, '').trim();
                const target = role.length >= 8 ? role.slice(0, 140) : 'AI/ML & Full-Stack Developer Intern skilled in Python, React, Node.js, MongoDB, Java DSA';
                return { reply: `Running the live **JD Match Analyzer** for this role — you can download the tailored 1-page PDF brief right after!`, uiCommand: `jd:${target}`, action: null, suggestions: ['Download Resume', 'Why hire Sanjeev?', 'Draft recruiter message'] };
            }
            if (/\b(circuit view|circuit)\b/.test(q)) {
                return { reply: 'Switching the Skills section to **Circuit View**.', uiCommand: 'skills:circuit', action: null, suggestions: ['Switch to 3D Neural Core', 'Highlight AI Skills', 'Show Projects'] };
            }
            if (/\b(highlight|filter|focus)\b.*\b(ai|ml)\b/.test(q)) {
                return { reply: 'Filtering the **3D Neural Skills Core** to highlight Sanjeev’s **AI / ML** stack.', uiCommand: 'skills:ai', action: null, suggestions: ['Highlight Full-Stack Skills', 'Salary Architecture', 'Download Resume'] };
            }
            if (/\b(highlight|filter|focus)\b.*\b(web|full[\s-]*stack|mern)\b/.test(q)) {
                return { reply: 'Filtering the **3D Neural Skills Core** to highlight Sanjeev’s **Full-Stack Web** stack.', uiCommand: 'skills:web', action: null, suggestions: ['Highlight AI Skills', 'PG-Life Architecture', 'Download Resume'] };
            }
            if (/\b(tour|auto[\s-]*pilot)\b/.test(q)) {
                return { reply: 'Starting the **60-Second Auto-Pilot Voice Tour** across the portfolio!', uiCommand: 'tour:start', action: null, suggestions: ['Featured Projects', 'Download Resume', 'Open Terminal'] };
            }
            if (/\b(terminal|cli)\b/.test(q)) {
                return { reply: 'Opening the interactive **Developer CLI Terminal** — type `help` inside!', uiCommand: 'terminal:open', action: null, suggestions: ['Featured Projects', 'GitHub Activity', 'Download Resume'] };
            }
            if (/\b(dark mode|dark theme|switch to dark)\b/.test(q)) {
                return { reply: 'Switched the portfolio to **Dark Obsidian-Gold Mode**.', uiCommand: 'theme:dark', action: null, suggestions: ['Switch to Light Mode', 'Preview Winter', 'Show Projects'] };
            }
            if (/\b(light mode|bright mode|light theme|switch to light)\b/.test(q)) {
                return { reply: 'Switched the portfolio to **Bright Luxury Mode**.', uiCommand: 'theme:light', action: null, suggestions: ['Switch to Dark Mode', 'Show Tech Stack', 'Download Resume'] };
            }
            if (/\b(winter|snow)\b/.test(q)) {
                return { reply: 'Transitioning the 4K scenery to **Winter Mode** with live snowfall.', uiCommand: 'season:winter', action: null, suggestions: ['Preview Autumn', 'Preview Summer', 'GitHub Activity'] };
            }
            if (/\b(autumn|fall|leaves)\b/.test(q)) {
                return { reply: 'Transitioning the 4K scenery to **Autumn Mode** with falling maple leaves.', uiCommand: 'season:autumn', action: null, suggestions: ['Preview Winter', 'Preview Summer', 'Show Projects'] };
            }
            if (/\b(summer|sun)\b/.test(q)) {
                return { reply: 'Transitioning the 4K scenery back to **Summer Mode**.', uiCommand: 'season:summer', action: null, suggestions: ['Preview Autumn', 'Show Skills', 'Download Resume'] };
            }
            if (/\b(resume|cv|download)\b/.test(q)) {
                return { reply: "Starting the download for **Sanjeev Kumar Singh's Resume (PDF)**. Feel free to reach out via **Quick Ping** as well.", uiCommand: 'resume:download', action: { label: 'Open Quick Ping', action: 'open-ping' }, suggestions: ['Copy Email', 'Draft recruiter message', 'Featured Projects'] };
            }
            if (/\b(email|mail|contact|reach)\b/.test(q)) {
                return { reply: "Copied Sanjeev's email **`sanjeevksingh.dev@gmail.com`** to your clipboard. You can also send a direct note in the **Quick Ping** tab.", uiCommand: 'copy:email', action: { label: 'Open Quick Ping', action: 'open-ping' }, suggestions: ['Download Resume', 'Draft recruiter message', 'Internships'] };
            }
            if (/\b(views|claps|analytics|visitors|stats|telemetry)\b/.test(q)) {
                return { reply: `**Live Portfolio Telemetry:** ${liveTelemetry}.`, uiCommand: null, action: null, suggestions: ['GitHub Activity', 'Why hire Sanjeev?', 'Download Resume'] };
            }
            if (/\b(project\w*|built|work|amazon|salary|pg)\b/.test(q)) {
                if (persona === 'tech') {
                    return {
                        reply: '**Projects — Engineering Architecture:**\n- **Employee Salary Prediction:** Scikit-Learn regression pipeline with Pandas feature encoding & cross-validation.\n- **Amazon Sales Analysis:** Python ETL cleaning 89k+ rows + star-schema data model with custom Power BI DAX measures.\n- **PG-Life:** Normalized MySQL relational schema, session-based PHP auth, and responsive Vanilla JS filtering.',
                        uiCommand: 'scroll:projects',
                        action: { label: 'Explore Projects', href: '#projects' },
                        suggestions: ['Amazon Sales Architecture', 'Salary Prediction Architecture', 'Portfolio Architecture']
                    };
                }
                const topList = dbProjects.length
                    ? dbProjects.slice(0, 3).map(p => `- **${p.title}** (${p.tech || 'Full-Stack / AI'})`).join('\n')
                    : '- **Employee Salary Prediction** (Python, ML)\n- **Amazon Sales Analysis** (Power BI, Python)\n- **PG-Life** (Full-Stack Web App)';
                return { reply: `**Sanjeev's Featured Projects (Business Impact):**\n${topList}`, uiCommand: 'scroll:projects', action: { label: 'Explore Projects', href: '#projects' }, suggestions: ['Why hire Sanjeev?', 'Check JD fit for AI/ML Intern', 'Download Resume'] };
            }
            if (/\b(skill\w*|tech|stack|language|java|python|mern|dsa|ai|ml)\b/.test(q)) {
                if (persona === 'tech') {
                    return {
                        reply: '**Technical Stack — Under the Hood:**\n- **AI / ML:** Python, Scikit-Learn, Pandas/NumPy ETL, RAG retrieval pipelines, and JSON-schema Agentic AI.\n- **Full-Stack:** React, Node.js/Express REST APIs, MongoDB Atlas, MySQL, and 60fps HTML5 Canvas.\n- **Core CS:** Java Data Structures & Algorithms, C++ OOP, and Git version control.',
                        uiCommand: 'scroll:skills',
                        action: { label: 'Open 3D Skills', href: '#skills' },
                        suggestions: ['3D Skills Core Math', 'Backend Security Stack', 'Highlight AI Skills']
                    };
                }
                return { reply: '**Core Technical Stack:**\n- **AI / ML:** Python, Machine Learning, RAG workflows, Agentic AI\n- **Full-Stack:** React, Node.js, Express, MongoDB, SQL, HTML/CSS\n- **Core CS & BI:** Java (DSA), C++, Power BI', uiCommand: 'scroll:skills', action: { label: 'Open 3D Skills', href: '#skills' }, suggestions: ['Highlight AI Skills', 'Check JD fit for Full-Stack Intern', 'Download Resume'] };
            }
            if (/\b(intern\w*|experience|ibm|microsoft)\b/.test(q)) {
                if (persona === 'tech') {
                    return {
                        reply: '**Internship Engineering Work:**\n- **IBM (AI Intern, Jun–Jul 2025):** Built supervised ML pipelines for salary prediction — handling missing-value imputation, categorical encoding, and model evaluation.\n- **Microsoft Elevate × AICTE (Power BI Intern, Feb–Mar 2026):** Engineered multi-source ETL and DAX KPI models over 89,000+ e-commerce records.',
                        uiCommand: 'scroll:experience',
                        action: { label: 'View Experience', href: '#experience' },
                        suggestions: ['Amazon Sales Architecture', 'Salary Prediction Architecture', 'Open ISRO Certificate']
                    };
                }
                return { reply: '**Internship Experience:**\n- **IBM** — Artificial Intelligence Intern (Jun–Jul 2025), delivered applied ML solutions.\n- **Microsoft Elevate × AICTE** — Power BI Intern (Feb–Mar 2026), analyzed 89k+ sales records into executive dashboards.', uiCommand: 'scroll:experience', action: { label: 'View Experience', href: '#experience' }, suggestions: ['Open ISRO Certificate', 'Why hire Sanjeev?', 'Download Resume'] };
            }
            if (/\b(certif\w*|isro|oracle|google|nptel)\b/.test(q)) {
                return { reply: '**Verified Certifications:**\n- **ISRO (IIRS)** — AI/ML for Geodata Analytics\n- **Oracle University** — Agentic AI Foundations\n- **Google** AI Essentials, **IBM** AI Fundamentals & **NPTEL**', uiCommand: 'scroll:certifications', action: { label: 'View Certifications', href: '#certifications' }, suggestions: ['Open ISRO Certificate', 'Open Oracle Certificate', 'Download Resume'] };
            }
            if (persona === 'tech') {
                return {
                    reply: '**Engineering Profile — Sanjeev Kumar Singh:**\n- **Focus:** End-to-end **AI/ML pipelines**, **MERN REST APIs**, and **Java DSA** optimization (B.Tech CSE 2023–2027).\n- **This Site:** Built with Vanilla ES6+, a 60fps 1x-DPR Season Canvas, 3D Fibonacci Skills Core, and Express + MongoDB + Gemini tool-calling.',
                    uiCommand: null,
                    action: fallbackAction || { label: 'Explore Projects', href: '#projects' },
                    suggestions: ['Portfolio Architecture', '3D Skills Core Math', 'Backend Security Stack']
                };
            }
            return {
                reply: "I'd love to introduce you! Sanjeev Kumar Singh is a **B.Tech CSE (2023–2027)** student and **IBM & Microsoft Elevate Intern**, passionate about **AI/ML, Java DSA, and Full-Stack Development**. Ask me about his projects, certifications, or say **\"Draft recruiter message\"**!",
                uiCommand: null,
                action: fallbackAction || { label: 'Explore Projects', href: '#projects' },
                suggestions: ['Why hire Sanjeev?', 'Check JD fit for AI/ML Intern', 'Draft recruiter message']
            };
        };

        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey || apiKey === 'your_gemini_api_key_here') {
            const fb = buildEnglishFallback(userMsg);
            return res.json({
                success: true,
                mode: 'smart-db',
                lang: 'en-IN',
                reply: fb.reply,
                speechText: fb.reply.replace(/[*`_#]/g, ''),
                uiCommand: fb.uiCommand,
                action: fb.action,
                suggestions: fb.suggestions
            });
        }

        const systemPrompt = `You are the official English-only Agentic Portfolio AI Concierge for Sanjeev Kumar Singh.
LIVE CONTEXT: The visitor is currently viewing section "#${currentSection}" on the page. Live MongoDB Telemetry: ${liveTelemetry}.
${personaGuide}

STRICT RULES:
1. Respond ONLY in warm, sweet, welcoming, and polite English — sound like a gracious personal host representing Sanjeev. Never use Hindi or Hinglish.
2. Answer ONLY questions about Sanjeev Kumar Singh, his portfolio, skills, projects, internships, certifications, live telemetry, hiring, or live UI commands on this website. Gently redirect off-topic queries back to his portfolio.
3. Keep answers concise (2 to 3 warm lines or compact bullets). Use **bold** in "reply", no emojis, no invented facts, and never share any phone number.
4. For "speechText", write smooth spoken English without dots, slashes, or brackets (say "B Tech in Computer Science from the 2023 to 2027 batch" and "AI and Machine Learning").
5. Return ONLY valid JSON matching this exact schema:
{
  "reply": "Markdown-formatted English response",
  "speechText": "Warm, smooth spoken English version",
  "uiCommand": null or one of:
    - Navigation: "scroll:home","scroll:about","scroll:skills","scroll:projects","scroll:experience","scroll:education","scroll:certifications","scroll:activity","scroll:suite","scroll:contact"
    - Deep Modals (ONLY for those 3 specific projects or certificates; NEVER use arch:salary for "Portfolio Architecture" — set uiCommand to null): "arch:salary","arch:amazon","arch:pg","cert:isro","cert:oracle","cert:google","cert:ibm","cert:microsoft","cert:nptel"
    - 3D Skills Control: "skills:ai","skills:web","skills:core","skills:all","skills:globe","skills:circuit"
    - Smart Ping Auto-Fill (when user asks to message/ping/draft a note to Sanjeev): "ping:<Sender Name or Recruiter>|<Polite drafted message>"
    - Tools & Theme: "jd:<role text to analyze>","theme:dark","theme:light","theme:toggle","season:summer","season:autumn","season:winter","resume:download","copy:email","tab:ping","terminal:open","tour:start",
  "action": null or { "label": "Short CTA", "href": "#projects" } or { "label": "Quick Ping", "action": "open-ping" },
  "suggestions": ["3 short contextual English follow-up prompts"]
}

Profile Facts:
- Name: Sanjeev Kumar Singh (B.Tech CSE, 2023-2027, Sityog Institute of Technology, Aurangabad, Bihar; from Sasaram, Bihar)
- Internships: IBM (AI Intern, Jun-Jul 2025) and Microsoft Elevate x AICTE (Power BI Intern, Feb-Mar 2026)
- Role: Aspiring AI/ML & Full-Stack Web Developer | DSA Problem Solver
- Skills: Python, Machine Learning, Java (DSA), C++, React, Node.js, Express, MongoDB, SQL, HTML/CSS, Power BI, RAG workflows, AI Agents
- Certifications: ISRO (IIRS) AI/ML for Geodata Analytics, Oracle University Agentic AI Foundations, Google AI & Prompting Essentials, IBM AI Fundamentals, NPTEL
- Email: sanjeevksingh.dev@gmail.com | GitHub: https://github.com/SanjeevKumar2005
- Projects from Live MongoDB:
${projectSummary}`;

        try {
            const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
            const controller = new AbortController();
            const timer = setTimeout(() => controller.abort(), 10000);

            const historyContents = rawHistory
                .filter(m => m && typeof m.content === 'string' && m.content.trim())
                .map(m => ({
                    role: m.role === 'assistant' ? 'model' : 'user',
                    parts: [{ text: m.content.trim().slice(0, 500) }]
                }));
            while (historyContents.length && historyContents[0].role !== 'user') {
                historyContents.shift();
            }

            const modeTag = persona === 'tech'
                ? '[ACTIVE PERSONA: TECH DEEP-DIVE — Explain system architecture, algorithms, security, and code-level tradeoffs, NOT a generic HR bio.]'
                : '[ACTIVE PERSONA: RECRUITER MODE — Highlight business impact, internship outcomes, metrics, and hiring readiness concisely.]';

            const contents = [
                ...historyContents,
                { role: 'user', parts: [{ text: `${modeTag}\nUser Question: ${userMsg}` }] }
            ];

            const aiRes = await fetch(
                `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`,
                {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    signal: controller.signal,
                    body: JSON.stringify({
                        system_instruction: { parts: [{ text: systemPrompt }] },
                        contents,
                        generationConfig: {
                            temperature: 0.45,
                            maxOutputTokens: 450,
                            responseMimeType: 'application/json'
                        }
                    })
                }
            );
            clearTimeout(timer);

            if (!aiRes.ok) throw new Error(`Gemini HTTP ${aiRes.status}`);
            const aiJson = await aiRes.json();
            const rawText = aiJson?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
            if (!rawText) throw new Error('Empty AI response');

            let parsed;
            try {
                const cleaned = rawText.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
                const match = cleaned.match(/\{[\s\S]*\}/);
                parsed = JSON.parse(match ? match[0] : cleaned);
            } catch (e) {
                parsed = { reply: rawText, speechText: rawText };
            }

            const reply = String(parsed.reply || '').trim();
            if (!reply) throw new Error('Blank parsed reply');

            const uiCommand = isValidUiCommand(parsed.uiCommand) ? parsed.uiCommand.trim() : null;
            const suggestions = Array.isArray(parsed.suggestions) && parsed.suggestions.length
                ? parsed.suggestions.map(s => String(s).trim()).filter(Boolean).slice(0, 3)
                : ['Amazon Sales Architecture', 'Highlight AI Skills', 'Draft recruiter message'];

            return res.json({
                success: true,
                mode: 'gemini-live',
                lang: 'en-IN',
                reply,
                speechText: String(parsed.speechText || reply.replace(/[*`_#]/g, '')).trim(),
                uiCommand,
                action: parsed.action || fallbackAction,
                suggestions
            });
        } catch (err) {
            console.error('⚠️ AI fallback used:', err.message);
            const fb = buildEnglishFallback(userMsg);
            return res.json({
                success: true,
                mode: 'smart-db',
                lang: 'en-IN',
                reply: fb.reply,
                speechText: fb.reply.replace(/[*`_#]/g, ''),
                uiCommand: fb.uiCommand,
                action: fb.action,
                suggestions: fb.suggestions
            });
        }
    }
);



// ==========================================
// 6B. LIVE VISITOR WALL (GUESTBOOK)
// ==========================================
app.get('/api/guestbook', metricsLimiter, async (req, res) => {
    try {
        const notes = await Guestbook.find().sort({ date: -1 }).limit(12).lean();
        res.json({ success: true, data: notes });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Could not load visitor notes.' });
    }
});

app.post('/api/guestbook',
    strictLimiter,
    [
        body('name').trim().isLength({ min: 2, max: 50 }).withMessage('Name must be 2-50 characters.'),
        body('role').optional().trim().isLength({ max: 60 }),
        body('message').trim().isLength({ min: 5, max: 220 }).withMessage('Note must be 5-220 characters.')
    ],
    async (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ success: false, message: errors.array()[0].msg });
        }
        try {
            const note = await Guestbook.create({
                name: req.body.name,
                role: req.body.role || 'Visitor',
                message: req.body.message
            });
            res.status(201).json({ success: true, data: note });
        } catch (err) {
            res.status(500).json({ success: false, message: 'Failed to save note.' });
        }
    }
);

// ==========================================
// 6C. RECRUITER JD MATCH ANALYZER (AI + Fallback)
// ==========================================
app.post('/api/jd-match',
    aiLimiter,
    [
        body('jd').trim().isLength({ min: 8, max: 2500 }).withMessage('Please paste a role or job description (min 8 chars).')
    ],
    async (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ success: false, message: errors.array()[0].msg });
        }

        const jd = req.body.jd;
        const skillCatalog = [
            'Python', 'Machine Learning', 'AI', 'React', 'Node.js', 'Express',
            'MongoDB', 'SQL', 'MySQL', 'JavaScript', 'Java', 'C++', 'DSA',
            'HTML', 'CSS', 'Power BI', 'Pandas', 'NumPy', 'Git', 'REST API', 'RAG', 'Agentic AI'
        ];

        const lowerJD = jd.toLowerCase();
        const matched = skillCatalog.filter(s => lowerJD.includes(s.toLowerCase()));
        const fallbackScore = Math.min(96, Math.max(72, 68 + matched.length * 5));
        const fallbackProjects = [];
        if (/(ml|ai|python|data|predict|model)/.test(lowerJD)) fallbackProjects.push('Employee Salary Prediction (Python, ML)');
        if (/(bi|data|analytics|dashboard|pandas|numpy|sql)/.test(lowerJD)) fallbackProjects.push('Amazon Sales Analysis (Power BI, Python)');
        if (/(web|full|react|node|mongo|frontend|backend|js|html|css|php)/.test(lowerJD)) fallbackProjects.push('PG-Life Full-Stack Web App & AI Portfolio');
        if (!fallbackProjects.length) fallbackProjects.push('Employee Salary Prediction', 'Amazon Sales Analysis', 'PG-Life');

        const apiKey = process.env.GEMINI_API_KEY;
        if (apiKey && apiKey !== 'your_gemini_api_key_here') {
            try {
                const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
                const controller = new AbortController();
                const timer = setTimeout(() => controller.abort(), 10000);
                const prompt = `Analyze how well Sanjeev Kumar Singh fits this job description.
Sanjeev's Profile: B.Tech CSE (2023-2027), Internships at IBM (AI) & Microsoft Elevate (Power BI). Skills: Python, Machine Learning, React, Node.js, Express, MongoDB, SQL, JavaScript, Java (DSA), C++, HTML/CSS, Power BI, RAG, Agentic AI. Projects: Employee Salary Prediction (ML), Amazon Sales Analysis (Power BI + 89k rows), PG-Life (Full-Stack Web App), AI-powered Express/MongoDB Portfolio.

Return ONLY valid JSON:
{"score": <number 70-98>, "matchedSkills": ["..."], "recommendedProjects": ["..."], "verdict": "<2 crisp recruiter-ready sentences>"}

Job Description:
${jd}`;

                const aiRes = await fetch(
                    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`,
                    {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        signal: controller.signal,
                        body: JSON.stringify({
                            contents: [{ role: 'user', parts: [{ text: prompt }] }],
                            generationConfig: { temperature: 0.4, maxOutputTokens: 350, responseMimeType: 'application/json' }
                        })
                    }
                );
                clearTimeout(timer);

                if (aiRes.ok) {
                    const aiJson = await aiRes.json();
                    const raw = aiJson?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
                    if (raw) {
                        const parsed = JSON.parse(raw.replace(/^```json\s*/i, '').replace(/```$/i, '').trim());
                        return res.json({
                            success: true,
                            score: Number(parsed.score) || fallbackScore,
                            matchedSkills: Array.isArray(parsed.matchedSkills) && parsed.matchedSkills.length ? parsed.matchedSkills.slice(0, 8) : (matched.length ? matched : ['Python', 'React', 'Node.js', 'MongoDB']),
                            recommendedProjects: Array.isArray(parsed.recommendedProjects) && parsed.recommendedProjects.length ? parsed.recommendedProjects.slice(0, 3) : fallbackProjects,
                            verdict: parsed.verdict || 'Strong technical alignment across AI/ML and Full-Stack engineering with proven internship delivery.'
                        });
                    }
                }
            } catch (e) {}
        }

        return res.json({
            success: true,
            score: fallbackScore,
            matchedSkills: matched.length ? matched.slice(0, 8) : ['Python', 'React', 'Node.js', 'MongoDB', 'Java DSA'],
            recommendedProjects: fallbackProjects,
            verdict: `Sanjeev shows a ${fallbackScore}% match for this role, backed by hands-on internships at IBM and Microsoft Elevate plus production full-stack and AI/ML projects.`
        });
    }
);

/* ============================================================
   SECRET ADMIN API (Protected by ADMIN_PASSWORD + Brute-Force Shield)
============================================================ */
const adminAttempts = new Map();

function requireAdmin(req, res, next) {
    const configuredPass = process.env.ADMIN_PASSWORD;
    if (!configuredPass) {
        return res.status(503).json({ success: false, message: 'ADMIN_PASSWORD not set in Backend/.env' });
    }

    const ip = req.ip || 'local';
    const now = Date.now();
    const record = adminAttempts.get(ip) || { count: 0, resetAt: now + 15 * 60 * 1000 };
    if (now > record.resetAt) {
        record.count = 0;
        record.resetAt = now + 15 * 60 * 1000;
    }
    if (record.count >= 12) {
        return res.status(429).json({ success: false, message: 'Too many failed attempts. Try again in 15 minutes.' });
    }

    const provided = String(req.headers['x-admin-key'] || '');
    if (provided !== configuredPass) {
        record.count += 1;
        adminAttempts.set(ip, record);
        return res.status(401).json({ success: false, message: 'Invalid admin password.' });
    }

    adminAttempts.delete(ip);
    next();
}

function getPortfolioModels() {
    const models = Project?.db?.models || {};
    return {
        ProjectModel: Project,
        ContactModel: models.Contact || models.Message || models.Inquiry || null,
        GuestbookModel: models.Guestbook || models.Guest || models.Note || models.Visitor || null
    };
}

app.get('/api/health', (req, res) => {
    res.status(200).json({ status: 'ok' });
});


app.post('/api/admin/verify', requireAdmin, (req, res) => {
    res.json({ success: true, message: 'Admin session authenticated.' });
});

app.get('/api/admin/messages', requireAdmin, async (req, res) => {
    try {
        const { ContactModel } = getPortfolioModels();
        if (!ContactModel) return res.status(404).json({ success: false, message: 'Contact model not found.' });
        const list = await ContactModel.find().sort({ _id: -1 }).limit(25).lean();
        res.json({ success: true, data: list });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

app.delete('/api/admin/messages/:id', requireAdmin, async (req, res) => {
    try {
        const { ContactModel } = getPortfolioModels();
        if (!ContactModel) return res.status(404).json({ success: false, message: 'Contact model not found.' });
        const deleted = await ContactModel.findByIdAndDelete(req.params.id);
        if (!deleted) return res.status(404).json({ success: false, message: 'Message not found.' });
        res.json({ success: true, message: 'Message deleted.' });
    } catch (err) {
        res.status(400).json({ success: false, message: 'Invalid message ID.' });
    }
});

app.get('/api/admin/guestbook', requireAdmin, async (req, res) => {
    try {
        const { GuestbookModel } = getPortfolioModels();
        if (!GuestbookModel) return res.status(404).json({ success: false, message: 'Guestbook model not found.' });
        const list = await GuestbookModel.find().sort({ _id: -1 }).limit(30).lean();
        res.json({ success: true, data: list });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

app.delete('/api/admin/guestbook/:id', requireAdmin, async (req, res) => {
    try {
        const { GuestbookModel } = getPortfolioModels();
        if (!GuestbookModel) return res.status(404).json({ success: false, message: 'Guestbook model not found.' });
        const deleted = await GuestbookModel.findByIdAndDelete(req.params.id);
        if (!deleted) return res.status(404).json({ success: false, message: 'Note not found.' });
        res.json({ success: true, message: 'Visitor Wall note removed.' });
    } catch (err) {
        res.status(400).json({ success: false, message: 'Invalid note ID.' });
    }
});

app.get('/api/admin/projects', requireAdmin, async (req, res) => {
    try {
        const list = await Project.find().sort({ _id: -1 }).limit(30).lean();
        res.json({ success: true, data: list });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

app.post('/api/admin/projects', requireAdmin, async (req, res) => {
    try {
        const title = String(req.body.title || '').trim();
        const tech  = String(req.body.tech || '').trim();
        const desc  = String(req.body.desc || '').trim();
        const link  = String(req.body.link || '').trim();
        if (!title || !tech || !desc) {
            return res.status(400).json({ success: false, message: 'Title, Tech, and Description are required.' });
        }
        const doc = await Project.create({
            title,
            tech,
            desc,
            link: link || 'https://github.com/SanjeevKumar2005',
            github: link || 'https://github.com/SanjeevKumar2005',
            liveUrl: link || 'https://github.com/SanjeevKumar2005',
            category: /ai|ml|python/i.test(tech) ? 'AI / ML' : 'Full-Stack'
        });
        res.json({ success: true, data: doc });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

app.delete('/api/admin/projects/:id', requireAdmin, async (req, res) => {
    try {
        const deleted = await Project.findByIdAndDelete(req.params.id);
        if (!deleted) return res.status(404).json({ success: false, message: 'Project not found.' });
        res.json({ success: true, message: 'Project deleted from MongoDB.' });
    } catch (err) {
        res.status(400).json({ success: false, message: 'Invalid project ID.' });
    }
});


// ==========================================
// 7. SERVER START
// ==========================================
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});