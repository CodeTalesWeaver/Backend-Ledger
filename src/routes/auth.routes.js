const express=require("express");
const authController=require("../controllers/auth.controller")


//create router
const router=express.Router();


//after set pre router path
//here we have to create end points/api
router.post("/register",authController.userRegisterController)

// POST /api/auth/register
router.post("/login", authController.userLoginController)

/**
 * -Post /api/auth/logout
 */
router.post("/logout", authController.userLogoutController)

module.exports=router;