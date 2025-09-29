const jwt = require("jsonwebtoken");

const generateToken = (id, role) => {
  console.log("Signing token with secret:", process.env.JWT_SECRET); // 👈 debug
  return jwt.sign(
    { id, role },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
};

module.exports = generateToken;
