const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const path = require("path");
const fs = require("fs");
const multer = require("multer");
const nodemailer = require("nodemailer");
const webpush = require("web-push");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { Op } = require("sequelize");
require("dotenv").config();

// --- DB INITIALIZATION ---
const { sequelize, connectDB } = require("./db");
const { DataTypes } = require("sequelize");

// --- MODELS ---
const User = sequelize.define("User", {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING, allowNull: false },
  Department: { type: DataTypes.STRING, allowNull: false },
  year: { type: DataTypes.STRING, allowNull: false, comment: "Year of Admission" },
  graduationYear: { type: DataTypes.STRING, allowNull: true },
  Phone: { type: DataTypes.STRING, allowNull: false },
  Address: { type: DataTypes.TEXT, allowNull: false },
  district: { type: DataTypes.STRING, allowNull: false },
  state: { type: DataTypes.STRING, allowNull: true },
  email: { type: DataTypes.STRING, allowNull: false, unique: true, validate: { isEmail: true } },
  roll: { type: DataTypes.STRING, allowNull: true, unique: true },
  password: { type: DataTypes.STRING, allowNull: false },
  profilePhoto: { type: DataTypes.STRING, allowNull: true },
  lastLogin: { type: DataTypes.DATE, allowNull: true },
  lastLogout: { type: DataTypes.DATE, allowNull: true },
}, { tableName: "users", timestamps: true });

const Otp = sequelize.define("Otp", {
  email: { type: DataTypes.STRING, allowNull: false, primaryKey: true },
  otp: { type: DataTypes.STRING, allowNull: false },
  expiresAt: { type: DataTypes.DATE, allowNull: false }
}, { tableName: "otps", timestamps: true });

const Event = sequelize.define("Event", {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  title: { type: DataTypes.STRING, allowNull: false },
  date: { type: DataTypes.STRING, allowNull: false },
  type: { type: DataTypes.STRING, defaultValue: "General" },
  description: { type: DataTypes.TEXT, allowNull: true },
  location: { type: DataTypes.STRING, allowNull: true },
  targetDepartment: { type: DataTypes.STRING, allowNull: true, defaultValue: "All" },
  targetState: { type: DataTypes.STRING, allowNull: true, defaultValue: "All" },
  targetDistrict: { type: DataTypes.STRING, allowNull: true, defaultValue: "All" },
  allowAttendance: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true }
}, { timestamps: true });

const EventAttendee = sequelize.define("EventAttendee", {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  eventId: { type: DataTypes.INTEGER, allowNull: false },
  userEmail: { type: DataTypes.STRING, allowNull: false },
  userName: { type: DataTypes.STRING, allowNull: false },
  userDepartment: { type: DataTypes.STRING, allowNull: true },
  status: { type: DataTypes.STRING, defaultValue: "Attending" }
}, { tableName: "event_attendees", timestamps: true });

const News = sequelize.define("News", {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  title: { type: DataTypes.STRING, allowNull: false },
  content: { type: DataTypes.TEXT, allowNull: false },
  category: { type: DataTypes.STRING, defaultValue: "General" },
  targetDepartment: { type: DataTypes.STRING, allowNull: true, defaultValue: "All" },
  targetState: { type: DataTypes.STRING, allowNull: true, defaultValue: "All" },
  targetDistrict: { type: DataTypes.STRING, allowNull: true, defaultValue: "All" },
  date: { type: DataTypes.STRING, allowNull: true },
  toDate: { type: DataTypes.STRING, allowNull: true }
}, { timestamps: true });

const Job = sequelize.define("Job", {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  title: { type: DataTypes.STRING, allowNull: false },
  company: { type: DataTypes.STRING, allowNull: false },
  description: { type: DataTypes.TEXT, allowNull: false },
  skills: { type: DataTypes.TEXT, allowNull: true },
  experienceLevel: { type: DataTypes.STRING, defaultValue: "Entry Level" },
  location: { type: DataTypes.STRING, allowNull: false },
  applyLink: { type: DataTypes.TEXT, allowNull: true },
  contactEmail: { type: DataTypes.STRING, allowNull: true },
  deadline: { type: DataTypes.DATEONLY, allowNull: true },
  jobType: { type: DataTypes.STRING, defaultValue: "Full-time" },
  postedBy: { type: DataTypes.STRING, allowNull: false },
  status: { type: DataTypes.ENUM("Pending", "Approved", "Rejected"), defaultValue: "Pending" },
  adminRemarks: { type: DataTypes.TEXT, allowNull: true },
}, { timestamps: true });

const Chapter = sequelize.define("Chapter", {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING, allowNull: false },
  image: { type: DataTypes.STRING, allowNull: true },
  description: { type: DataTypes.TEXT, allowNull: true },
  members: { type: DataTypes.INTEGER, defaultValue: 0 }
}, { tableName: "chapters", timestamps: true });

const Member = sequelize.define("Member", {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING, allowNull: false },
  position: { type: DataTypes.STRING, allowNull: false },
  image: { type: DataTypes.STRING, allowNull: true },
}, { tableName: "members", timestamps: true });

const BatchMessage = sequelize.define("BatchMessage", {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  department: { type: DataTypes.STRING, allowNull: false },
  year: { type: DataTypes.STRING, allowNull: false, comment: "Year of Admission" },
  senderName: { type: DataTypes.STRING, allowNull: false },
  senderEmail: { type: DataTypes.STRING, allowNull: false },
  content: { type: DataTypes.TEXT, allowNull: false },
  date: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  profilePhoto: { type: DataTypes.STRING, allowNull: true }
}, { tableName: "batch_messages", timestamps: true });

const BatchReport = sequelize.define("BatchReport", {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  reporterId: { type: DataTypes.INTEGER, allowNull: false },
  reportedId: { type: DataTypes.INTEGER, allowNull: false },
  department: { type: DataTypes.STRING, allowNull: false },
  year: { type: DataTypes.STRING, allowNull: false },
  reason: { type: DataTypes.STRING, allowNull: false },
  status: { type: DataTypes.ENUM('Pending', 'Resolved', 'Dismissed'), defaultValue: 'Pending' }
}, { tableName: "batch_reports", timestamps: true });

