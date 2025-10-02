const { createClient } = require("redis");

const redisClient=createClient();
redisClient.on("error",(error)=>{
    console.error("Redis Client Error",error);
});

(async()=>{
    try{
        await redisClient.connect();
        console.log("Connected to Redis");
    }catch(err){
        console.error("Redis Connection Error",err);
    }
})();

module.exports = redisClient;