const jwt = require("jsonwebtoken");

const generateToken = (id, role) => {
  return jwt.sign(
    { id, role }, // store both ID and role in token
    process.env.JWT_SECRET,
    { expiresIn: "7d" } // token valid for 7 days
  );
};

module.exports = generateToken;