const BlockedBatchUser = sequelize.define("BlockedBatchUser", {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  userId: { type: DataTypes.INTEGER, allowNull: false, unique: true },
  department: { type: DataTypes.STRING, allowNull: false },
  year: { type: DataTypes.STRING, allowNull: false },
  blockedBy: { type: DataTypes.STRING, allowNull: false },
  reason: { type: DataTypes.STRING, allowNull: true }
}, { tableName: "blocked_batch_users", timestamps: true });

const LockedBatch = sequelize.define("LockedBatch", {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  department: { type: DataTypes.STRING, allowNull: false },
  year: { type: DataTypes.STRING, allowNull: false },
  lockedBy: { type: DataTypes.STRING, defaultValue: "Admin" },
  isLocked: { type: DataTypes.BOOLEAN, defaultValue: true },
  adminNote: { type: DataTypes.TEXT, allowNull: true }
}, { tableName: "locked_batches", timestamps: true, indexes: [{ unique: true, fields: ['department', 'year'] }] });

const Gallery = sequelize.define("Gallery", {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  filename: { type: DataTypes.STRING, allowNull: false },
  path: { type: DataTypes.STRING, allowNull: false },
  title: { type: DataTypes.STRING, defaultValue: "Untitled" },
  location: { type: DataTypes.STRING, defaultValue: "Campus" },
  uploadDate: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
});

const File = sequelize.define("File", {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  filename: { type: DataTypes.STRING, allowNull: false },
  originalName: { type: DataTypes.STRING, allowNull: false },
  mimeType: { type: DataTypes.STRING, allowNull: false },
  size: { type: DataTypes.INTEGER, allowNull: false },
  path: { type: DataTypes.STRING, allowNull: false },
  category: { type: DataTypes.STRING, allowNull: false, defaultValue: "General" },
  chapterCity: { type: DataTypes.STRING, allowNull: true },
}, { tableName: "files", timestamps: true });

const Message = sequelize.define("Message", {
  sender: { type: DataTypes.STRING, allowNull: false, defaultValue: "Admin" },
  recipientEmail: { type: DataTypes.STRING, allowNull: false },
  content: { type: DataTypes.TEXT, allowNull: false },
  subject: { type: DataTypes.STRING, allowNull: true },
  date: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  targetState: { type: DataTypes.STRING, allowNull: true, defaultValue: "All" },
  targetDistrict: { type: DataTypes.STRING, allowNull: true, defaultValue: "All" },
  documentPath: { type: DataTypes.STRING, allowNull: true },
  originalFileName: { type: DataTypes.STRING, allowNull: true },
  mimeType: { type: DataTypes.STRING, allowNull: true },
});

const Subscription = sequelize.define("Subscription", {
  endpoint: { type: DataTypes.TEXT, allowNull: false, unique: true },
  expirationTime: { type: DataTypes.DATE, allowNull: true },
  keys: { type: DataTypes.JSON, allowNull: false },
  userEmail: { type: DataTypes.STRING, allowNull: true }
});

const SiteContent = sequelize.define("SiteContent", {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  aboutText: { type: DataTypes.TEXT, allowNull: true },
  aboutImage: { type: DataTypes.STRING, allowNull: true },
  videoUrl: { type: DataTypes.STRING, allowNull: true },
  videoFile: { type: DataTypes.STRING, allowNull: true },
  directorName: { type: DataTypes.STRING, allowNull: true, defaultValue: "Rev. Dr. A. Antonysamy, SJ" },
  directorTitle: { type: DataTypes.STRING, allowNull: true, defaultValue: "Director, AACAA" },
  videoType: { type: DataTypes.ENUM("link", "file"), defaultValue: "link" },
}, { tableName: "site_contents", timestamps: true });

const app = express();

// --- MIDDLEWARE ---
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

const clientUrl = process.env.CLIENT_URL || 'http://localhost:3000';
app.use(cors({
  origin: process.env.NODE_ENV === 'production' ? true : [clientUrl, 'http://localhost:3000', 'http://localhost:3008'],
  credentials: true
}));

app.use(morgan("dev"));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Ensure upload directory exists
const uploadDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Storage Engine
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => cb(null, Date.now() + "-" + Math.round(Math.random() * 1e9) + "-" + file.originalname),
});
const upload = multer({ storage });


// --- UTILS ---
// Email Service
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
  connectionTimeout: 10000, greetingTimeout: 10000,
});
const sendEmail = async (to, subject, text, html) => {
  const mailOptions = { from: process.env.EMAIL_USER, to, subject, text, html };
  try {
    await transporter.sendMail(mailOptions);
    console.log('Email sent to ' + to);
    return true;
  } catch (error) {
    console.error('Error sending email:', error);
    return false;
  }
};

// Push Service
const getPremiumEmailTemplate = (title, bodyText, ctaLink) => {
  const ctaButton = ctaLink ? `
    <div style="text-align: center; margin-top: 35px;">
      <a href="${ctaLink}" style="display: inline-block; padding: 14px 32px; background: linear-gradient(135deg, #4f46e5, #3b82f6); color: #ffffff; text-decoration: none; border-radius: 50px; font-weight: 800; text-transform: uppercase; letter-spacing: 1.5px; font-size: 13px; box-shadow: 0 4px 15px rgba(79, 70, 229, 0.4);">Access Dashboard</a>
    </div>
  ` : '';

  return `
    <div style="font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #f8fafc; padding: 40px 20px;">
      <div style="background-color: #ffffff; border-radius: 24px; overflow: hidden; box-shadow: 0 20px 40px -15px rgba(0, 0, 0, 0.05); border: 1px solid #f1f5f9;">
        
        <!-- Header -->
        <div style="background: linear-gradient(135deg, #020617, #0f172a); padding: 35px 30px; text-align: center;">
          <h1 style="color: #ffffff; margin: 0; font-size: 26px; font-weight: 900; letter-spacing: -0.5px;">Arul Anandar College</h1>
          <div style="height: 3px; width: 40px; background-color: #4f46e5; margin: 15px auto; border-radius: 10px;"></div>
          <p style="color: #94a3b8; margin: 0; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 3px;">Alumni Association</p>
        </div>

        <!-- Content -->
        <div style="padding: 45px 40px;">
          <h2 style="color: #0f172a; margin: 0 0 25px 0; font-size: 20px; font-weight: 800;">${title}</h2>
          
          <div style="color: #475569; font-size: 16px; line-height: 1.7; font-weight: 500; white-space: pre-wrap;">${bodyText}</div>

          ${ctaButton}
        </div>

        <!-- Footer -->
        <div style="background-color: #f8fafc; padding: 30px; text-align: center; border-top: 1px solid #f1f5f9;">
          <p style="color: #64748b; margin: 0; font-size: 12px; font-weight: 600;">This is an automated priority message from AACAA.</p>
          <p style="color: #94a3b8; margin: 8px 0 0 0; font-size: 11px;">&copy; ${new Date().getFullYear()} Arul Anandar College Alumni Association.</p>
        </div>

      </div>
    </div>
  `;
};
const vapidSubject = (process.env.CLIENT_URL && process.env.CLIENT_URL.startsWith('https'))
  ? process.env.CLIENT_URL : (process.env.EMAIL_USER ? `mailto:${process.env.EMAIL_USER}` : 'mailto:test@example.com');
