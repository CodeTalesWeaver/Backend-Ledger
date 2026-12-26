const { TokenExpiredError } = require("jsonwebtoken");
const mongoose =require("mongoose");

//create a schema to blacklist token after logOut
const tokenBlackListSchema=new mongoose.Schema({
    token:{
        type :String,
        required :[ true, "Token is required to blacklist"],
        unique :[ true, "Token is already blacklisted"]
    },
    blacklistedAt :{
        type: Date,
        default : Date.now,
        immutable:true
    }
},{
    timestamps:true
})


//tocken valid for 3 days
tokenBlackListSchema.index({ createdAt :1 },
    { expireAfterSeconds : 60* 60* 24* 3 }) 

    const tokenBlackListModel =mongoose.model("tokenBlackList", tokenBlackListSchema);

    module.exports=tokenBlackListModel;