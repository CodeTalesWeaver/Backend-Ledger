const mongoose=require("mongoose")
const bcrypt=require("bcryptjs");






const userSchema=mongoose.Schema({
    
    //schema 
    email:{
        type:String,
        required:[true, "Email is required for creating a user"],
        trim:true,
        lowercase:true,
        //email regex for valide the email
        match:[/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/],
        unique:[true, "Email already Exists"]

    },

    name:{
        type:String,
        required:[true, "Name is required for creating an account"]
    },

    password:{
        type:String,
        required:[true, "Password is required for creating an account"],
        minlength:[6, "vpassword should contain more than 6 character"],
        //while fetching data password won't show 
        select :false,
    },
    systemUser:{
        type:Boolean,
        default:false,
        immutable: true,
        select: false //jab bhi data read karege to to data idhar udahr nhi jayega
    }
},
    {
        //this will save the timestamp when the user created
        timestamps:true
    })

    //this is function
    //this will run in prev wheneaware click on save
    userSchema.pre("save", async function () {
        //this will check if password is modified or not 
        if(!this.isModified("password")){
            //if pass modify nhi huaa hoga to you wil return and call next
            return 
        }

        //if pass modified hoga to use hash krna
        //with 10 rounds 
        const hash=await bcrypt.hash(this.password, 10)
       // then hashed pass ko save krna 
       this.password=hash
        return 
    })

    userSchema.methods.comparePassword=async function (password) {
        //if user's given password is correct then it will return true otherwise false
        return await bcrypt.compare(password, this.password)
    }

    const userModel=mongoose.model("user", userSchema)


    module.exports=userModel;

