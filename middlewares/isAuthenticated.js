// =====================================================================
// middlewares/isAuthenticated.js :
// Un middleware passe avant la route. Il décide : laisser passer (next)
// ou bloquer (réponse 401).
// =====================================================================

const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { COOKIE_NAME } = require("../config/cookie");

const isAuthenticated = async (req, res, next) => {
  try {
    // 1. On lit le token dans le cookie (rempli par cookie-parser)
    const token = req.cookies[COOKIE_NAME];

    // 2. Pas de cookie : accès refusé
    if (!token) {
      return res.status(401).json({ message: "Non autorisé" });
    }

    // 3. Si le token est bon, verify renvoie son contenu : { id, iat, exp } sinon on tombe sans le catch
    const payload = jwt.verify(token, process.env.JWT_SECRET);

    // 4. On vérifie que l'utilisateur existe toujours en base
    const user = await User.findById(payload.id);
    if (!user) {
      console.log(error.name, error.message);

      return res.status(401).json({ message: "Non autorisé" });
    }

    // 5. On range l'utilisateur dans req : les routes suivantes pourront savoir qui est connecté grâce à req.user
    req.user = user;

    // 6. On laisse passer vers la route demandée
    next();
  } catch (error) {
    //   Token invalide
    return res.status(401).json({ message: "Non autorisé" });
  }
};

module.exports = isAuthenticated;
