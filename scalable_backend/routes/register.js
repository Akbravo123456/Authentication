const express=require('express');
const router=express.Router();
const bcrypt=require('bcryptjs');
const jwt=require('jsonwebtoken');
const Admin=require('../model/admin');
const User=require('../model/user');
const JWT_SECRET=process.env.JWT_SECRET;

router.post('/admin/register',async(req,res)=>{
    try{
        let {name,email,phone_number,password}=req.body;
        const adminExists=await Admin.findOne({email});
        if(adminExists){
            return res.status(400).json({message:'Admin  already exists'});
        }
        const phone=await Admin.findOne({phone_number});
        if(phone){
            return res.status(400).json({message:'Phone number already exists'});
        }
        const hash_password=await bcrypt.hash(password,10);
        const admin=new Admin({
            name:name,
            email:email,
            phone_number:phone_number,
            password:hash_password
        });
        await admin.save();
        res.status(201).json({message: "Admin created successfully"});
    }catch(error){
        console.error(error);
        res.status(500).json({message:'Server Error'});
    }
});

router.post('/user/register',async(req,res)=>{
    try{
        let {name,email,phone_number,password}=req.body;
        const userExists=await User.findOne({email});
        if(userExists){
            return res.status(400).json({message:'User with this email already exists'});
        }
        const phone=await User.findOne({phone_number});
        if(phone){
            return res.status(400).json({message:'Phone number already exists'});
        }
        const hash_password=await bcrypt.hash(password,10);
        const user=new User({
            name:name,
            email:email,
            phone_number:phone_number,
            password:hash_password
        });
        await user.save();
        const token = jwt.sign({ user_id: user._id }, JWT_SECRET, { expiresIn: '7d' });
        res.status(201).json({ message: "User created successfully", token, user: { id: user._id, name: user.name, email: user.email } });
    }catch(error){
        console.error(error);
        res.status(500).json({message:'Server Error'});
    }
});

module.exports = router;