const express = require("express");
const router = express.Router();
const hostController = require("../controller/hostcontroller");

// Add home
router.get("/addhome", hostController.homeform);
router.post("/add-home", hostController.addhome);

// Edit home
router.get("/edit-home/:id", hostController.edit);
router.post("/edit-home", hostController.edithome);

// Delete home
router.post("/delete-home/:id", hostController.delete);

// List homes
router.get("/host-home", hostController.hosthome);
router.get("/homelist", hostController.homelist);
module.exports = router;
