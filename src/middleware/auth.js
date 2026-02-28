const jwt = require("jsonwebtoken");

const authMiddleware = (req) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    console.log("❌ No Authorization header");
    return null;
  }

  // Remove "Bearer "
  const token = authHeader.startsWith("Bearer ")
    ? authHeader.split(" ")[1]
    : authHeader;

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log("✅ User decoded:", decoded);
    return decoded;
  } catch (err) {
    console.log("❌ Invalid token");
    return null;
  }
};

module.exports = authMiddleware;