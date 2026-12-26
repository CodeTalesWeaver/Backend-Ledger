const express=require("express")
const cookieParser=require("cookie-parser");


/**
 * Rotes required
 */


// const authRouter=require("./routes/auth.routes")
// const accountRouter=require("./routes/account.routes")
// const transactionRoutes=require("./routes/transaction.routes")



const app=express();

app.use(express.json());
app.use(cookieParser());

/**
 * Rotes required
 */

const authRouter=required("./routes/auth.routes")
const accountRouter=required("./routes/account.routes")
const transactionRoutes=required("./routes/transaction.routes")


//jitne bhi /api/auth se end point hit krte hai
//to sari request redirect hogi authRouter me
//use router
app.use("/api/auth", authRouter)
app.use("/api/accounts", accountRouter)
app.use("/api/transactions", transactionRoutes)

module.exports=app