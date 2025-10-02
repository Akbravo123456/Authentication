const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Admin = require('../model/admin');
const User = require('../model/user');
const JWT_SECRET = process.env.JWT_SECRET;
const { OAuth2Client } = require('google-auth-library');
const redisClient = require('../services/redis.js');

const superAdminEmail = process.env.SUPER_ADMIN_EMAIL ;
const superAdminPassword = process.env.SUPER_ADMIN_PASSWORD;

const MAX_LOGIN_ATTEMPTS = 3;
const TIME=15*60;

const ratelimiter=async(req,res,next)=>{
    const {email}=req.body;
    const key=`login_attempts_${email}:${res.ip}`;

    try{
        const attempts=await redisClient.get(key);
        const num_attempts=Number(attempts);

        if(num_attempts>=MAX_LOGIN_ATTEMPTS){
            const ttl=await redisClient.ttl(key);
            return res.status(429).json({message:`Too many login attempts. Please try again after ${ttl} seconds.`});
        }next();
    }catch(error){
        console.error('Redis error in rate limiter:', error);
        next();
    }
};

const handleFailedLogin=async (req)=>{
    const {email}=req.body;
    const key=`login_attempts_${email}:${req.ip}`;

    try{
        const multi=redisClient.multi();
        multi.incr(key);
        multi.expire(key,TIME);
        await multi.exec();
    }catch(error){
        console.error('Redis error in handleFailedLogin:',error);
    }
};

const resetLoginAttempts=async(req)=>{
    const {email}=req.body;
    const key=`login_attempts_${email}:${req.ip}`;

    try{
        await redisClient.del(key);
    }catch(error){
        console.error('Redis error in resetLoginAttempts:',error);
    }
}

router.post('/admin', async (req, res) => {
    try {
        const { email, password } = req.body;
        if (email === superAdminEmail && password === superAdminPassword) {
            await resetLoginAttempts(req);
            const token = jwt.sign({ admin_id: 'superadmin', role: 'superadmin' }, JWT_SECRET, { expiresIn: '7d' });
            return res.status(200).json({ token, admin: { id: 'superadmin', name: 'Super Admin', email: superAdminEmail, role: 'superadmin' } });
        }

        const admin = await Admin.findOne({ email });
        if (!admin) {
            await handleFailedLogin(req);
            return res.status(400).json({ message: 'Invalid Credentials' });
        }

        if (!password) {
            return res.status(400).json({ message: 'Password is required' });
        }

        const isPasswordValid = await bcrypt.compare(password, admin.password);
        if (!isPasswordValid) {
            await handleFailedLogin(req);
            return res.status(400).json({ message: 'Invalid Credentials' });
        }

        if (admin.status === 'pending') {
            return res.status(401).json({ message: 'Your account is pending approval.' });
        }

        if (admin.status === 'rejected') {
            return res.status(401).json({ message: 'Your account has been rejected.' });
        }

        if (admin.status === 'approved') {
            await resetLoginAttempts(req);
            const token = jwt.sign({ admin_id: admin._id, role: 'admin' }, JWT_SECRET, { expiresIn: '7d' });
            return res.status(200).json({ token, admin: { id: admin._id, name: admin.name, email: admin.email, role: 'admin' } });
        }

        res.status(401).json({ message: 'Unauthorized' });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
});

router.post('/user', async (req, res) => {
    try {
        let { email, password } = req.body;
        const user = await User.findOne({ email });
        if (!user) {
            await handleFailedLogin(req);
            return res.status(400).json({ message: 'Invalid Credentials' });
        }
        if (!password) {
            return res.status(400).json({ message: 'Password is required' });
        }
        const password_validation = await bcrypt.compare(password, user.password);
        if (!password_validation) {
            await handleFailedLogin(req);
            return res.status(400).json({ message: 'Invalid Credentials' });
        }
        await resetLoginAttempts(req);
        const token = jwt.sign({ user_id: user._id }, JWT_SECRET, { expiresIn: '7d' });
        res.status(200).json({ token, user: { id: user._id, name: user.name, email: user.email } });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
});

router.post('/user/google-login', async (req, res) => {
    try {
        const { credential } = req.body;
        const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
        const ticket = await client.verifyIdToken({ idToken: credential, audience: process.env.GOOGLE_CLIENT_ID });
        const google_user = ticket.getPayload();
        const user = await User.findOne({ email: google_user.email });

        if (!user) {
            return res.status(404).json({ message: 'User not found. Please register first.' });
        }

        user.googleId = google_user.sub;
        user.isGoogleUser = true;
        user.linkedAccounts = { google: true, email: user.password ? true : false };
        await user.save();
        const token = jwt.sign({ user_id: user._id }, JWT_SECRET, { expiresIn: '7d' });
        res.json({ message: 'Google login successful', token, user: { id: user._id, name: user.name, email: user.email }, accountLinked: true });

    } catch (error) {
        console.error('Error during Google login', error);
        res.status(500).json({ message: 'Server Error' });
    }
});

router.post('/admin/google-login', async (req, res) => {
    try {
        const { credential } = req.body;
        const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
        const ticket = await client.verifyIdToken({ idToken: credential, audience: process.env.GOOGLE_CLIENT_ID });
        const google_user = ticket.getPayload();
        const admin = await Admin.findOne({ email: google_user.email });

        if (!admin) {
            return res.status(404).json({ message: 'Admin not found. Please register first.' });
        }

        admin.googleId = google_user.sub;
        admin.isGoogleUser = true;
        admin.linkedAccounts = { google: true, email: admin.password ? true : false };
        await admin.save();

        const token = jwt.sign({ admin_id: admin._id, role: 'admin' }, JWT_SECRET, { expiresIn: '7d' });
        res.json({ message: 'Google login successful', token, admin: { id: admin._id, name: admin.name, email: admin.email, role: 'admin' }, accountLinked: true });

    } catch (error) {
        console.error('Error during Google login', error);
        res.status(500).json({ message: 'Server Error' });
    }
});

module.exports = router;