if (process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY) {
  webpush.setVapidDetails(vapidSubject, process.env.VAPID_PUBLIC_KEY, process.env.VAPID_PRIVATE_KEY);
}
const sendPushNotification = async (payload, filter = {}) => {
  try {
    const subscriptions = await Subscription.findAll({ where: filter });
    if (payload.url && !payload.url.startsWith('http') && process.env.CLIENT_URL) {
      const baseUrl = process.env.CLIENT_URL.replace(/\/$/, '');
      payload.url = `${baseUrl}/${payload.url.replace(/^\//, '')}`;
    }
    const notifications = subscriptions.map((sub) => {
      return webpush.sendNotification(sub.keys, JSON.stringify(payload))
        .catch(err => {
          if (err.statusCode === 410 || err.statusCode === 404) return sub.destroy();
          console.error('Error sending push:', err);
        });
    });
    await Promise.all(notifications);
  } catch (error) { console.error("Error in sendPushNotification:", error); }
};

// --- ROUTERS ---
const authRouter = express.Router();
const eventRouter = express.Router();
const newsRouter = express.Router();
const jobRouter = express.Router();
const batchRouter = express.Router();
const msgRouter = express.Router();
const fileRouter = express.Router();
const chapterRouter = express.Router();
const memberRouter = express.Router();
const siteRouter = express.Router();

// --- AUTH LOGIC ---
const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();

authRouter.post("/signup", upload.single("profilePhoto"), async (req, res) => {
  try {
    const { name, Department, year, graduationYear, Phone, Address, district, state, email, roll, password, otp } = req.body;
    if (!email || !password || !otp) return res.status(400).json({ message: "Missing fields" });

    const otpRecord = await Otp.findOne({ where: { email, otp } });
    if (!otpRecord || new Date() > otpRecord.expiresAt) return res.status(400).json({ message: "Invalid or expired OTP" });

    if (await User.findOne({ where: { email } })) return res.status(400).json({ message: "Email exists" });

    const hashedPassword = await bcrypt.hash(password, 10);
    const profilePhotoUrl = req.file ? `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}` : null;

    const newUser = await User.create({
      name, Department, year, graduationYear, Phone, Address, district, state, email, roll,
      password: hashedPassword, profilePhoto: profilePhotoUrl
    });
    await otpRecord.destroy();
    res.status(201).json({ message: "User registered", user: newUser });
  } catch (error) { res.status(500).json({ message: error.message }); }
});

authRouter.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ where: { email } });
    if (!user || !(await bcrypt.compare(password, user.password))) return res.status(400).json({ message: "Invalid credentials" });

    user.lastLogin = new Date(); await user.save();
    const token = jwt.sign({ userId: user.id }, "secretkey", { expiresIn: "1h" });
    res.json({ message: "Login successful", token, user: { email: user.email } });
  } catch (error) { res.status(500).json({ message: "Error" }); }
});

authRouter.post("/logout", async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ where: { email } });
    if (user) { user.lastLogout = new Date(); await user.save(); }
    res.json({ message: "Logged out" });
  } catch (error) { res.status(500).json({ message: "Error" }); }
});

authRouter.get("/users", async (req, res) => {
  try { res.json(await User.findAll({ attributes: { exclude: ["password"] } })); }
  catch (error) { res.status(500).json({ message: "Error" }); }
});

authRouter.get("/profile/:email", async (req, res) => {
  try {
    const user = await User.findOne({ where: { email: req.params.email }, attributes: { exclude: ["password"] } });
    user ? res.json(user) : res.status(404).json({ message: "Not found" });
  } catch (error) { res.status(500).json({ message: "Error" }); }
});

authRouter.put("/profile/update", upload.single("profilePhoto"), async (req, res) => {
  try {
    const { email, name, Phone, Address, district, state, Department, year, graduationYear, roll } = req.body;
    const user = await User.findOne({ where: { email } });
    if (!user) return res.status(404).json({ message: "User not found" });

    if (name) user.name = name;
    if (Phone) user.Phone = Phone;
    if (Address) user.Address = Address;
    if (district) user.district = district;
    if (state) user.state = state;
    if (Department) user.Department = Department;
    if (year) user.year = year;
    if (graduationYear) user.graduationYear = graduationYear;
    if (roll) user.roll = roll;
    if (req.file) user.profilePhoto = `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`;

    await user.save();
    res.json({ message: "Updated", user });
  } catch (error) { res.status(500).json({ message: "Error" }); }
});

authRouter.delete("/profile/:email", async (req, res) => {
  try { await User.destroy({ where: { email: req.params.email } }); res.json({ message: "Deleted" }); }
  catch (error) { res.status(500).json({ message: "Error" }); }
});

