/**
 * Idempotent database seed.
 * Run with: npm run seed   (uses node --env-file=.env.local)
 *
 * Creates: demo admin user (from ADMIN_* env), Settings singleton,
 * 5 published demo courses with placeholder curriculum, 1 pinned announcement.
 * Existing documents are never overwritten.
 */

import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const { MONGODB_URI, ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME } = process.env;

if (!MONGODB_URI) {
  console.error("MONGODB_URI is not set. Aborting.");
  process.exit(1);
}

if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
  console.error("ADMIN_EMAIL / ADMIN_PASSWORD are not set. Aborting.");
  process.exit(1);
}

await mongoose.connect(MONGODB_URI, { dbName: "YogSphere" });

const db = mongoose.connection;
const oid = () => new mongoose.Types.ObjectId();
const now = new Date();

// ── Demo Admin User ─────────────────────────────────────────────
const users = db.collection("users");

const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 10);
const adminEmail = ADMIN_EMAIL.toLowerCase();

const adminRes = await users.updateOne(
  { email: adminEmail },
  {
    $set: {
      role: "admin",
    },
    $setOnInsert: {
      name: ADMIN_NAME || "YogSphere Admin",
      email: adminEmail,
      passwordHash,
      provider: "credentials",

      // Admin verifies on first login.
      emailVerified: false,

      createdAt: now,
      updatedAt: now,
    },
  },
  { upsert: true },
);

console.log(
  adminRes.upsertedCount
    ? `✔ Demo admin user created: ${adminEmail}`
    : `• Demo admin user already exists: ${adminEmail} (role ensured)`,
);

// ── Settings Singleton ─────────────────────────────────────────
const settings = db.collection("settings");

const settingsRes = await settings.updateOne(
  {},
  {
    $setOnInsert: {
      schoolName: "Demo Learning School",
      supportEmail: "demo@example.com",
      supportPhone: "+91 99999 77777",

      whatsappCommunityUrl: "",
      instagramUrl: "",
      facebookUrl: "",
      youtubeUrl: "",

      certificateSignatoryName: "Demo Instructor",
      certificateSignatoryTitle: "Founder & Senior Instructor",

      createdAt: now,
      updatedAt: now,
    },
  },
  { upsert: true },
);

console.log(
  settingsRes.upsertedCount
    ? "✔ Demo settings created"
    : "• Demo settings already exist",
);

// ── Courses ─────────────────────────────────────────────────────
const makeModules = (defs) =>
  defs.map(([title, lessons], mi) => ({
    _id: oid(),
    title,
    order: mi,

    lessons: lessons.map((lt, li) => ({
      _id: oid(),
      title: lt,
      order: li,
      durationSec: 0,
      isFreePreview: mi === 0 && li === 0,
    })),
  }));

