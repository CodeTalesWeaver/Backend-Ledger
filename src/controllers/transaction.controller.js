const transactionModel=require("../models/transaction.model");
const ledgerModel=require("../models/ledger.model");
const mongoose=require("mongoose");
const accountModel=require("../models/account.model");
const emailService=require("../services/email.service");


/**
 * create a new transaction
 * the 10-step TRANSAFER FLOW :
    * Validate request
    * Validate idempotency key
    * check account status
    * Derive sender balance from ledger
    * Create transaction (PENDING)
    * Create DEBIT  ledger entry
    * Create CREDIT ledger entry
    * mark transaction COMPLETED
    * Commit MongoDB session
    * Send email notification
 */

async function createTransaction(req, res) {
    const { fromAccount, toAccount, amount, idempotencyKey}=req.body
    
    //now check ki ye 4 aa rhe hai ya nhi 
      //* Validate request

    if(!fromAccount || !toAccount || !amount || !idempotencyKey){
       //400 -jb client side se koi glti hue and server use process nhi krta
        return res.status(400).json({
            message :"FromAcount, toAccount, amount and idempotency key is required"
        })
    }

    //now check fromAccount and toAccount is existed or not

    const fromUserAccount=await accountModel.findOne({
        _id:fromAccount,
    })

    const toUserAccount =await accountModel.findOne({
        _id:toAccount,
    })

    if(!fromUserAccount || !toUserAccount){
        return res.status(400).json({
            message :"Invalid from Account or toAccount"
        })
    }

    //Validate idempotency key
        //check ki same idempotecy key ke sath koi transaction exist to nhi krta

    const isTransactionAlreadyExists=await transactionModel.findOne({
        idempotencyKey :idempotencyKey
    })

    if(isTransactionAlreadyExists){
        if(isTransactionAlreadyExists.status=== "COMPLETED"){
            res.status(200).json({
                message :" Transaction already processed",
                transaction :isTransactionAlreadyExists
            })
        }
    }

    //agr transaction status is different like pending

    if(isTransactionAlreadyExists){
        if(isTransactionAlreadyExists.status === "COMPLETED"){
           return res.status(201).json({
                message :" Your Transaction is completed."
            })
        }

        if(isTransactionAlreadyExists.status === "PENDING"){
           return res.status(202).json({
                message :" Your Transaction is pending, please wait or retry"

            })
        }

        if(isTransactionAlreadyExists.status === "FAILED"){
            return res.status(500).json({
                message :"transaction processing failed , please retry"
            })
        }

        if(isTransactionAlreadyExists.status === "REVERSED"){
            return res.status(500).json({
                message :"transaction was reversed , please retry"
            })
        }
    }

    //check account status
        //account staus should ACTIVE only

    if(fromUserAccount.status !== "ACTIVE" || toUserAccount.status !== "ACTIVE"){
        return res.status(400).json({
            message : "Both fromAccount and toAccount must be ACTIVE to process transaction"
        })
    }

    //Derive sender balance from ledger
        //jiske account se balance deduct hone vala hai uske account me sufficiant balance hona chahiye
        
        const balance= await fromUserAccount.getBalance()

        //only trasffere when balance is greter than requested amount
        if(balance < amount){
            return res.status(400).json({
                message : `Insufficient balance. Current balance is ${balance}.
                Requested amount is ${amount}`
            })
        }


        let transaction;

        try{


       
        /**
         * 5th step
         * Create transaction (PENDING)
         */

        //this means ki iske bad ke sari process complete honi chahiye
        //otherwise ek bhi nhi -reverse back it to first step 
        const session=await mongoose.startSession()
        session.startTransaction()


        //create new trasaction
        //initially hi database me store kar rhe hai
         transaction=(await transactionModel.create([{
            fromAccount,
            toAccount,
            amount,
            idempotencyKey,
            status :"PENDING"
        }], { session })) [ 0 ]

        const debitLedgerEntry=await ledgerModel.create([{
            account : fromAccount,
            amount: amount,
            transaction: transaction._id,
            type :"DEBIT"
        } ],{session})


        //agr paise debit ho gaye but because of some issue paise 
        //transafer hone me time lg rha to 
        //check -use promise (create new pormise)
        //because of it every transaction will creadit rupees after 100sec
        
        await (()=>{
            return new promises((resolve)=> setTimeout(resolve, 15 * 1000));
        })()


        const creditLedgerEntry= await ledgerModel.create([{
            account :toAccount,
            amount: amount,
            transaction :transaction._id,
            type: "CREDIT"
        }],{ session})

        //after completing all these process
        //we have to update the trasaction status- completed
      
        await transactionModel.findOneAndUpdate(
            { _id: transaction._id}, 
            {status: "COMPLETED"},
            { session }
        )

        //now end session

        await session.commitTransaction()
        session.endSession()

         }catch(error){
            return res.status(400).json({
                message :" Transaction is pending due to some issue, please retry after sometime",
            })

         }
         
        /**
         * 10. Send Email notification
         */

        await emailService.sendRegistrationEmail(req.user.email, req.user.name, amount, toAccount)

        return res.status(201).json({
            message:" Transaction completed successfully",
            transaction: transaction
        })
       
}

async function createInitialFundsTransaction(req, res) {
    const { toAccount, amount, idempotencyKey} =req.body

    //to check do they all data fetching or not
    
    if(!toAccount || !amount || !idempotencyKey){
        return res.status(400).json({
            message : "toAccount, amount and idempotencyKey are required"
        })
    }

    //check - do 'toAccount's' user  is existed or not
    const toUserAccount = await accountModel.findOne({
        _id :toAccount, //find n the baasis of id
    })

    if(!toUserAccount){
        return res.status(400).json({
            
                message :" Invalid toAccount"
            
        })
    }

    const fromUserAccount = await accountModel.findOne({
        
        user: req.user._id
    })

    //validation for -if system engg. account is not found
    if(!fromUserAccount){
        return res.status(400).json({
            message :" System user account not found"
        })
    }

    //now we have toAccount , fromAccount
    //now we can initiate the transaction
    //now we first start the session

    const session = await mongoose.startSession()
    session.startTransaction()

    const transaction = new transactionModel({
        fromAccount : fromUserAccount._id,
        toAccount,
        amount,
        idempotencyKey,
        status:"PENDING"
    })

    const debitLedgerEntry =await ledgerModel.create([{
        account: fromUserAccount._id,
        amount :amount,
        transaction : transaction._id,
        type: "DEBIT"
    }], { session })

    const creditLedgerEntry =await ledgerModel.create([{
        account: toUserAccount._id,
        amount :amount,
        transaction : transaction._id,
        type: "CREDIT"
    }], { session })

    transaction.status ="COMPLETED"
    await transaction.save({ session })

    await session.commitTransaction()
    session.endSession()

    return res.status(201).json({
        message : "Initial funds transaction completed successfully",
        transaction :transaction
    })

}

module.exports={
    createTransaction,
    createInitialFundsTransaction
}