authRouter.post("/send-otp", async (req, res) => {
  try {
    const { email } = req.body;
    const otp = generateOTP();
    const expiresAt = new Date(Date.now() + 10 * 60000);

    const existing = await Otp.findOne({ where: { email } });
    if (existing) { existing.otp = otp; existing.expiresAt = expiresAt; await existing.save(); }
    else { await Otp.create({ email, otp, expiresAt }); }

    const premiumOtpBody = `<p style="font-size: 16px; margin-bottom: 25px;">Please use the following Secure One-Time Password to complete your verification process. This code will expire in exactly 10 minutes.</p>
    <div style="text-align: center; margin: 30px 0;">
      <span style="background-color: #f1f5f9; border: 1px solid #cbd5e1; padding: 15px 35px; border-radius: 16px; font-size: 32px; font-weight: 900; color: #020617; letter-spacing: 8px;">${otp}</span>
    </div>`;
    await sendEmail(email, "Your Verification OTP", `Your OTP is ${otp}`, getPremiumEmailTemplate("Action Required: Identity Verification", premiumOtpBody, clientUrl));
    res.json({ message: "OTP sent" });
  } catch (error) { res.status(500).json({ message: "Error" }); }
});

authRouter.post("/verify-otp", async (req, res) => {
  try {
    let { email, otp } = req.body;
    otp = otp ? String(otp).trim() : otp;
    const record = await Otp.findOne({ where: { email, otp } });
    if (!record || new Date() > record.expiresAt) return res.status(400).json({ message: "Invalid/Expired OTP" });
    res.json({ message: "Verified" });
  } catch (error) { res.status(500).json({ message: "Error" }); }
});

authRouter.post("/reset-password", async (req, res) => {
  try {
    let { email, otp, newPassword } = req.body;
    otp = otp ? String(otp).trim() : otp;
    const record = await Otp.findOne({ where: { email, otp } });
    if (!record || new Date() > record.expiresAt) return res.status(400).json({ message: "Invalid/Expired OTP" });

    const user = await User.findOne({ where: { email } });
    if (!user) return res.status(404).json({ message: "User not found" });

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();
    await record.destroy();
    res.json({ message: "Password reset" });
  } catch (error) { res.status(500).json({ message: "Error" }); }
});

// --- EVENT LOGIC ---
eventRouter.get("/", async (req, res) => {
  try {
    const { email } = req.query;
    let where = {};
    if (email && email !== "Guest") {
      const user = await User.findOne({ where: { email } });
      if (user) {
        where = {
          targetDepartment: { [Op.or]: ["All", user.Department] },
          targetState: { [Op.or]: ["All", user.state] },
          targetDistrict: { [Op.or]: ["All", user.district] }
        };
      }
    }
    res.json(await Event.findAll({ where, order: [["id", "DESC"]] }));
  }
  catch (error) { res.status(500).json({ message: "Error" }); }
});

eventRouter.post("/", async (req, res) => {
  try {
    const newEvent = await Event.create(req.body);
    // Async Notification
    let userWhere = {};
    if (req.body.targetDepartment && req.body.targetDepartment !== "All") userWhere.Department = req.body.targetDepartment;
    if (req.body.targetState && req.body.targetState !== "All") userWhere.state = req.body.targetState;
    if (req.body.targetDistrict && req.body.targetDistrict !== "All") userWhere.district = req.body.targetDistrict;

    const targets = await User.findAll({ where: userWhere });
    const targetEmails = targets.map(u => u.email).filter(e => e);

    targetEmails.forEach(email => {
      sendEmail(email, `Event Invitation: ${newEvent.title}`, newEvent.description, getPremiumEmailTemplate(`📅 Event: ${newEvent.title}`, newEvent.description, clientUrl + "/activities"));
    });

    if (targetEmails.length > 0) {
      sendPushNotification(
        { title: newEvent.title, body: "New Event", url: "/activities" },
        { userEmail: { [Op.in]: targetEmails } }
      );
    }
    res.status(201).json(newEvent);
  } catch (error) { res.status(500).json({ message: "Error" }); }
});

eventRouter.post("/:id/attend", async (req, res) => {
  try {
    const { userEmail, userName, userDepartment } = req.body;
    const eventId = req.params.id;
    if (await EventAttendee.findOne({ where: { eventId, userEmail } })) return res.status(400).json({ message: "Already joined" });
    res.status(201).json(await EventAttendee.create({ eventId, userEmail, userName, userDepartment }));
  } catch (error) { res.status(500).json({ message: "Error" }); }
});

eventRouter.get("/:id/attendees", async (req, res) => {
  try { res.json(await EventAttendee.findAll({ where: { eventId: req.params.id } })); }
  catch (error) { res.status(500).json({ message: "Error" }); }
});

eventRouter.get("/user/:email/attendance", async (req, res) => {
  try {
    const att = await EventAttendee.findAll({ where: { userEmail: req.params.email }, attributes: ['eventId'] });
    res.json(att.map(a => a.eventId));
  } catch (error) { res.status(500).json({ message: "Error" }); }
});

eventRouter.delete("/:id", async (req, res) => {
  try {
    await EventAttendee.destroy({ where: { eventId: req.params.id } });
    await Event.destroy({ where: { id: req.params.id } });
    res.json({ message: "Deleted" });
  } catch (error) { res.status(500).json({ message: "Error" }); }
});


// --- NEWS LOGIC ---
newsRouter.get("/", async (req, res) => {
  try {
    res.json(await News.findAll({ order: [["createdAt", "DESC"]] }));
  }
  catch (error) { res.status(500).json({ message: "Error" }); }
});

newsRouter.post("/", async (req, res) => {
  try {
    const newNews = await News.create(req.body);

    const targets = await User.findAll({ attributes: ['email'] });
    const targetEmails = targets.map(u => u.email).filter(e => e);

    targetEmails.forEach(email => {
      sendEmail(email, `Alumni News: ${newNews.title}`, newNews.content, getPremiumEmailTemplate(`📰 News: ${newNews.title}`, newNews.content, clientUrl));
    });

    if (targetEmails.length > 0) {
      sendPushNotification(
        { title: newNews.title, body: "New News", url: "/" },
        { userEmail: { [Op.in]: targetEmails } }
      );
    }
    res.status(201).json(newNews);
  } catch (error) {
    console.error("News post error:", error);
    res.status(500).json({ message: error.message || "Error" });
  }
});

newsRouter.put("/:id", async (req, res) => {
  try {
    const news = await News.findByPk(req.params.id);
    if (!news) return res.status(404).json({ message: "Not found" });
    await news.update(req.body);
    User.findAll({ attributes: ['email'] }).then(users => {
      users.forEach(u => sendEmail(u.email, `Updated: ${news.title}`, news.content, getPremiumEmailTemplate(`📰 Update: ${news.title}`, news.content, clientUrl)));
    });
    res.json(news);
  } catch (error) { res.status(500).json({ message: "Error" }); }
});

