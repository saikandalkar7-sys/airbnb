const { check, validationResult } = require("express-validator");
const User = require("../models/user");
const bcryptjs = require("bcryptjs");

//const user = require("../models/user");

exports.getlogin = (req, res) => {
  res.render("auth/login", {
    pageTitle: "Login",
    currentPage: "login",
    errors: [],        // ✅ ALWAYS pass this
    oldInput: {email:" "},  
     user:{},    // optional but good
     isLoggedIn: false,
  });
};

exports.getsignup = (req, res) => {
  res.render("auth/singup", {
    pageTitle: "Signup",
    currentPage: "signup",
    isLoggedIn: false,
    errors: [],
    oldInput: {firstName: "", lastName: "", email: "", userType: ""},
    user: {},
  });
};
exports.getprofile = (req, res) => {
    // Example: user stored in session after login
    const user = req.session.user;
   res.render("auth/profile", {
  pagetitle: "Profile",
  user: user,
  isLoggedIn: true,
  currentPage: "profile",

});

};


exports.postSignup = [
  check("firstName")
  .trim()
  .isLength({min: 2})
  .withMessage("First Name should be atleast 2 characters long")
  .matches(/^[A-Za-z\s]+$/)
  .withMessage("First Name should contain only alphabets"),

  check("lastName")
  .matches(/^[A-Za-z\s]*$/)
  .withMessage("Last Name should contain only alphabets"),

  check("email")
  .isEmail()
  .withMessage("Please enter a valid email")
  .normalizeEmail(),

  check("password")
  .isLength({min: 8})
  .withMessage("Password should be atleast 8 characters long")
  .matches(/[A-Z]/)
  .withMessage("Password should contain atleast one uppercase letter")
  .matches(/[a-z]/)
  .withMessage("Password should contain atleast one lowercase letter")
  .matches(/[0-9]/)
  .withMessage("Password should contain atleast one number")
  .matches(/[!@&]/)
  .withMessage("Password should contain atleast one special character")
  .trim(),

  check("confirmPassword")
  .trim()
  .custom((value, {req}) => {
    if (value !== req.body.password) {
      throw new Error("Passwords do not match");
    }
    return true;
  }),

  check("userType")
  .notEmpty()
  .withMessage("Please select a user type")
  .isIn(['guest', 'host'])
  .withMessage("Invalid user type"),

  check("terms")
  .notEmpty()
  .withMessage("Please accept the terms and conditions")
  .custom((value, {req}) => {
    if (value !== req.body.terms) {// 
      throw new Error("Please accept the terms and conditions");
    }
    return true;
  }),
  
  (req, res, next) => {
    const {firstName, lastName, email, password, userType} = req.body;
   const photo =  req.file.path;
console.log("Uploaded file path:", photo);

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).render("auth/singup", {
        pageTitle: "Signup",
        currentPage: "signup",
        isLoggedIn: false,
        errors: errors.array().map(err => err.msg),
        oldInput: {firstName, lastName, email, password, userType, photo},
        user: {},
      });
    }
//const user = new User({ firstName, lastName, email, password, userType });

//user.save()
 // .then(() => {
   // res.redirect('/login');
  //})
  //.catch(err => {
    //console.log(err);
    //return res.status(422).render("auth/singup", {
      //pageTitle: "Signup",
      //currentPage: "signup",
      //isLoggedIn: false,
      //errors: [err.message],
      //oldInput: { firstName, lastName, email, password, userType },
      //user: {},
    //});
  //});

    bcryptjs.hash(password, 12)
       .then(hashedPassword => {
      const user = new User({firstName, lastName, email, password: hashedPassword, userType,photo});
    return user.save();
    })
    .then(() => {
      res.redirect("/login");
    }).catch(err => {
      return res.status(422).render("auth/singup", {
       pageTitle: "Signup",
        currentPage: "signup",
        isLoggedIn: false,
        errors: [err.message],
        oldInput: {firstName, lastName, email, userType},
        user: {},
      });
    });
  }
] 
 
exports.postlogin = async (req, res) => {
  const { email, password } = req.body;

  // ✅ Find user
  const user = await User.findOne({ email });

  if (!user) {
    return res.status(422).render("auth/login", {
      pageTitle: "Login",
      currentPage: "login",
      isLoggedIn: false,
      errors: ["Invalid email or password"],
      oldInput: { email },
      user: {},
    });
  }

  // ✅ Compare password
  const isMatch = await bcryptjs.compare(password, user.password);

  if (!isMatch) {
    return res.status(422).render("auth/login", {
      pageTitle: "Login",
      currentPage: "login",
      isLoggedIn: false,
      errors: ["Invalid email or password"],
      oldInput: { email },
      user: {},
    });
  }

  // ✅ Login success
 // ✅ Login success
req.session.isLoggedIn = true;
req.session.user = {
  _id: user._id.toString(),
  firstName: user.firstName,
  lastName: user.lastName,
  email: user.email,
  userType: user.userType,
photo: user.photo,
};

await req.session.save();
console.log("req.session.isLoggedIn", req.session.isLoggedIn);
console.log("req.session.user",  req.session.user);

  console.log("User Logged In");
  res.redirect("/");
};
exports.logout = (req, res) => {
  req.session.destroy(() => {
    res.redirect("/login");
  })
};
exports.geteditprofile= (req, res) => {
  const editing = req.query.editing === "true";
  const user = req.session.user;
  res.render("auth/editprofile", {
    pagetitle: "Edit Profile",
    currentPage: "edit-profile",  
    editing,
    isLoggedIn: req.session.isLoggedIn,
    user: user,
  });
};

exports.posteditprofile = async (req, res) => {
  const { firstName, lastName, email } = req.body;
  const userId = req.session.user._id;  
  const user = await User.findById(userId);
  if (!user) {
    return res.redirect("/profile");
  } 
  user.firstName = firstName;
  user.lastName = lastName;
  user.email = email;   
  await user.save();
  req.session.user.firstName = firstName;
  req.session.user.lastName = lastName;
  req.session.user.email = email;  
  await req.session.save();
  res.redirect("/profile");
};  