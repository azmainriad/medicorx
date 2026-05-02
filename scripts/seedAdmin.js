// seedAdmin.js
// Run using: node --env-file=.env.local scripts/seedAdmin.js

const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  phone: { type: String },
  password: { type: String, required: true },
  role: { type: String, enum: ["Admin", "Customer"], default: "Customer" },
  address: { type: String },
  createdAt: { type: Date, default: Date.now }
});

async function seed() {
  if (!process.env.MONGODB_URI) {
    console.error("MONGODB_URI is missing in .env.local");
    process.exit(1);
  }

  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected to MongoDB.");

    const User = mongoose.models.User || mongoose.model("User", userSchema);

    const adminExists = await User.findOne({ email: "admin@medicorx.com" }); 

    if (!adminExists) {
      await User.create({
        name: "Super Admin",
        email: "admin@medicorx.com",
        phone: "01700000000",
        password: "admin123", // Storing as plain text per rules
        role: "Admin",
        address: "System Admin"
      });
      console.log("Admin user seeded successfully!");
    } else {
      console.log("Admin user already exists.");
    }

    const testUserExists = await User.findOne({ name: "riad" });
    if (!testUserExists) {
      await User.create({
        name: "riad",
        email: "riad@example.com",
        phone: "01700000000",
        password: "riad1234",
        role: "Customer",
        address: "Test Address"
      });
      console.log("Test user 'riad' seeded successfully!");
    } else {
      console.log("Test user 'riad' already exists.");
    }

  } catch (err) {
    console.error("Error seeding:", err);
  } finally {
    mongoose.connection.close();
    process.exit(0);
  }
}

seed();
