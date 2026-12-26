const userModel=require("../models/user.model");
const jwt=require("jsonwebtoken");
const tokenBlackListModel = require("../models/blackList.model")


async function authMiddleware(req, res, next){
    const token=req.cookies.token || req.headers.authorization?.split(" ")[1]

    if(!token){
        return res.status(401).json({
            message: " Unauthorized access, tokenis missing "
        })
    }

    //if token is get then check the token
    const isBlacklisted= await tokenBlackListModel.findOne({ token })

    //if we found the token in blacklist then retunr from here
    if(isBlacklisted){
        return res.status(401).json({
            message: "Unauthorized access, token is invalid"
        })
    }



    try{
        //verufy token
        const decoded=jwt.verify(token, process.env.JWT_SECRET)
        //find fom database
        const user=await userModel.findById(decoded.userId)
        //set it to req.user
        req.user=user

       return next()
    }catch(err){
        return res.status(401).json({
            message :" Unauthorized access, token is invalid"
        })
    }
}


async function authSystemUserMiddleware(req, res, next) {
    const token= req.cookies.token || req.headers.authorization?.split(" ")[1]

    if(!token){
        return res.status(401).json({
            message:" Unauthorized access, token is missing"
        })
    }

    const isBlacklisted = await tokenBlackListModel.findOne({  token })

    if(isBlacklisted){
        return res.status(401).json({
            message :" Unauthorized access, token is invalid"
        })
    }



    //if token get than varify
    try{
        const decoded = jwt.verify(token, process.env.JWT_SECRET)

        const user = await userModel.findById(decoded.userId).select("+systemUser")
        if(!user.systemUser){
            return res.status(403).json({
                message: "Forbidden access, not a system user"
            })
        }
        req.user=user

        return next()
    }catch(err){
        return res.status(401).json({
            message :" Unauthorized access, token is invalid"
        })
    }
}

module.exports={authMiddleware, 
    authSystemUserMiddleware
}