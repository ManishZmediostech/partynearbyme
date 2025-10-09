const express = require("express");
const dotenv = require("dotenv");
dotenv.config();
const connectDB = require("./config/db");

// const partnerRoutes = require("./routes/partnerRoutes");
const adminRoutes = require("./routes/adminRoutes");
const usersRoutes = require("./routes/usersRoutes");
// const eventRoutes = require("./routes/eventRoutes");
const clubRoutes = require("./routes/clubRoutes");

connectDB();

const app = express();
app.use(express.json());

// Routes
app.use("/api/users", usersRoutes);
app.use("/api/partners", partnerRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/partners/event", eventRoutes);
app.use("/api/partners/clubs", clubRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT} 🚀`));
