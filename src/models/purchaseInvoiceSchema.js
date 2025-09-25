import mongoose from "mongoose";
const purchaseInvoiceCounterSchema=new mongoose.Schema({
    name:{
        type:String,
        required:true,
        unique:true,
    },
    seq:{
        type:Number,
        default:5400 
    },
}
)
const purchaseInvoiceCounter= mongoose.model('purchaseInvoiceCounter', purchaseInvoiceCounterSchema);
export default purchaseInvoiceCounter; 