const courseDefs = [
  {
    slug: "100-hour-yttc",

    title: "100-Hour Yoga Teacher Training",

    subtitle: "Your foundation in classical Hatha Yoga",

    category: "yttc",

    level: "100-Hr",

    durationLabel: "4 Weeks · Recorded",

    priceUSD: 299,

    thumbnail: "navy",

    order: 0,

    instructor: {
      name: "Demo Instructor",
      title: "Senior Instructor",
    },

    features: [
      "Yoga Alliance recognized foundation course",
      "Asana, pranayama & meditation basics",
      "Lifetime access to recordings",
      "Certificate on completion",
    ],

    description:
      "Begin your teaching journey with a strong foundation in classical Hatha Yoga — asana alignment, pranayama, meditation and teaching methodology, taught by experienced instructors.",

    modules: makeModules([
      [
        "Foundations of Yoga",
        [
          "Welcome & Course Orientation",
          "History & Philosophy of Yoga",
          "The Eight Limbs of Yoga",
        ],
      ],

      [
        "Asana Practice I",
        ["Standing Postures", "Seated Postures", "Alignment Principles"],
      ],

      [
        "Pranayama & Meditation",
        [
          "Introduction to Breath",
          "Basic Pranayama Techniques",
          "Guided Meditation Practice",
        ],
      ],
    ]),
  },

  {
    slug: "200-hour-yttc",

    title: "200-Hour Yoga Teacher Training",

    subtitle: "The complete Yoga Alliance RYS 200 certification",

    category: "yttc",

    level: "200-Hr",

    durationLabel: "8 Weeks · Recorded",

    priceUSD: 499,

    compareAtPriceUSD: 599,

    thumbnail: "plum",

    order: 1,

    instructor: {
      name: "Demo Instructor",
      title: "Senior Instructor",
    },

    features: [
      "Full Yoga Alliance RYS 200 curriculum",
      "Anatomy, philosophy & teaching methodology",
      "Practice teaching with feedback",
      "Internationally recognized certificate",
    ],

    description:
      "The gold-standard 200-hour certification. Deep asana training, yogic anatomy, philosophy, and the art of sequencing and teaching — everything you need to teach anywhere in the world.",

    modules: makeModules([
      [
        "Orientation & Philosophy",
        [
          "Welcome to Your 200-Hour Journey",
          "Patanjali's Yoga Sutras",
          "The Bhagavad Gita for Teachers",
        ],
      ],

      [
        "Asana Deep Dive",
        [
          "Sun Salutations Decoded",
          "Standing & Balancing Postures",
          "Backbends & Heart Openers",
          "Inversions Foundations",
        ],
      ],

      [
        "Anatomy for Yoga",
        [
          "Skeletal System Essentials",
          "Muscles in Asana",
          "The Spine & Safe Movement",
        ],
      ],

      [
        "Teaching Methodology",
        [
          "Sequencing a Class",
          "Cueing & Voice",
          "Hands-on Adjustments",
          "Your Practice Teaching",
        ],
      ],
    ]),
  },

  {
    slug: "300-hour-yttc",

    title: "300-Hour Advanced Yoga Teacher Training",

    subtitle: "Advanced certification for experienced teachers",

    category: "yttc",

    level: "300-Hr",

    durationLabel: "12 Weeks · Recorded",

    priceUSD: 699,

    thumbnail: "gold",

    order: 2,

    instructor: {
      name: "Advanced Demo Instructor",
      title: "Advanced YTTC Instructor",
    },

    features: [
      "Advanced asana & subtle body practices",
      "Yoga therapy foundations",
      "Advanced sequencing & workshops",
      "RYS 300 — path to RYT 500",
    ],

    description:
      "Take your teaching to mastery. Advanced practices, subtle body work, yoga therapy foundations and the skills to lead workshops and trainings of your own.",

    modules: makeModules([
      [
        "Advanced Practice",
        [
          "Advanced Asana Lab",
          "Kriyas & Cleansing Practices",
          "Bandhas & Mudras",
        ],
      ],

      [
        "Subtle Body & Therapy",
        [
          "Chakras & Energy Anatomy",
          "Yoga Nidra Facilitation",
          "Therapeutic Applications",
        ],
      ],

      [
        "Leadership",
        [
          "Designing Workshops",
          "Building Your Teaching Career",
          "Final Assessment Guidance",
        ],
      ],
    ]),
  },

  {
    slug: "meditation-pranayama",

    title: "Meditation & Pranayama Course",

    subtitle: "Master the breath and the mind",

    category: "meditation",

    level: "All Levels",

    durationLabel: "5 Weeks · Self-paced",

    priceUSD: 149,

    thumbnail: "blue",

    order: 3,

    instructor: {
      name: "Demo Faculty",
      title: "Meditation & Pranayama Lead",
    },

    features: [
      "Classical pranayama techniques",
      "Daily guided meditations",
      "Breath science & practice",
      "Certificate on completion",
    ],

    description:
      "A complete journey through classical pranayama and meditation — from breath awareness to advanced techniques, guided step by step by experienced faculty.",

    modules: makeModules([
      [
        "The Breath",
        ["Why Breath Matters", "Diaphragmatic Breathing", "Nadi Shodhana"],
      ],

      [
        "Deepening Practice",
        [
          "Kapalbhati & Bhastrika",
          "Bhramari & Ujjayi",
          "Building a Daily Practice",
        ],
      ],

      [
        "Meditation",
        [
          "Concentration Techniques",
          "Mantra Meditation",
          "Silent Sitting Practice",
        ],
      ],
    ]),
  },

  {
    slug: "ayurveda-fundamentals",

    title: "Ayurveda Fundamentals",

    subtitle: "Ancient wellness wisdom for modern teachers",

    category: "ayurveda",

    level: "All Levels",

    durationLabel: "6 Weeks · Self-paced",

    priceUSD: 199,

    thumbnail: "terracotta",

    order: 4,

    instructor: {
      name: "Demo Faculty",
      title: "Ayurveda Faculty",
    },

    features: [
      "Doshas, diet & daily routine",
      "Ayurveda for yoga teachers",
      "Seasonal living practices",
      "Certificate on completion",
    ],

    description:
      "Understand your constitution and bring Ayurvedic wisdom into your teaching — doshas, diet, dinacharya and seasonal routines explained simply and practically.",

    modules: makeModules([
      [
        "Foundations",
        ["What is Ayurveda?", "The Five Elements", "Understanding the Doshas"],
      ],

      [
        "Daily Living",
        ["Dinacharya — Daily Routine", "Food as Medicine", "Seasonal Routines"],
      ],

      [
        "Integration",
        [
          "Ayurveda in Yoga Classes",
          "Simple Home Remedies",
          "Building Client Guidance",
        ],
      ],
    ]),
  },
];

