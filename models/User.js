// =====================================================================
// models/User.js : décrit à quoi ressemble UN utilisateur dans la BDD

// Il définit une forme (le schéma), puis fabrique (le modèle)
// =====================================================================

const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  // 1er Objet, définit les champs
  {
    firstName: {
      type: String,
      required: true, // le champ est obligatoire
      trim: true, // enlève les espaces au début et à la fin
    },
    lastName: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      unique: true, // deux utilisateurs ne peuvent pas avoir le même e-mail
      lowercase: true, // est enregistré en minuscule
    },
    passwordHash: {
      // Ce n'est PAS le mot de passe, mais son empreinte produite par bcrypt
      type: String,
      required: true,
    },
  },
  // 2em Objet : contient les options
  {
    // Pour que Mongoose ajoute automatiquement createdAt (date de création) et updatedAt (date de dernière modification)
    timestamps: true,
  },
);

module.exports = mongoose.model("User", userSchema);
