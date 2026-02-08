
const Home = require("../models/homesdata");
const User = require("../models/user");
const path = require("path");

// Show all homes
exports.userhomes = (req, res) => {
  console.log("userhome inide =",req.session.isLoggedIn);
  Home.find().then(registeredHomes => {
    /// ✅ FORCE LOGOUT VIEW IF COOKIE NOT VALID
  //const isLoggedIn = req.cookies?.isLoggedIn === 'true';
console.log("Login State:", req.session);
    res.render("user/homes", {
      homes: registeredHomes,
      pagetitle: "Airbnb Homes",
      currentPage: "homes",
     isLoggedIn: req.session.isLoggedIn,
      user: req.session.user,
    });
  });
  
};
exports.dashboard = (req, res) => {
  console.log("userhome inide =",req.session.isLoggedIn);
  Home.find().then(registeredHomes => {
    /// ✅ FORCE LOGOUT VIEW IF COOKIE NOT VALID
  //const isLoggedIn = req.cookies?.isLoggedIn === 'true';
console.log("Login State:", req.session);
    res.render("user/dashboard", {
      homes: registeredHomes,
      pagetitle: "Airbnb Homes",
      currentPage: "homes",
     isLoggedIn: req.session.isLoggedIn,
      user: req.session.user,
    });
  });
  
};

// Booking page
exports.userbooking = async (req, res) => {
   const userId= req.session.user._id;
  const user = await User.findById(userId).populate("bookings");
  console.log("USER",user);
  res.render("user/booking", {
    pagetitle: "My Bookings",
    currentPage: "booking",
    isLoggedIn: req.session.isLoggedIn,
    user:req.session.user,
    homes: user.bookings,
  });
  
};

// Show favourites
exports.userfavourite = async (req, res) => {
  const userId= req.session.user._id;
  const user = await User.findById(userId).populate("favouriate");
  console.log("USER",user);
  res.render("user/favouriate", {
    pagetitle: "My favoriate",
    currentPage: "favouriate",
    isLoggedIn: req.session.isLoggedIn,
    user:req.session.user,
    homes: user.favouriate,
  });
  
};


// Add to favourite
exports.userpostfavourite = async (req, res) => {
  const homeId = req.body.id;
   const userId= req.session.user._id;
   console.log("Home ID to Favourite:", homeId);
   console.log("User ID:", userId);
const user=await User.findById(userId);
if(!user.favouriate.includes(homeId)){
  user.favouriate.push(homeId);
  await user.save();
}
  res.redirect("/favouriate");
 };
    
exports.book=async (req, res) => {
  const homeId = req.body.homeId;
   const userId= req.session.user._id;
   console.log("Booking Home ID:", homeId);
   console.log("Booking User ID:", userId);
const user=await User.findById(userId);
if(!user.bookings.includes(homeId)){
  user.bookings.push(homeId);
  await user.save();
}
  res.redirect("/booking");
 };

// Remove from favourite
exports.deletef = async (req, res) => {
  const homeId = req.params.id;
   const userId= req.session.user._id;
const user=await User.findById(userId);
if(user.favouriate.includes(homeId)){
  user.favouriate = user.favouriate.filter(
    fav => fav.toString() !== homeId
  );
  await user.save();
}
  
      res.redirect("/favouriate");
    };
exports.cancelbooking = async (req, res) => {
  const homeId = req.params.id;
  const userId = req.session.user._id;  

  const user = await User.findById(userId);

  user.bookings = user.bookings.filter(
    book => book && book.toString() !== homeId
  );

  await user.save();
  res.redirect("/booking");
};


// Home details
exports.homedetails = (req, res) => {
  const homeId = req.params.id;

  Home.findById(homeId).then(home => {
    

    if (!home) {
      return res.redirect("/");
    }

    res.render("user/homedetails", {
      home,
      pagetitle: "Home Details",
      currentpage: "homes",
      isLoggedIn:req.session.isLoggedIn,
      user:req.session.user,
    });
  });
};
 exports.pdf = [
  (req, res, next) => {
    if (!req.session.isLoggedIn) {
      return res.redirect("/login");
    }
    next();
  },

  async (req, res, next) => {
    try {
      const homeId = req.params.id;

      // Example: serving an image or pdf file
      const filePath = path.join(__dirname, "..", "rules", "rule.png");

      res.download(filePath, "rule.png");
    } catch (err) {
      console.error(err);
      res.status(500).send("Error downloading file");
    }
  }
];
