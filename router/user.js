const express = require("express");
const userController = require("../controller/usercontroller");

const router = express.Router();

// show all homes
router.get("/", userController.dashboard);
router.get("/homes", userController.userhomes);

// add to favourite
router.post("/favouriate", userController.userpostfavourite);

// show favourites
router.get("/favouriate", userController.userfavourite);

// booking page
router.get("/booking", userController.userbooking);
router.post("/booking", userController.book);
router.post("/booking/cancel/:id", userController.cancelbooking);
// home details
router.get("/home/:id", userController.homedetails);

// delete favourite
router.post("/favouriate/delete/:id", userController.deletef);

router.get("/pdf/:id", userController.pdf);
module.exports = router;
