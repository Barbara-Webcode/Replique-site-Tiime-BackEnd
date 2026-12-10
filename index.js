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

// ------------------2. Création de l'application-----------
const App = express();

// ------------------3. Les middlewares---------------------
app.use(cors());
app.use(express.json());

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
    app.listen(PORT, () => {
      console.log("Server is started 🧾");
    });
  } catch (error) {
    console.log(error.message);
  }
};
start();
