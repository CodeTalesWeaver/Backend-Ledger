const accountModel=require("../models/account.model");

//crate controller
//It will create account with userid and then it will send res that account
async function createAccountController(req, res){
    const user=req.user;

    const account=await accountModel.create({
        user: user._id
    })

    res.status(201).json({
        account
    })
}

async function getUserAccountsController(req, res) {
    const accounts =await accountModel.find({ user: req.user._id});

    res.status(200).json({
        accounts
    })
}

async function getAccountBalanceController(req, res) {
    const {accountId} =req.params;

    //check ye account request krne vale user ka hai ya nhi
    const account =await accountModel.findOne({
        _id:accountId,
        user: req.user._id
    })

    if(!account){
       
            return res.status(404).json({
                message:"Account not found"
            })
        
    }
    const balance=await account.getBalance();

    res.status(200).json({
        accountId:account._id,
        balance: balance
    })
}

module.exports={createAccountController, 
    getUserAccountsController,
    getAccountBalanceController
}