// ── Insert Courses ──────────────────────────────────────────────
const courses = db.collection("courses");

for (const def of courseDefs) {
  const totalLessons = def.modules.reduce((n, m) => n + m.lessons.length, 0);

  const res = await courses.updateOne(
    {
      slug: def.slug,
    },
    {
      $setOnInsert: {
        ...def,

        totalLessons,

        totalDurationSec: 0,

        isPublished: true,

        createdAt: now,

        updatedAt: now,
      },
    },
    {
      upsert: true,
    },
  );

  console.log(
    res.upsertedCount
      ? `✔ Demo course created: ${def.slug}`
      : `• Demo course exists: ${def.slug}`,
  );
}

// ── Welcome Announcement ────────────────────────────────────────
const announcements = db.collection("announcements");

const admin = await users.findOne({
  email: adminEmail,
});

const annRes = await announcements.updateOne(
  {
    title: "Welcome to Demo Learning Portal",
  },
  {
    $setOnInsert: {
      title: "Welcome to Demo Learning Portal",

      // Demo welcome message.
      body: "Welcome! Your demo learning portal is live. Browse the courses, start your practice, and explore the platform.",

      audience: "all",

      pinned: true,

      createdBy: admin?._id,

      createdAt: now,

      updatedAt: now,
    },
  },
  {
    upsert: true,
  },
);

console.log(
  annRes.upsertedCount
    ? "✔ Demo welcome announcement created"
    : "• Demo announcement exists",
);

// ── Disconnect ──────────────────────────────────────────────────
await mongoose.disconnect();

console.log("\nDemo seed complete.");

/** 
 * Idempotent database seed.
 * Run with: npm run seed   (uses node --env-file=.env.local)
 *
 * Creates: admin user (from ADMIN_* env), Settings singleton,
 * 5 published courses with placeholder curriculum, 1 pinned announcement.
 * Existing documents are never overwritten.
 */
// import mongoose from "mongoose";
// import bcrypt from "bcryptjs";

// const { MONGODB_URI, ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME } = process.env;

