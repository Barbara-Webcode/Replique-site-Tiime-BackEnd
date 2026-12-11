// =====================================================================
// routes/auth.js : toutes les routes liées à l'AUTHENTIFICATION
//   POST /auth/signup  → créer un compte
//   POST /auth/login   → se connecter
//   GET  /auth/me      → retrouver l'utilisateur connecté
//   POST /auth/logout  → se déconnecter
// =====================================================================

// ---------- 1. Les imports ----------
// express : il fournit le router
const express = require("express");

// bcrypt : hache les mots de passe (bcrypt.hash) et les compare (bcrypt.compare)
const bcrypt = require("bcrypt");

// jsonwebtoken : fabrique les tokens (jwt.sign).
const jwt = require("jsonwebtoken");

// validator : une boîte à outils de vérifications (ici, du email)
const validator = require("validator");

// Le modèle User : l'outil pour écrire et lire les utilisateurs en base
const User = require("../models/User");

// Le middleware: il bloque les requêtes sans token valide.
const isAuthenticated = require("../middlewares/isAuthenticated");

const {
  COOKIE_NAME,
  cookieOptions,
  COOKIE_MAX_AGE,
} = require("../config/cookie");

// ---------- 2. Le router ----------

// Mini-serveur qui regroupe des routes.
const router = express.Router();

// ---------- 3. Les Fonctions ----------
// Créer un token pour un utilisateur.
// jwt.sign( le contenu , la clé secrète , les options )
const createToken = (user) => {
  return jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
    expiresIn: "15d",
  });
};

// Fabrique le token et le range dans un cookie httpOnly.
// res.cookie( nom , valeur , réglages ) ajoute à la réponse un en-tête "Set-Cookie" :
const setTokenCookie = (res, user) => {
  res.cookie(COOKIE_NAME, createToken(user), {
    ...cookieOptions,
    maxAge: COOKIE_MAX_AGE,
  });
};

// Ce que l'on renvoie à l'utilisateur:
const publicUser = (user) => {
  return {
    id: user._id,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    createdAt: user.createdAt, //date et heure de création de la fiche
    updatedAt: user.updatedAt, // date et heure de modification de la fiche
  };
};

// =====================================================================
// ========================= INSCRIPTION ===============================
// =====================================================================

// On crée la route
router.post("/signup", async (req, res) => {
  try {
    // On récupère les données envoyées par le formulaire
    const { firstName, lastName, email, password } = req.body;

    // ---------- Les vérifications ----------

    // On vérifie que tout les champs sont présent
    if (
      !firstName?.trim() ||
      !lastName?.trim() ||
      !email?.trim() ||
      !password?.trim()
    ) {
      return res
        .status(400)
        .json({ message: "Tous les champs sont obligatoires" });
    }

    //   On vérifie la conformité de l'email via "validator.isEmail"
    if (!validator.isEmail(email)) {
      return res.status(400).json({ message: "Adresse e-mail invalide" });
    }

    //   On vérifie la composition du mot de passe
    if (password.length < 8) {
      return res.status(400).json({
        message: "Le mot de passe doit contenir au moins 8 caractères",
      });
    }

    //   .test = "contient-il ce motif" dans password? répond par true ou false "
    if (!/[A-Z]/.test(password)) {
      return res.status(400).json({
        message: "Le mot de passe doit contenir au moins 1 majuscule",
      });
    }

    if (!/[a-z]/.test(password)) {
      return res.status(400).json({
        message: "Le mot de passe doit contenir au moins 1 minuscule",
      });
    }

    // /\d/ =digit Contient un chiffre
    if (!/\d/.test(password)) {
      return res
        .status(400)
        .json({ message: "Le mot de passe doit contenir au moins 1 chiffre" });
    }

    // On vérifie que l'email n'existe pas déja en BDD, on compare ce qui est comparable (trim et lowercase comme dans le model)
    const existingUserMail = await User.findOne({
      email: email.trim().toLowerCase(),
    });
    if (existingUserMail) {
      return res
        .status(409)
        .json({ message: "Un compte existe déjà avec cette adresse email" });
    }

    // On hache le mot de passe via bcrypt.hash
    const passwordHash = await bcrypt.hash(password, 10);

    //   On enregistre l'utilisateur en BDD:
    const newUser = await User.create({
      firstName,
      lastName,
      email,
      passwordHash,
    });

    //  On pose le cookie contenant le token.
    // le navigateur le garde dans le cookie, et le JavaScript de la page ne le voit jamais.
    setTokenCookie(res, newUser);
    // On répond avec le token et les infos publiques
    return res.status(201).json({ user: publicUser(newUser) });
  } catch (error) {
    console.log("erreur:", error);
    return res.status(500).json({ message: "Erreur serveur" });
  }
});

// =====================================================================
// ========================= CONNEXION =================================
// =====================================================================

router.post("/login", async (req, res) => {
  try {
    // On récupère les données envoyées par le formulaire
    const { email, password } = req.body;

    // On vérifie que tout les champs sont présents

    if (!email?.trim() || !password) {
      return res
        .status(400)
        .json({ message: "L'email et le mot de passe sont obligatoires" });
    }

    //   On cherche l'utilisateur en BDD (on retire l'espace et on met en minuscules, comme à l'inscription).
    const user = await User.findOne({ email: email.trim().toLowerCase() });

    //  Si l'e-mail n'existe pas en BDD
    if (!user) {
      return res
        .status(401)
        .json({ message: "E-mail ou mot de passe incorrect" });
    }

    //  si l'utilisateur existe, alors compare le mot de passe avec bcrypt.compare
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

    //  Si le mot de passe est faux
    if (!isPasswordValid) {
      return res
        .status(401)
        .json({ message: "E-mail ou mot de passe incorrect" });
    }
    setTokenCookie(res, user);
    // Tout est bon : on renvoie avec les infos publiques
    return res.json({ user: publicUser(user) });
  } catch (error) {
    console.log("erreur:", error);
    return res.status(500).json({ message: "Erreur serveur" });
  }
});

// =====================================================================
// ================= QUI SUIS-JE ? : GET /auth/me ======================
// =====================================================================

router.get("/me", isAuthenticated, (req, res) => {
  return res.json({ user: publicUser(req.user) });
});

// =====================================================================
// ================= DÉCONNEXION  ======================================
// =====================================================================
// Le JavaScript ne peut pas supprimer un cookie httpOnly (il est invisible pour lui) :
// c'est le serveur qui demande au navigateur de l'effacer.
router.post("/logout", (req, res) => {
  // Les réglages doivent être les MÊMES que ceux de res.cookie, sinon le navigateur
  // croit que c'est un autre cookie et ne l'efface pas.
  res.clearCookie(COOKIE_NAME, cookieOptions);
  return res.json({ message: "Déconnecté" });
});

// ---------- 4. L'export ----------
module.exports = router;
