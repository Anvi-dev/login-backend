const express = require("express");
const cors = require("cors");
const admin = require("firebase-admin");
require("dotenv").config();

const app = express();
app.use(cors()); // allows requests from your GitHub Pages frontend
app.use(express.json()); // parses incoming JSON request bodies

// Initialize Firebase Admin using the service account key
// On Render, we'll store this as an environment variable (not a file in the repo)
const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

const db = admin.firestore();

// Health check route (just to confirm server is running)
app.get("/", (req, res) => {
  res.send("Backend is running!");
});

// Main route - receives login form data and stores it in Firestore
app.post("/submit-login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required." });
    }

    await db.collection("logins").add({
      email: email,
      password: password, // plain text - only for test/trial purposes
      timestamp: new Date().toISOString(),
    });

    res.status(200).json({ message: "Data submitted successfully!" });
  } catch (error) {
    console.error("Error saving data:", error);
    res.status(500).json({ error: "Internal server error." });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});