const mongoose = require('mongoose');

const AdminSchema = new mongoose.Schema({
    name:{
        type:String,
        required:true
    },
    email:{
        type:String,
        required:true
    },
    phone_number:{
        type:String,
        required:true,
        unique: true
    },
    password:{
        type:String,
        required:true
    },
    otp:{
        type:Number
    },
    status: {
        type:String,
        enum:['pending','approved','rejected'],
        default:'pending'
    },
    role: {
        type:String,
        enum:['admin','superadmin'],
        default:'admin'
    }
},
{
    timestamps:true
});

module.exports=mongoose.model('Admin',AdminSchema);