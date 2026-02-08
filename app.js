/*******************************
 * IMPORTS & APP INITIALIZATION
 *******************************/
const express = require("express");
const path = require("path");
const mongoose = require("mongoose");

const session = require("express-session");
const MongoDBStore = require("connect-mongodb-session")(session);

const multer = require("multer");

const errorsController = require("./controller/errors");

const app = express();

/*******************************
 * DATABASE CONFIGURATION
 *******************************/
const DB_URL =
  "mongodb+srv://root:root@completecoding.lqmcxfn.mongodb.net/airbnb";

/*******************************
 * SESSION STORE (MongoDB)
 *******************************/
const store = new MongoDBStore({
  uri: DB_URL,
  collection: "sessions",
});

/*******************************
 * SESSION MIDDLEWARE
 * (Must come before routes)
 *******************************/
app.use(
  session({
    secret: "KnowledgeGate AI with Complete Coding",
    resave: false,
    saveUninitialized: false,
    store: store,
  })
);

/*******************************
 * MULTER FILE UPLOAD CONFIG
 *******************************/

// Generate random filename
const randomString = (length) => {
  const characters = "abcdefghijklmnopqrstuvwxyz";
  let result = "";
  for (let i = 0; i < length; i++) {
    result += characters.charAt(
      Math.floor(Math.random() * characters.length)
    );
  }
  return result;
};

// Storage location & filename
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, randomString(10) + "-" + file.originalname);
  },
});
 
// for a accept a images
// Accept only images
const fileFilter = (req, file, cb) => {
  if (
    file.mimetype === "image/png" ||
    file.mimetype === "image/jpg" ||
    file.mimetype === "image/jpeg"
  ) {
    cb(null, true);
  } else {
    cb(null, false);
  }
};

// Multer middleware
app.use(multer({ storage, fileFilter }).single("photo"));

/*******************************
 * GLOBAL MIDDLEWARE
 *******************************/
app.use(express.urlencoded({ extended: true }));

// Static folders
app.use(express.static(path.join(__dirname, "public")));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use("/host/uploads", express.static(path.join(__dirname, "uploads")));

// Make session data available in views
app.use((req, res, next) => {
  res.locals.isLoggedIn = req.session.isLoggedIn === true;
  res.locals.user = req.session.user || null;
  next();
});

/*******************************
 * VIEW ENGINE
 *******************************/
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

/*******************************
 * ROUTES
 *******************************/
const authRoutes = require("./router/auth");
const hostRoutes = require("./router/host");
const userRoutes = require("./router/user");

app.use(userRoutes);
app.use(authRoutes);

// Protect host routes
app.use("/host", (req, res, next) => {
  if (req.session.isLoggedIn) {
    next();
  } else {
    res.redirect("/login");
  }
});

app.use("/host", hostRoutes);

/*******************************
 * 404 & ERROR HANDLING
 *******************************/
app.get("/favicon.ico", (req, res) => res.status(204));

app.use(errorsController.pageNotFound);

/*******************************
 * SERVER & DATABASE CONNECTION
 *******************************/
mongoose
  .connect(DB_URL)
  .then(() => {
    console.log("MongoDB connected");
    app.listen(3000, () =>
      console.log("Server running at http://localhost:3000")
    );
  })
  .catch(console.log);