newsRouter.delete("/:id", async (req, res) => {
  try { await News.destroy({ where: { id: req.params.id } }); res.json({ message: "Deleted" }); }
  catch (error) { res.status(500).json({ message: "Error" }); }
});

// --- JOB LOGIC ---
jobRouter.get("/public", async (req, res) => {
  try { res.json(await Job.findAll({ where: { status: "Approved" }, order: [["createdAt", "DESC"]] })); }
  catch (error) { res.status(500).json({ message: "Error" }); }
});
jobRouter.post("/create", async (req, res) => {
  try { res.status(201).json(await Job.create(req.body)); }
  catch (error) { res.status(500).json({ message: "Error" }); }
});
jobRouter.get("/my-jobs/:email", async (req, res) => {
  try { res.json(await Job.findAll({ where: { postedBy: req.params.email }, order: [["createdAt", "DESC"]] })); }
  catch (error) { res.status(500).json({ message: "Error" }); }
});
jobRouter.get("/admin/all", async (req, res) => {
  try { res.json(await Job.findAll({ order: [["createdAt", "DESC"]] })); }
  catch (error) { res.status(500).json({ message: "Error" }); }
});
jobRouter.put("/admin/status/:id", async (req, res) => {
  try {
    const job = await Job.findByPk(req.params.id);
    if (job) {
      job.status = req.body.status;
      if (req.body.adminRemarks) {
        job.adminRemarks = req.body.adminRemarks;
      }
      await job.save();
      res.json(job);
    }
    else res.status(404).json({ message: "Not found" });
  } catch (error) { res.status(500).json({ message: "Error" }); }
});
jobRouter.delete("/:id", async (req, res) => {
  try { await Job.destroy({ where: { id: req.params.id } }); res.json({ message: "Deleted" }); }
  catch (error) { res.status(500).json({ message: "Error" }); }
});
jobRouter.put("/update/:id", async (req, res) => {
  try { const job = await Job.findByPk(req.params.id); if (job) { await job.update(req.body); res.json({ message: "Updated", job }); } else res.status(404).json({ message: "Not found" }); }
  catch (error) { res.status(500).json({ message: "Error" }); }
});
jobRouter.get("/:id", async (req, res) => {
  try { const job = await Job.findByPk(req.params.id); job ? res.json(job) : res.status(404).json({ message: "Not found" }); }
  catch (error) { res.status(500).json({ message: "Error" }); }
});

// --- BATCH LOGIC ---
const norm = (val) => String(val || "").replace(/\s+/g, " ").trim();
batchRouter.post("/messages", async (req, res) => {
  try {
    const department = norm(req.body.department);
    const year = norm(req.body.year);
    const { senderEmail } = req.body;

    // Check locks
    const batchInfo = await LockedBatch.findOne({ where: { department, year } });
    if (batchInfo && batchInfo.isLocked) return res.status(403).json({ message: "Locked" });

    const user = await User.findOne({ where: { email: senderEmail } });
    if (user && await BlockedBatchUser.findOne({ where: { userId: user.id } })) return res.status(403).json({ message: "Blocked" });

    res.status(201).json(await BatchMessage.create({ ...req.body, department, year }));
  } catch (error) { res.status(500).json({ message: "Error" }); }
});
batchRouter.get("/messages", async (req, res) => {
  try {
    const department = norm(req.query.department);
    const year = norm(req.query.year);
    res.json(await BatchMessage.findAll({ where: { department, year }, order: [['createdAt', 'ASC']] }));
  } catch (error) { res.status(500).json({ message: "Error" }); }
});
batchRouter.get("/members", async (req, res) => {
  try {
    const department = norm(req.query.department);
    const year = norm(req.query.year);
    const members = await User.findAll({ where: { Department: department, year }, attributes: ['id', 'name', 'email', 'profilePhoto', 'roll', 'district'] });

    // Check block status for each member
    const blockedEntries = await BlockedBatchUser.findAll({ where: { userId: members.map(m => m.id) } });
    const blockedIds = new Set(blockedEntries.map(b => b.userId));

    const enriched = members.map(m => ({
      ...m.toJSON(),
      isBlocked: blockedIds.has(m.id)
    }));

    res.json(enriched);
  } catch (error) { res.status(500).json({ message: "Error" }); }
});
// Batch Admin routes
batchRouter.get("/groups", async (req, res) => {
  try {
    const users = await User.findAll({ attributes: ['Department', 'year'] });
    const groups = {};
    users.forEach(u => {
      const dept = norm(u.Department);
      const yr = norm(u.year);
      const key = `${dept}|${yr}`;
      groups[key] = (groups[key] || 0) + 1;
    });

    const locks = await LockedBatch.findAll();
    const lockMap = {};
    locks.forEach(l => lockMap[`${norm(l.department)}|${norm(l.year)}`] = l);

    const result = Object.entries(groups).map(([k, v]) => {
      const [dept, yr] = k.split('|');
      const info = lockMap[k];
      return {
        department: dept,
        year: yr,
        memberCount: v,
        isLocked: info ? info.isLocked : false,
        adminNote: info ? info.adminNote : ""
      };
    });
    res.json(result);
  } catch (error) { res.status(500).json({ message: "Error" }); }
});
batchRouter.post("/lock", async (req, res) => {
  const department = norm(req.body.department);
  const year = norm(req.body.year);
  const [batch, created] = await LockedBatch.findOrCreate({
    where: { department, year },
    defaults: { isLocked: true }
  });
  if (!created) {
    batch.isLocked = true;
    await batch.save();
  }
  res.json({ message: "Locked" });
});

batchRouter.post("/unlock", async (req, res) => {
  const department = norm(req.body.department);
  const year = norm(req.body.year);
  const batch = await LockedBatch.findOne({ where: { department, year } });
  if (batch) {
    batch.isLocked = false;
    await batch.save();
  }
  res.json({ message: "Unlocked" });
});

batchRouter.post("/note", async (req, res) => {
  try {
    const department = norm(req.body.department);
    const year = norm(req.body.year);
    const { note } = req.body;
    const [batch, created] = await LockedBatch.findOrCreate({
      where: { department, year },
      defaults: { isLocked: false, adminNote: note }
    });
    if (!created) {
      batch.adminNote = note;
      await batch.save();
    }
    res.json({ message: "Note Saved" });
  } catch (e) {
    console.error("Error saving note:", e);
    res.status(500).json({ message: "Error saving note", error: e.message });
  }
});