// if (!MONGODB_URI) {
//   console.error("MONGODB_URI is not set. Aborting.");
//   process.exit(1);
// }
// if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
//   console.error("ADMIN_EMAIL / ADMIN_PASSWORD are not set. Aborting.");
//   process.exit(1);
// }

// await mongoose.connect(MONGODB_URI, { dbName: "YogSphere" });
// const db = mongoose.connection;
// const oid = () => new mongoose.Types.ObjectId();
// const now = new Date();

// // ── Admin user ────────────────────────────────────────────────
// const users = db.collection("users");
// const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 10);
// const adminEmail = ADMIN_EMAIL.toLowerCase();
// const adminRes = await users.updateOne(
//   { email: adminEmail },
//   {
//     $set: { role: "admin" },
//     $setOnInsert: {
//       name: ADMIN_NAME || "YogSphere Admin",
//       email: adminEmail,
//       passwordHash,
//       provider: "credentials",
//       // Admin verifies on first login (emailed code) or via scripts/verify-user.mjs.
//       emailVerified: false,
//       createdAt: now,
//       updatedAt: now,
//     },
//   },
//   { upsert: true },
// );
// console.log(
//   adminRes.upsertedCount
//     ? `✔ Admin user created: ${adminEmail}`
//     : `• Admin user already exists: ${adminEmail} (role ensured)`,
// );

// // ── Settings singleton ────────────────────────────────────────
// const settings = db.collection("settings");
// const settingsRes = await settings.updateOne(
//   {},
//   {
//     $setOnInsert: {
//       schoolName: "YogSphere - Yoga Vidya School",
//       supportEmail: "info@yogavidyaschool.com",
//       supportPhone: "+91 99999 77777",
//       whatsappCommunityUrl: "",
//       instagramUrl: "",
//       facebookUrl: "",
//       youtubeUrl: "",
//       certificateSignatoryName: "Satya Prakash Singh",
//       certificateSignatoryTitle: "Founder & Senior Instructor",
//       createdAt: now,
//       updatedAt: now,
//     },
//   },
//   { upsert: true },
// );
// console.log(
//   settingsRes.upsertedCount ? "✔ Settings created" : "• Settings already exist",
// );

// // ── Courses ───────────────────────────────────────────────────
// const makeModules = (defs) =>
//   defs.map(([title, lessons], mi) => ({
//     _id: oid(),
//     title,
//     order: mi,
//     lessons: lessons.map((lt, li) => ({
//       _id: oid(),
//       title: lt,
//       order: li,
//       durationSec: 0,
//       isFreePreview: mi === 0 && li === 0,
//     })),
//   }));

