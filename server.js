require("dotenv").config();
const express = require("express");
const session = require("express-session");
const path = require("path");
require("./db");
const SqliteSessionStore = require("./lib/session-store");
const app = express();
const PORT = process.env.PORT || 3000;
const PUB = path.join(__dirname, "public");
app.disable("x-powered-by");
app.use(express.json({ limit: "1mb" }));
app.use(
  session({
    store: new SqliteSessionStore(),
    secret: process.env.SESSION_SECRET || "dev-secret-change-me",
    resave: false,
    saveUninitialized: false,
    rolling: true,
    cookie: {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production" && process.env.COOKIE_SECURE !== "false",
      maxAge: 1000 * 60 * 60 * 24 * 30
    }
  })
);
const page = (file) => (req, res) => res.sendFile(path.join(PUB, file));
app.get(["/", "/home"], page("home.html"));
app.get("/login", page("login.html"));
app.get("/account", page("account.html"));
app.get("/dashboard", page("dashboard.html"));
app.get("/forum", page("forum.html"));
app.get("/forum/:category", page("forum.html"));
app.get("/thread/:id", page("forum-thread.html"));
app.get("/profile/:id", page("profile.html"));
app.get("/factions", page("factions.html"));
app.get("/factions/:slug", page("org-unit.html"));
app.get("/games", page("games.html"));
app.get("/games/:slug", page("game.html"));
app.get("/players", page("players.html"));
app.get("/t/:slug", page("tab.html"));
app.get("/apply/:formId", page("apply.html"));
app.get("/p/:slug", page("page.html"));
app.get("/index.html", (req, res) => res.redirect(301, "/home"));
app.get("/login.html", (req, res) => res.redirect(301, "/login"));
app.get("/account.html", (req, res) => res.redirect(301, "/account"));
app.get("/dashboard.html", (req, res) => res.redirect(301, "/dashboard"));
app.use(express.static(PUB));
app.use("/auth", require("./routes/auth"));
app.use("/api/roles", require("./routes/roles"));
app.use("/api/users", require("./routes/users"));
app.use("/api/members", require("./routes/members"));
app.use("/api/tabs", require("./routes/tabs"));
app.use("/api/pages", require("./routes/pages"));
app.use("/api/org-units", require("./routes/org-units"));
app.use("/api/games", require("./routes/games"));
app.use("/api/announcements", require("./routes/announcements"));
app.use("/api/forums", require("./routes/forums"));
app.use("/api/applications", require("./routes/applications"));
app.use("/api/notifications", require("./routes/notifications"));
app.use("/api/logs", require("./routes/logs"));
app.use("/api/settings", require("./routes/settings"));
app.use("/api/game", require("./routes/game-api"));
app.listen(PORT, () => {
  console.log(`HCS platform running at http://localhost:${PORT}`);
});