batchRouter.get("/lock-status", async (req, res) => {
  try {
    const department = norm(req.query.department);
    const year = norm(req.query.year);
    const { userId } = req.query;
    const info = await LockedBatch.findOne({ where: { department, year } });
    let isUserBlocked = false;
    if (userId) {
      const blocked = await BlockedBatchUser.findOne({ where: { userId } });
      if (blocked) isUserBlocked = true;
    }
    res.json({
      isLocked: info ? info.isLocked : false,
      adminNote: info ? info.adminNote : "",
      isUserBlocked
    });
  } catch (e) { res.status(500).json({ message: "Error" }); }
});
batchRouter.post("/report", async (req, res) => {
  try {
    const reporter = await User.findOne({ where: { email: req.body.reporterEmail } });
    if (reporter) await BatchReport.create({ ...req.body, reporterId: reporter.id });
    res.status(201).json({ message: "Reported" });
  } catch (e) { res.status(500).json({ message: "Error" }); }
});
batchRouter.get("/reports", async (req, res) => {
  try {
    const reports = await BatchReport.findAll();
    // Enrich
    const enriched = await Promise.all(reports.map(async r => {
      const reported = await User.findByPk(r.reportedId);
      const reporter = await User.findByPk(r.reporterId);
      return { ...r.toJSON(), reportedName: reported?.name, reporterName: reporter?.name };
    }));
    res.json(enriched);
  } catch (e) { res.status(500).json({ message: "Error" }); }
});
batchRouter.post("/block", async (req, res) => {
  try {
    const { userId, reason } = req.body;
    const department = norm(req.body.department);
    const year = norm(req.body.year);
    if (!userId) return res.status(400).json({ message: "User ID is required" });

    // Check if already blocked to avoid unique constraint validation error
    const existing = await BlockedBatchUser.findOne({ where: { userId } });
    if (existing) {
      return res.status(400).json({ message: "User is already blocked" });
    }

    await BlockedBatchUser.create({
      userId,
      department: department || "N/A",
      year: year || "N/A",
      reason,
      blockedBy: 'Admin'
    });

    await BatchReport.update(
      { status: 'Resolved' },
      { where: { reportedId: userId } }
    );

    res.json({ message: "Blocked" });
  } catch (e) {
    console.error("Block User Error:", e);
    res.status(500).json({ message: e.name === 'SequelizeValidationError' ? "Validation Error: " + e.message : e.message });
  }
});
batchRouter.post("/unblock", async (req, res) => { await BlockedBatchUser.destroy({ where: { userId: req.body.userId } }); res.json({ message: "Unblocked" }); });
batchRouter.get("/blocked", async (req, res) => {
  const blocked = await BlockedBatchUser.findAll();
  const enriched = await Promise.all(blocked.map(async b => { const u = await User.findByPk(b.userId); return { ...b.toJSON(), userName: u?.name }; }));
  res.json(enriched);
});
batchRouter.post("/report/dismiss", async (req, res) => { await BatchReport.update({ status: 'Dismissed' }, { where: { id: req.body.reportId } }); res.json({ message: "Dismissed" }); });


// --- MESSAGE LOGIC ---
msgRouter.post("/", upload.single("attachment"), async (req, res) => {
  try {
    const { recipientEmail, content, sender, subject, state, district } = req.body;
    const msg = await Message.create({
      recipientEmail, content, sender, subject,
      targetState: state || "All",
      targetDistrict: district || "All",
      documentPath: req.file?.path,
      originalFileName: req.file?.originalname,
      mimeType: req.file?.mimetype
    });

    // Notifications
    if (sender === "Admin") {
      let userWhere = {};
      if (recipientEmail !== "All") {
        if (recipientEmail.startsWith("Dept")) {
          userWhere.Department = recipientEmail;
        } else {
          userWhere.email = recipientEmail;
        }
      }
      if (state) userWhere.state = state;
      if (district) userWhere.district = district;

      const targets = await User.findAll({ where: userWhere });
      const targetEmails = targets.map(u => u.email).filter(e => e);

      targetEmails.forEach(email => {
        sendEmail(email, subject || "Message from Admin", content, getPremiumEmailTemplate(subject || "New Directed Broadcast Received", content, clientUrl + "/inbox"));
      });

      if (targetEmails.length > 0) {
        sendPushNotification(
          { title: "New Message", body: content.substring(0, 30), url: "/inbox" },
          { userEmail: { [Op.in]: targetEmails } }
        );
      }
    } else {
      // User to Admin
      sendEmail(process.env.EMAIL_USER, `Inquiry: ${subject}`, content, getPremiumEmailTemplate(`New Member Inquiry: ${subject}`, `Sender: ${sender}\n\n${content}`, ""));
    }
    res.status(201).json({ message: "Sent", data: msg });
  } catch (e) { res.status(500).json({ message: "Error" }); }
});