// const courseDefs = [
//   {
//     slug: "100-hour-yttc",
//     title: "100-Hour Yoga Teacher Training",
//     subtitle: "Your foundation in classical Hatha Yoga",
//     category: "yttc",
//     level: "100-Hr",
//     durationLabel: "4 Weeks · Recorded",
//     priceUSD: 299,
//     thumbnail: "navy",
//     order: 0,
//     instructor: { name: "Yogi Pramod Sahoo", title: "Senior Instructor" },
//     features: [
//       "Yoga Alliance recognized foundation course",
//       "Asana, pranayama & meditation basics",
//       "Lifetime access to recordings",
//       "Certificate on completion",
//     ],
//     description:
//       "Begin your teaching journey with a strong foundation in classical Hatha Yoga — asana alignment, pranayama, meditation and teaching methodology, taught by senior instructors from Rishikesh.",
//     modules: makeModules([
//       [
//         "Foundations of Yoga",
//         [
//           "Welcome & Course Orientation",
//           "History & Philosophy of Yoga",
//           "The Eight Limbs of Yoga",
//         ],
//       ],
//       [
//         "Asana Practice I",
//         ["Standing Postures", "Seated Postures", "Alignment Principles"],
//       ],
//       [
//         "Pranayama & Meditation",
//         [
//           "Introduction to Breath",
//           "Basic Pranayama Techniques",
//           "Guided Meditation Practice",
//         ],
//       ],
//     ]),
//   },
//   {
//     slug: "200-hour-yttc",
//     title: "200-Hour Yoga Teacher Training",
//     subtitle: "The complete Yoga Alliance RYS 200 certification",
//     category: "yttc",
//     level: "200-Hr",
//     durationLabel: "8 Weeks · Recorded",
//     priceUSD: 499,
//     compareAtPriceUSD: 599,
//     thumbnail: "plum",
//     order: 1,
//     instructor: { name: "Yogi Pramod Sahoo", title: "Senior Instructor" },
//     features: [
//       "Full Yoga Alliance RYS 200 curriculum",
//       "Anatomy, philosophy & teaching methodology",
//       "Practice teaching with feedback",
//       "Internationally recognized certificate",
//     ],
//     description:
//       "The gold-standard 200-hour certification. Deep asana training, yogic anatomy, philosophy, and the art of sequencing and teaching — everything you need to teach anywhere in the world.",
//     modules: makeModules([
//       [
//         "Orientation & Philosophy",
//         [
//           "Welcome to Your 200-Hour Journey",
//           "Patanjali's Yoga Sutras",
//           "The Bhagavad Gita for Teachers",
//         ],
//       ],
//       [
//         "Asana Deep Dive",
//         [
//           "Sun Salutations Decoded",
//           "Standing & Balancing Postures",
//           "Backbends & Heart Openers",
//           "Inversions Foundations",
//         ],
//       ],
//       [
//         "Anatomy for Yoga",
//         [
//           "Skeletal System Essentials",
//           "Muscles in Asana",
//           "The Spine & Safe Movement",
//         ],
//       ],
//       [
//         "Teaching Methodology",
//         [
//           "Sequencing a Class",
//           "Cueing & Voice",
//           "Hands-on Adjustments",
//           "Your Practice Teaching",
//         ],
//       ],
//     ]),
//   },
//   {
//     slug: "300-hour-yttc",
//     title: "300-Hour Advanced Yoga Teacher Training",
//     subtitle: "Advanced certification for experienced teachers",
//     category: "yttc",
//     level: "300-Hr",
//     durationLabel: "12 Weeks · Recorded",
//     priceUSD: 699,
//     thumbnail: "gold",
//     order: 2,
//     instructor: {
//       name: "Yogi Abhishek Negi Ji",
//       title: "Advanced YTTC Instructor",
//     },
//     features: [
//       "Advanced asana & subtle body practices",
//       "Yoga therapy foundations",
//       "Advanced sequencing & workshops",
//       "RYS 300 — path to RYT 500",
//     ],
//     description:
//       "Take your teaching to mastery. Advanced practices, subtle body work, yoga therapy foundations and the skills to lead workshops and trainings of your own.",
//     modules: makeModules([
//       [
//         "Advanced Practice",
//         [
//           "Advanced Asana Lab",
//           "Kriyas & Cleansing Practices",
//           "Bandhas & Mudras",
//         ],
//       ],
//       [
//         "Subtle Body & Therapy",
//         [
//           "Chakras & Energy Anatomy",
//           "Yoga Nidra Facilitation",
//           "Therapeutic Applications",
//         ],
//       ],
//       [
//         "Leadership",
//         [
//           "Designing Workshops",
//           "Building Your Teaching Career",
//           "Final Assessment Guidance",
//         ],
//       ],
//     ]),
//   },
//   {
//     slug: "meditation-pranayama",
//     title: "Meditation & Pranayama Course",
//     subtitle: "Master the breath and the mind",
//     category: "meditation",
//     level: "All Levels",
//     durationLabel: "5 Weeks · Self-paced",
//     priceUSD: 149,
//     thumbnail: "blue",
//     order: 3,
//     instructor: {
//       name: "Yogini Pooja Ji",
//       title: "Meditation & Pranayama Lead",
//     },
//     features: [
//       "Classical pranayama techniques",
//       "Daily guided meditations",
//       "Breath science & practice",
//       "Certificate on completion",
//     ],
//     description:
//       "A complete journey through classical pranayama and meditation — from breath awareness to advanced techniques, guided step by step by Yogini Pooja Ji.",
//     modules: makeModules([
//       [
//         "The Breath",
//         ["Why Breath Matters", "Diaphragmatic Breathing", "Nadi Shodhana"],
//       ],
//       [
//         "Deepening Practice",
//         [
//           "Kapalbhati & Bhastrika",
//           "Bhramari & Ujjayi",
//           "Building a Daily Practice",
//         ],
//       ],
//       [
//         "Meditation",
//         [
//           "Concentration Techniques",
//           "Mantra Meditation",
//           "Silent Sitting Practice",
//         ],
//       ],
//     ]),
//   },
//   {
//     slug: "ayurveda-fundamentals",
//     title: "Ayurveda Fundamentals",
//     subtitle: "Ancient wellness wisdom for modern teachers",
//     category: "ayurveda",
//     level: "All Levels",
//     durationLabel: "6 Weeks · Self-paced",
//     priceUSD: 199,
//     thumbnail: "terracotta",
//     order: 4,
//     instructor: { name: "Yogini Pooja Ji", title: "Ayurveda Faculty" },
//     features: [
//       "Doshas, diet & daily routine",
//       "Ayurveda for yoga teachers",
//       "Seasonal living practices",
//       "Certificate on completion",
//     ],
//     description:
//       "Understand your constitution and bring Ayurvedic wisdom into your teaching — doshas, diet, dinacharya and seasonal routines explained simply and practically.",
//     modules: makeModules([
//       [
//         "Foundations",
//         ["What is Ayurveda?", "The Five Elements", "Understanding the Doshas"],
//       ],
//       [
//         "Daily Living",
//         ["Dinacharya — Daily Routine", "Food as Medicine", "Seasonal Routines"],
//       ],
//       [
//         "Integration",
//         [
//           "Ayurveda in Yoga Classes",
//           "Simple Home Remedies",
//           "Building Client Guidance",
//         ],
//       ],
//     ]),
//   },
// ];

