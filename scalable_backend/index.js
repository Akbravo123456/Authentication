const express=require('express');
const app=express();
const mongoose=require('mongoose');
const cors=require('cors');
const http=require('http');
const server=http.createServer(app);
require('dotenv').config();

const PORT = process.env.PORT;
app.use(cors({
    origin:['http://localhost:5173'],
    credentials:true
}));

app.use(express.json());

mongoose.connect(process.env.MONGO_URI).then(() => console.log("Connected to MongoDB")).catch((err) => console.log("MongoDB connection error:", err));

const register_route=require('./routes/register');
const login_route=require('./routes/login');
const superadmin_route = require('./routes/superadmin');

app.use('/api/registration',register_route);
app.use('/api/login',login_route);
app.use('/api/superadmin',superadmin_route);

server.listen(PORT,()=>{
    console.log(`Server is running on port ${PORT}`);
});