msgRouter.get("/:email", async (req, res) => {
  try {
    const { email } = req.params;
    const { department, type } = req.query;
    let where = {};
    if (email === "Admin") {
      where = type === 'sent' ? { sender: "Admin" } : { recipientEmail: "Admin" };
    } else {
      if (type === 'sent') where = { sender: email };
      else {
        const user = await User.findOne({ where: { email } });
        const uState = user ? user.state : "---";
        const uDist = user ? user.district : "---";
        const uDept = user ? user.Department : (department || "");

        where = {
          [Op.or]: [
            { recipientEmail: email },
            { recipientEmail: "All" },
            uDept ? { recipientEmail: uDept } : null
          ].filter(Boolean),
          targetState: { [Op.or]: ["All", uState] },
          targetDistrict: { [Op.or]: ["All", uDist] }
        };
      }
    }
    res.json(await Message.findAll({ where, order: [["date", "DESC"]] }));
  } catch (e) { res.status(500).json({ message: "Error" }); }
});
msgRouter.delete("/:id", async (req, res) => { await Message.destroy({ where: { id: req.params.id } }); res.json({ message: "Deleted" }); });
msgRouter.put("/:id", upload.single("attachment"), async (req, res) => {
  try {
    const msg = await Message.findByPk(req.params.id);
    if (msg) {
      const updateData = { content: req.body.content };
      if (req.body.subject) updateData.subject = req.body.subject;

      // Update attachment if new one is uploaded
      if (req.file) {
        // Delete old file if exists
        if (msg.documentPath && fs.existsSync(msg.documentPath)) {
          try { fs.unlinkSync(msg.documentPath); } catch (e) { console.error("Error deleting old file:", e); }
        }
        updateData.documentPath = req.file.path;
        updateData.originalFileName = req.file.originalname;
        updateData.mimeType = req.file.mimetype;
      }

      await msg.update(updateData);

      // Re-trigger notifications if Admin updated it
      if (msg.sender === "Admin") {
        let userWhere = {};
        const { recipientEmail, targetState, targetDistrict } = msg;

        if (recipientEmail !== "All") {
          if (recipientEmail.startsWith("Dept")) {
            userWhere.Department = recipientEmail;
          } else {
            userWhere.email = recipientEmail;
          }
        }
        if (targetState && targetState !== "All") userWhere.state = targetState;
        if (targetDistrict && targetDistrict !== "All") userWhere.district = targetDistrict;

        const targets = await User.findAll({ where: userWhere });
        const targetEmails = targets.map(u => u.email).filter(e => e);

        targetEmails.forEach(email => {
          sendEmail(email, (updateData.subject || msg.subject) + " (Updated)", updateData.content, getPremiumEmailTemplate((updateData.subject || msg.subject) + " (Updated Content)", updateData.content, clientUrl + "/inbox"));
        });

        if (targetEmails.length > 0) {
          sendPushNotification(
            { title: "Message Updated", body: updateData.content.substring(0, 30), url: "/inbox" },
            { userEmail: { [Op.in]: targetEmails } }
          );
        }
      }

      res.json(msg);
    }
    else res.status(404).json({ message: "Not found" });
  } catch (e) {
    console.error("Error updating message:", e);
    res.status(500).json({ message: "Error" });
  }
});

// --- FILE & GALLERY LOGIC ---
fileRouter.post("/upload", upload.single("file"), async (req, res) => {
  try {
    const { filename, originalname, mimetype, size, path: filePath } = req.file;
    const file = await File.create({ filename, originalName: originalname, mimeType: mimetype, size, path: filePath, category: req.body.category || "General", chapterCity: req.body.chapterCity });
    res.json({ message: "Uploaded", file });
  } catch (e) { res.status(500).json({ message: "Error" }); }
});
fileRouter.get("/files", async (req, res) => { res.json(await File.findAll({ order: [['createdAt', 'DESC']] })); });
fileRouter.put("/files/:id", upload.single("file"), async (req, res) => {
  try {
    const file = await File.findByPk(req.params.id);
    if (!file) return res.status(404).json({ message: "File not found" });

    const updateData = {
      category: req.body.category || file.category,
      chapterCity: req.body.chapterCity || file.chapterCity,
      originalName: req.body.originalName || file.originalName
    };

    if (req.file) {
      if (fs.existsSync(file.path)) fs.unlinkSync(file.path);
      updateData.filename = req.file.filename;
      updateData.path = req.file.path;
      updateData.mimeType = req.file.mimetype;
      updateData.size = req.file.size;
    }

    await file.update(updateData);
    res.json({ message: "Updated", file });
  } catch (e) {
    console.error("Error updating file:", e);
    res.status(500).json({ message: "Error" });
  }
});
fileRouter.delete("/files/:id", async (req, res) => {
  const file = await File.findByPk(req.params.id);
  if (file) { if (fs.existsSync(file.path)) fs.unlinkSync(file.path); await file.destroy(); }
  res.json({ message: "Deleted" });
});
// Gallery
fileRouter.post("/upload-gallery", upload.single("file"), async (req, res) => {
  try {
    const img = await Gallery.create({ filename: req.file.filename, path: req.file.path, title: req.body.title, location: req.body.location });
    res.json({ message: "Uploaded", image: img });
  } catch (e) { res.status(500).json({ message: "Error" }); }
});
fileRouter.get("/images", async (req, res) => { res.json(await Gallery.findAll({ order: [['createdAt', 'ASC']] })); });
fileRouter.put("/images/:id", upload.single("file"), async (req, res) => {
  try {
    const img = await Gallery.findByPk(req.params.id);
    if (!img) return res.status(404).json({ message: "Image not found" });

    const updateData = {
      title: req.body.title || img.title,
      location: req.body.location || img.location
    };

    if (req.file) {
      if (fs.existsSync(img.path)) fs.unlinkSync(img.path);
      updateData.filename = req.file.filename;
      updateData.path = req.file.path;
    }

    await img.update(updateData);
    res.json({ message: "Updated", image: img });
  } catch (e) {
    console.error("Error updating image:", e);
    res.status(500).json({ message: "Error" });
  }
});
fileRouter.get("/image/:filename", (req, res) => {
  res.sendFile(path.join(__dirname, "uploads", req.params.filename));
});
fileRouter.delete("/images/:id", async (req, res) => {
  const img = await Gallery.findByPk(req.params.id);
  if (img) { if (fs.existsSync(img.path)) fs.unlinkSync(img.path); await img.destroy(); }
  res.json({ message: "Deleted" });
});

// --- OTHERS LOGIC ---
// Chapters
chapterRouter.get("/", async (req, res) => res.json(await Chapter.findAll()));
chapterRouter.post("/", upload.single("image"), async (req, res) => {
  try { res.status(201).json(await Chapter.create({ ...req.body, image: req.file ? "uploads/" + req.file.filename : null })); }
  catch (e) { res.status(500).json({ message: "Error" }); }
});
chapterRouter.delete("/:id", async (req, res) => { await Chapter.destroy({ where: { id: req.params.id } }); res.json({ message: "Deleted" }); });

// Members
memberRouter.get("/", async (req, res) => res.json(await Member.findAll()));
memberRouter.post("/", upload.single("image"), async (req, res) => {
  try { res.status(201).json(await Member.create({ ...req.body, image: req.file ? "uploads/" + req.file.filename : null })); }
  catch (e) { res.status(500).json({ message: "Error" }); }
});
memberRouter.delete("/:id", async (req, res) => { await Member.destroy({ where: { id: req.params.id } }); res.json({ message: "Deleted" }); });

