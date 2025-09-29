const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Partner = require("../models/Partner");
const Admin = require("../models/Admin");

exports.protect = async (req, res, next) => {
  try {
    let token;

    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer")
    ) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token)
      return res.status(401).json({ message: "Not authorized, no token" });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (decoded.role === "user")
      req.user = await User.findById(decoded.id).select("-password");
    else if (decoded.role === "partner")
      req.user = await Partner.findById(decoded.id).select("-password");
    else if (decoded.role === "admin")
      req.user = await Admin.findById(decoded.id).select("-password");

    if (!req.user) return res.status(401).json({ message: "User not found" });

    req.user.role = decoded.role;
    next();
  } catch (err) {
    console.error("Protect error:", err);
    res.status(401).json({ message: "Not authorized, token failed" });
  }
};
exports.authorizeRoles = (...roles) => {
  return (req, res, next) => {
    console.log("👉 authorizeRoles check:", req);

    if (!req.user || !roles.includes(req.user.role)) {
      return res
        .status(403)
        .json({ message: "Access denied: insufficient role" });
    }
    next();
  };
};
