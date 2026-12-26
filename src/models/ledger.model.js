const mongoose=require("mongoose");

//this is for to maintaine trasaction
//like kis account paise credit/debit ho rhe hai or kitne


const ledgerSchema=new mongoose.Schema({
    account :{
        type: mongoose.Schema.Types.ObjectId,
        ref :"account",
        required :[true, " Ledger must be associated with an account"],
        index :true,
        immutable:true //can not be change transaction
    },
    amount :{
        type:Number,
        required :[true," Amount is required for creating a ledger entry"],
        immutable:true
    },

    //kis transaction ki ledger entry hai

    transaction :{
        type: mongoose.Schema.Types.ObjectId,
        ref:"transaction",
        required :[true, "Ledger must be associated with a transaction"],
        index :true,
        immutable:true
    },

    type:{
        type:String,
        enum :{
            values:[ "CREDIT", "DEBIT"],
            message :"Type can be either CREDIT or DEBIT",

        },
        required:[true, " Ledger type is required "],
        immutable:true
    }

})

//to prevent modification in future 

function preventLedgerModification(){
    throw new Error(" Ledger entries are immutable and cannot be modified or deleted");
}

//in future if any developer try to perform this act so it will show error
/**
 * findoneandUpdate
 * update
 * delete
 * remove
 * deleteMany
 */

ledgerSchema.pre('findOneAndUpdate',preventLedgerModification);
ledgerSchema.pre('updateOne',preventLedgerModification);
ledgerSchema.pre('deleteOne',preventLedgerModification);
ledgerSchema.pre('remove',preventLedgerModification);
ledgerSchema.pre('deleteMany',preventLedgerModification);
ledgerSchema.pre('updateMany',preventLedgerModification);
ledgerSchema.pre('findOneAndDelete', preventLedgerModification);
ledgerSchema.pre('findOneAndReplace', preventLedgerModification);


//then finnaly model create karege
const ledgerModel= mongoose.model('ledger', ledgerSchema);

module.exports=ledgerModel;