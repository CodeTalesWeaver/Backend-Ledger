const userModel=require("../models/user.model");
const jwt=require("jsonwebtoken");
const emailService=require("../services/email.service")
const tokenBlackListModel=require("../models/blackList.model");

/*
-user register controller
-POST  /api/auth/register
*/

async function userRegisterController(req, res){
    const {email, password, name }= req.body

    const isExist=await userModel.findOne({
        email:email
    })

    if(isExist){
        return res.status(422).json({
            message:" User already existes with email.",
            status :"failed"
        })
    }

    //if not then create new account
    const user=await userModel.create({
        email, password, name
    })

    /*
    -create token
    --for token create private key from= jwt secret key generator (Brouwer)

    */

    const token=jwt.sign({ userId: user._id}, process.env.JWT_secret, {
        expiresIn:"3d"
    })

    //now set token in cookies , so install npm i cookie-parser
    res.cookie("token", token)

    //because new resourse is created
    res.status(201) .json({
        user:{
            _id:user._id,
            email: user.email,
            name:user.name
        },
        token //we can also pass the token
    })

    //send welcoming email after sending response
    //here we gonna share email and name
    await emailService.sendRegistrationEmail(user.email, user.name)
}

/**
 * -User Login Controller
 * -Post  /api/auth/login
 */
async function userLoginController(req, res) {
    const {email, password}= req.body

    const user=await userModel.findOne({email}).select("+password")

    if(!user){
        return res.status(401).json({
            message:" Email or password is InValid"
        })
    }

    const isValidPassword=await user.comparePassword(password)

    if(!isValidPassword){
        return res.status(401).json({
            message:" Email or password is InValid"
        })
    }

     const token=jwt.sign({ userId: user._id}, process.env.JWT_secret, {
        expiresIn:"3d"
    })

    //now set token in cookies , so install npm i cookie-parser
    res.cookie("token", token)

    //because new resourse is created
    res.status(200) .json({
        user:{
            _id:user._id,
            email: user.email,
            name:user.name
        },
        token //we can also pass the token
    })

}

/**
 * /User Logout Controller
 * -POST /api/auth/logout
 */

async function userLogoutController(req, res) {

    //1) to takeout token from cookies or headers
    const token =req.cookies.token || req.headers.authrization?.split(" ")[ 1 ]

    //if token is not found
    if(!token){
        return res.status(200).json({
            message: " User logged out successfully"
        })
    }

  

    await tokenBlackListModel.create({
        token :token
    })

      //if found then clear it.
    res.clearCookie("token")

    res.status(200).json({
        message: "User logged out successfully"
    })
}
module.exports={
   userRegisterController , userLoginController,
   userLogoutController
}