// Site Content
siteRouter.get("/", async (req, res) => {
  let c = await SiteContent.findOne();
  if (!c) c = await SiteContent.create({ aboutText: "Default About" });
  res.json(c);
});
siteRouter.put("/", async (req, res) => {
  let c = await SiteContent.findOne();
  c ? await c.update(req.body) : await SiteContent.create(req.body);
  res.json(c);
});

// --- MOUNT ---
app.use("/api/auth", authRouter);
app.use("/api/events", eventRouter);
app.use("/api/news", newsRouter);
app.use("/api/jobs", jobRouter);
app.use("/api/batch", batchRouter);
app.use("/api/messages", msgRouter);
app.use("/api", fileRouter); // Files often mounted at root api for some reason in old code
app.use("/api/chapters", chapterRouter);
app.use("/api/members", memberRouter); // Renamed from plain router
app.use("/api/site-content", siteRouter);

// Push Subscribe Route
app.post("/api/push/subscribe", async (req, res) => {
  try {
    const { subscription, userEmail } = req.body;
    if (!subscription || !subscription.endpoint) return res.status(400).json({ error: 'Invalid subscription' });
    const [sub, created] = await Subscription.findOrCreate({
      where: { endpoint: subscription.endpoint },
      defaults: { keys: subscription, userEmail: userEmail || null }
    });
    if (!created && userEmail) { sub.userEmail = userEmail; sub.keys = subscription; await sub.save(); }
    res.status(201).json({ message: 'Subscribed' });
  } catch (error) { res.status(500).json({ error: 'Error' }); }
});

// Notifications Route
app.get("/api/notifications/:email", async (req, res) => {
  try {
    const { email } = req.params;
    const user = await User.findOne({ where: { email } });
    const department = user ? user.Department : "";
    const messageQuery = { [Op.or]: [{ recipientEmail: email }, { recipientEmail: "All" }] };
    if (department) messageQuery[Op.or].push({ recipientEmail: department });

    const messages = await Message.findAll({ where: messageQuery, order: [['createdAt', 'DESC']], limit: 5 });
    const news = await News.findAll({ order: [['createdAt', 'DESC']], limit: 5 });
    const events = await Event.findAll({ order: [['createdAt', 'DESC']], limit: 5 });
    const jobs = await Job.findAll({ where: { status: "Approved" }, order: [['createdAt', 'DESC']], limit: 5 });

    let notifs = [];
    messages.forEach(m => notifs.push({ id: `msg-${m.id}`, type: 'Message', text: `New Message: ${m.content.substring(0, 50)}`, time: new Date(m.createdAt).toLocaleString(), date: m.createdAt, link: 'inbox' }));
    news.forEach(n => notifs.push({ id: `news-${n.id}`, type: 'News', text: `News: ${n.title}`, time: new Date(n.createdAt).toLocaleString(), date: n.createdAt, link: 'overview' }));
    events.forEach(e => notifs.push({ id: `event-${e.id}`, type: 'Event', text: `Event: ${e.title}`, time: new Date(e.createdAt).toLocaleString(), date: e.createdAt, link: 'overview' }));
    jobs.forEach(j => notifs.push({ id: `job-${j.id}`, type: 'Job', text: `Job: ${j.title}`, time: new Date(j.createdAt).toLocaleString(), date: j.createdAt, link: 'jobs' }));

    notifs.sort((a, b) => new Date(b.date) - new Date(a.date));
    res.json(notifs.slice(0, 10));
  } catch (error) { res.status(500).json({ message: "Error" }); }
});


app.get("/", (req, res) => res.json({ message: "Welcome to API", status: "Success" }));

// --- STARTUP LOGIC ---


async function seedGallery() {
  try {
    const initialImages = [
      { filename: "al1.jpeg", title: "Alumni Meet 2023", location: "Main Campus" },
      { filename: "al2.jpeg", title: "Cultural Event", location: "Auditorium" },
      { filename: "al3.jpeg", title: "Silver Jubilee", location: "College Ground" },
      { filename: "al4.jpeg", title: "Alumni Workshop", location: "Computer Lab" },
      { filename: "al5.jpeg", title: "Annual Gathering", location: "Conference Hall" },
      { filename: "a10.jpeg", title: "Group Photo", location: "College Entrance" },
      { filename: "a15.jpeg", title: "Memorable Moments", location: "OAT" },
      { filename: "a18.jpeg", title: "Interactive Session", location: "Seminar Hall" },
      { filename: "a20.jpeg", title: "Graduation Day", location: "Auditorium" },
      { filename: "m27.jpg", title: "Board Meeting", location: "Admin Block" },
    ];

    for (const img of initialImages) {
      const exists = await Gallery.findOne({ where: { filename: img.filename } });
      if (!exists) {
        // Check if file physically exists in uploads to avoid broken links
        if (fs.existsSync(path.join(__dirname, "uploads", img.filename))) {
          await Gallery.create({
            filename: img.filename,
            path: path.join("uploads", img.filename), // Relative path for serving
            title: img.title,
            location: img.location
          });
          console.log(`+ Seeded ${img.filename}`);
        }
      }
    }
  } catch (err) { console.error("Seeding warning:", err.message); }
}

// Start Server
(async () => {
  await connectDB(); // Ensure DB exists and Connect (from db.js)

  // Re-initialize Sequelize connection if needed, but current instance might retry. 
  // Ideally, Sequelize instance is created AFTER DB exists, but top-level await isn't standard in all node versions.
  // However, since we defined 'sequelize' globally, we proceed.

  sequelize.sync({ alter: true })
    .then(async () => {
      console.log("✅ Database synced");
      await seedGallery();
      const PORT = process.env.PORT || 5000;
      app.listen(PORT, () => {
        console.log(`🚀 Server running in ${process.env.NODE_ENV || 'development'} mode`);
        console.log(`📡 URL: ${process.env.NODE_ENV === 'production' ? 'Hosted Environment' : 'http://localhost:' + PORT}`);
        console.log(`🔗 Allowed Client: ${clientUrl}`);
      });
    })
    .catch((err) => console.error("❌ Database sync error:", err));
})();
