const mongoose = require("mongoose");
const initdata = require("./data.js");
const Member = require("../models/member");
const MONGO_URL = "mongodb://localhost:27017/benchpress";
async function main(){
    await mongoose.connect(MONGO_URL);
}

main().then(()=>{
    console.log("connected to db");
}).catch((err)=>{
    console.log(err);
});

const initDB = async() =>{
  await Member.deleteMany({});
  await Member.insertMany(initdata);
  console.log("data was Intialized");
}

initDB();