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


app.get("/", (req, res) => {
    res.render("dashboard/index.ejs");
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
