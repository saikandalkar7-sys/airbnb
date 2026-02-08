const express = require('express');
const auth = express.Router();

const authcontroller = require('../controller/authcontroller');

auth.get('/login', authcontroller.getlogin);
auth.post('/login', authcontroller.postlogin);
auth.get('/logout', authcontroller.logout);
auth.get('/signup', authcontroller.getsignup);
auth.get('/profile', authcontroller.getprofile);
auth.post('/singdata', authcontroller.postSignup);
auth.get('/editprofile', authcontroller.geteditprofile);
auth.post('/profile/edit', authcontroller.posteditprofile);
module.exports = auth;