// const courses = db.collection("courses");
// for (const def of courseDefs) {
//   const totalLessons = def.modules.reduce((n, m) => n + m.lessons.length, 0);
//   const res = await courses.updateOne(
//     { slug: def.slug },
//     {
//       $setOnInsert: {
//         ...def,
//         totalLessons,
//         totalDurationSec: 0,
//         isPublished: true,
//         createdAt: now,
//         updatedAt: now,
//       },
//     },
//     { upsert: true },
//   );
//   console.log(
//     res.upsertedCount
//       ? `✔ Course created: ${def.slug}`
//       : `• Course exists: ${def.slug}`,
//   );
// }

// // ── Welcome announcement ──────────────────────────────────────
// const announcements = db.collection("announcements");
// const admin = await users.findOne({ email: adminEmail });
// const annRes = await announcements.updateOne(
//   { title: "Welcome to Hariom Online 🙏" },
//   {
//     $setOnInsert: {
//       title: "Welcome to Hariom Online 🙏",
//       // "Hari Om!" here is the spoken greeting, not the school's name — it stays
//       // two words. The brand is "Hariom" everywhere it appears as a name.
//       body: "Namaste! Your learning portal is live. Browse the courses, start your practice, and reach out to us on WhatsApp any time you need guidance. Hari Om!",
//       audience: "all",
//       pinned: true,
//       createdBy: admin?._id,
//       createdAt: now,
//       updatedAt: now,
//     },
//   },
//   { upsert: true },
// );
// console.log(
//   annRes.upsertedCount
//     ? "✔ Welcome announcement created"
//     : "• Announcement exists",
// );

// await mongoose.disconnect();
// console.log("\nSeed complete.");
