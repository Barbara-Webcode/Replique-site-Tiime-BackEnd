// =====================================================================
// ----------------------------Index.js---------------------------------
// Son rôle : préparer l'application , brancher les routes,
// se connecter à la base de données, démarrer le server
// =====================================================================

// ------------------1. Les imports------------------------
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
// cookie-parser : lit les cookies reçus et les range dans req.cookies
const cookieParser = require("cookie-parser");

// ------------------2. Création de l'application-----------
const app = express();
// Utile pour limiter les tentatives de connexion par visiteur.
app.set("trust proxy", 1);

// ------------------3. Les middlewares---------------------
// origin = l'adresse EXACTE du frontend
// credentials = autorise l'envoi et la réception de cookies
app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
  }),
);
app.use(express.json());
app.use(cookieParser());

// ------------------4. Les routes--------------------------

// Route de test:
app.get("/", (req, res) => {
  try {
    return res.status(200).json("Bienvenue sur la route de test");
  } catch (error) {
    // 500 : "erreur serveur" ,pas de la requete
    return res.status(500).json({ message: error.message });
  }
});

// Route du signup:
app.use("/auth", require("./routes/auth"));

//  Route 404 :
app.all(/.*/, (req, res) => {
  return res.status(404).json("Not Found");
});

// ------------------5. Le démarrage------------------------
const start = async () => {
  try {
    // On se connecte à MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Base de données MongoDB connecté");

    // Puis au serveur
    app.listen(process.env.PORT, () => {
      console.log("Server is started 🧾");
    });
  } catch (error) {
    console.log(error.message);
  }
};
start();
