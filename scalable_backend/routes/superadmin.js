const express=require('express');
const router=express.Router();
const Admin=require('../model/admin');
const jwt=require('jsonwebtoken');
const JWT_SECRET=process.env.JWT_SECRET;
const redisClient=require('../services/redis'); 

const isSuperAdmin=(req,res,next)=>{
    const token=req.header('Authorization')?.replace('Bearer ','');
    if (!token){
        return res.status(401).json({ message:'Access denied. No token provided.'});
    }

    try {
        const decoded = jwt.verify(token,JWT_SECRET);
        if(decoded.role !=='superadmin') {
            return res.status(403).json({ message:'Access denied. Not a superadmin.'});
        }
        req.admin=decoded;
        next();
    }catch(error) {
        res.status(400).json({ message:'Invalid token.'});
    }
};

router.get('/admins/pending',isSuperAdmin,async (req,res)=>{
    const cacheKey='admins:pending';
    const CACHE_EXPIRATION_SECONDS=3600;

    try{
        const cachedData=await redisClient.get(cacheKey);
        if (cachedData){
            return res.status(200).json(JSON.parse(cachedData));
        }

        const admins=await Admin.find({status:'pending',role:{ $ne: 'superadmin' }});
        await redisClient.setEx(cacheKey,CACHE_EXPIRATION_SECONDS,JSON.stringify(admins));
        res.status(200).json(admins);
    }catch(error) {
        console.error(error);
        res.status(500).json({message:'Server Error'});
    }
});

router.get('/admins',isSuperAdmin,async (req,res)=>{
    try {
        const admins=await Admin.find({ role:{ $ne: 'superadmin' }});
        res.status(200).json(admins);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
});

router.post('/admins/approve/:id',isSuperAdmin,async (req, res)=>{
    try {
        const admin = await Admin.findById(req.params.id);
        if (!admin) {
            return res.status(404).json({message:'Admin not found'});
        }
        admin.status = 'approved';
        await admin.save();
        await redisClient.del('admins:pending');
        res.status(200).json({ message:'Admin approved successfully'});
    }catch(error){
        console.error(error);
        res.status(500).json({ message:'Server Error'});
    }
});


router.post('/admins/reject/:id', isSuperAdmin, async (req, res) => {
    try{
        const admin=await Admin.findById(req.params.id);
        if(!admin){
            return res.status(404).json({message:'Admin not found'});
        }
        admin.status='rejected';
        await admin.save();
        await redisClient.del('admins:pending');
        res.status(200).json({ message: 'Admin rejected successfully'});
    }catch(error){
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
});

module.exports = router;
