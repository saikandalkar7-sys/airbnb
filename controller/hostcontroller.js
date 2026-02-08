const Home = require("../models/homesdata");
const User = require("../models/user");
const fs = require("fs");

/* =========================
   SHOW ADD HOME FORM
========================= */
exports.homeform = (req, res) => {
  res.render("host/addhome", {
    pagetitle: "Add Home",
    currentpage: "add-home",
    editing: false,
    isLoggedIn: req.session.isLoggedIn,
    user: req.session.user
  });
};

/* =========================
   ADD HOME (HOST ONLY)
========================= */
exports.addhome = async (req, res) => {
  try {
    const { homesname, price, location, rating, description } = req.body;

    if (!req.file) {
      return res.status(400).send("Image required");
    }

    const home = new Home({
      homesname,
      price,
      location,
      rating,
      description,
      photo: req.file.path,
      host: req.session.user._id   // ✅ owner
    });

    await home.save();
    res.redirect("/host/host-home");

  } catch (err) {
    console.log(err);
  }
};

/* =========================
   EDIT HOME FORM
========================= */
exports.edit = async (req, res) => {
  try {
    const homeId = req.params.id;
    const editing = req.query.editing === "true";

    const home = await Home.findOne({
      _id: homeId,
      host: req.session.user._id   // 🔐 security
    });


    if (!home) {
      return res.redirect("/host/host-home");
    }

    res.render("host/addhome", {
      pagetitle: "Edit Home",
      currentpage: "host-home",
      editing,
      home,
      isLoggedIn: req.session.isLoggedIn,
      user: req.session.user
    });

  } catch (err) {
    console.log(err);
  }
};

/* =========================
   UPDATE HOME
========================= */
exports.edithome = async (req, res) => {
  try {
    const { id, homesname, price, location, rating, description } = req.body;

    const home = await Home.findOne({
      _id: id,
      host: req.session.user._id   // 🔐 security
    });

    if (!home) {
      return res.redirect("/host/host-home");
    }

    home.homesname = homesname;
    home.price = price;
    home.location = location;
    home.rating = rating;
    home.description = description;

    if (req.file) {
      fs.unlink(home.photo, err => {
        if (err) console.log(err);
      });
      home.photo = req.file.path;
    }

    await home.save();
    res.redirect("/host/host-home");

  } catch (err) {
    console.log(err);
  }
};

/* =========================
   DELETE HOME
========================= */
exports.delete = async (req, res) => {
  try {
    const homeId = req.params.id;

    const home = await Home.findOneAndDelete({
      _id: homeId,
      host: req.session.user._id   // 🔐 security
    });

    if (!home) {
      return res.redirect("/host/host-home");
    }

    fs.unlink(home.photo, err => {
      if (err) console.log(err);
    });

    // remove from user's hosthomes
    await User.findByIdAndUpdate(req.session.user._id, {
      $pull: { hosthomes: homeId }
    });

    res.redirect("/host/host-home");

  } catch (err) {
    console.log(err);
  }
};

/* =========================
   HOST HOME LIST (ONLY OWN)
========================= */
exports.hosthome = async (req, res) => {
  try {
  const homes = await Home.find({
      host: req.session.user._id   // 🔐 filter
    });  
console.log("Host Home List:", homes);
    res.render("host/hosthome", {
      homes,
      pagetitle: "My Homes",
      currentpage: "host-home",
      isLoggedIn: req.session.isLoggedIn,
      user: req.session.user
    });

  } catch (err) {
    console.log(err);
  }
};


/* =========================
   PUBLIC HOME LIST (ALL)
========================= */
exports.homelist = async (req, res) => {
  try {
    const homes = await Home.find({
      host: req.session.user._id   // 🔐 filter
    });

    res.render("host/homelist", {
      homes,
      pagetitle: "Airbnb Homes",
      currentPage: "homes",
      isLoggedIn: req.session.isLoggedIn,
      user: req.session.user
    });

  } catch (err) {
    console.log(err);
  }
};
