import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { nanoid } from "nanoid";
import { MongoMemoryServer } from "mongodb-memory-server";
import User from "./models/User.js";
import Drug from "./models/Drug.js";
import Transaction from "./models/Transaction.js";
import Alert from "./models/Alert.js";

dotenv.config();

const drugNames = [
  "M01AB",
  "N02BA",
  "N02BE",
  "R03",
  "C09AA",
  "J01CA",
  "A10BA",
  "C10AA",
  "A02BC",
  "N05BA",
  "B01AC",
  "H02AB",
  "R06AE",
  "M01AE",
  "A11CC",
  "D07AC",
  "S01AA",
  "L04AB",
  "N03AX",
  "R05CB"
];

const categories = ["Analgesic", "Antibiotic", "Respiratory", "Cardio", "Endocrine", "Dermatology"];
const suppliers = ["NovaSupply", "MediSource", "HealthBridge", "PharmaPlus", "CureChain"];
const locations = ["Central Warehouse", "North Hub", "East Depot", "South Hub", "West Depot"];

const randomPick = (items) => items[Math.floor(Math.random() * items.length)];

const createUsers = async () => {
  const hashed = await bcrypt.hash("password123", 10);
  const users = [
    { name: "Aisha Rahman", email: "admin@meditrack.com", password: hashed, role: "admin" },
    { name: "Bilal Khan", email: "pharmacist1@meditrack.com", password: hashed, role: "pharmacist" },
    { name: "Hina Ali", email: "pharmacist2@meditrack.com", password: hashed, role: "pharmacist" },
    { name: "Omar Shah", email: "distributor1@meditrack.com", password: hashed, role: "distributor" },
    { name: "Sara Noor", email: "distributor2@meditrack.com", password: hashed, role: "distributor" }
  ];
  await User.insertMany(users);
  return User.find();
};

const createDrugs = async () => {
  const drugs = drugNames.map((name) => ({
    drug_name: name,
    batch_number: `B-${nanoid(6)}`,
    category: randomPick(categories),
    supplier: randomPick(suppliers),
    quantity: Math.floor(Math.random() * 900) + 100,
    threshold: Math.floor(Math.random() * 80) + 20,
    expiry_date: new Date(Date.now() + Math.random() * 200 * 24 * 60 * 60 * 1000),
    location: randomPick(locations),
    price: Number((Math.random() * 50 + 5).toFixed(2))
  }));
  await Drug.insertMany(drugs);
  return Drug.find();
};

const createTransactions = async (drugs, users) => {
  const pharmacistUsers = users.filter((user) => user.role === "pharmacist");
  const transactions = [];
  for (const drug of drugs) {
    for (let day = 0; day < 90; day += 1) {
      const date = new Date();
      date.setDate(date.getDate() - day);
      transactions.push({
        drug_id: drug._id,
        transaction_type: "outbound",
        quantity: Math.floor(Math.random() * 30) + 5,
        supplier: randomPick(suppliers),
        location: randomPick(locations),
        timestamp: date,
        qr_code: `${drug.batch_number}-${nanoid(6)}`,
        performed_by: randomPick(pharmacistUsers)._id
      });
    }
  }
  await Transaction.insertMany(transactions);
};

const createAlerts = async (drugs) => {
  const types = ["LOW_STOCK", "EXPIRY_RISK", "ANOMALY_DETECTED"];
  const severities = ["low", "medium", "high"];
  const alerts = Array.from({ length: 10 }).map(() => ({
    type: randomPick(types),
    drug_id: randomPick(drugs)._id,
    message: "Automated alert seeded for monitoring",
    severity: randomPick(severities),
    is_read: Math.random() > 0.5
  }));
  await Alert.insertMany(alerts);
};

const seed = async () => {
  let mongoServer;
  try {
    try {
      await mongoose.connect(process.env.MONGO_URI);
    } catch (error) {
      if (process.env.NODE_ENV === "production") {
        throw error;
      }
      mongoServer = await MongoMemoryServer.create();
      await mongoose.connect(mongoServer.getUri());
    }
    await Promise.all([
      User.deleteMany(),
      Drug.deleteMany(),
      Transaction.deleteMany(),
      Alert.deleteMany()
    ]);
    const users = await createUsers();
    const drugs = await createDrugs();
    await createTransactions(drugs, users);
    await createAlerts(drugs);
    console.log("Seed completed");
  } catch (error) {
    console.error(error);
  } finally {
    await mongoose.disconnect();
    if (mongoServer) {
      await mongoServer.stop();
    }
  }
};

seed();
