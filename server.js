require("dotenv").config();

const express = require("express");
const session = require("express-session");
const path = require("path");

require("./db"); // opens + migrates + seeds the SQLite file on boot

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.use(
  session({
    secret: process.env.SESSION_SECRET || "dev-secret-change-me",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production" && process.env.COOKIE_SECURE !== "false",
      maxAge: 1000 * 60 * 60 * 24 * 30
    }
  })
);

app.use("/auth", require("./routes/auth"));
app.use("/api/roles", require("./routes/roles"));
app.use("/api/users", require("./routes/users"));
app.use("/api/tabs", require("./routes/tabs"));
app.use("/api/announcements", require("./routes/announcements"));
app.use("/api/forums", require("./routes/forums"));
app.use("/api/applications", require("./routes/applications"));

app.listen(PORT, () => {
  console.log(`HCS platform running at http://localhost:${PORT}`);
});
