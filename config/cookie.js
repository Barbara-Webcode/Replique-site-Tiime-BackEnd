// =====================================================================
// config/cookie.js : le nom et les réglages du cookie d'authentification
// =====================================================================

// true quand le serveur tourne en ligne, false sur l'ordinateur.
const isProduction = process.env.NODE_ENV === "production";

// En production, le préfixe "__Host-" oblige le navigateur à refuser le cookie
// s'il n'est pas "Secure" ou s'il a un attribut "Domain".
// En local (http), il est impossible : on garde un nom simple.
const COOKIE_NAME = isProduction ? "__Host-token" : "token";

const cookieOptions = {
  httpOnly: true, // illisible par JavaScript : un script malveillant ne peut pas le voler
  secure: isProduction, // HTTPS uniquement en ligne (en local on est en http)
  sameSite: "strict", // jamais envoyé depuis un autre site 
  path: "/", // valable pour toutes les adresses de l'API
};

// Durée de vie du cookie en MILLISECONDES : 15 jours.
// Elle doit être la même que expiresIn: "15d" dans createToken (routes/auth.js).
const COOKIE_MAX_AGE = 15 * 24 * 60 * 60 * 1000;

module.exports = { COOKIE_NAME, cookieOptions, COOKIE_MAX_AGE };
