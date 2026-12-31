const express = require("express");
require("dotenv").config();
const app = express();
app.set("view engine","ejs");
const path = require("path");
const ejsMate = require("ejs-mate");
app.use(express.static(path.join(__dirname, "public")));
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({extended:true}));
app.use(express.json());
app.engine("ejs", ejsMate);
const mongoose = require("mongoose");
const MONGO_URL = "mongodb://localhost:27017/benchpress";
const Member = require("./models/member");

async function main(){
    await mongoose.connect(MONGO_URL);
}

main().then(()=>{
    console.log("connected to db");
}).catch((err)=>{
    console.log(err);
});

app.get("/gym", (req, res) => {
    res.render("dashboard/index.ejs");
});

app.get("/gym/members",async (req,res)=>{
    let members = await Member.find({});
    res.render("members/member",{members});
});

app.get("/gym/members/new",(req,res)=>{
    res.render("members/new");
});

app.post("/gym/members",async (req,res)=>{
    const newMember = new Member(req.body);
    await newMember.save();
    res.redirect("/gym/members");
})




const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
