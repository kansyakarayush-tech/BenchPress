const express = require("express");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const app = express();
const ejsMate = require("ejs-mate");
const mongoose = require("mongoose");

const MONGO_URL = process.env.MONGO_URL;
const Member = require("./models/member");
const wrapAsync = require("./utils/wrapAsync");
const ExpressError = require("./utils/ExpressError");

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.engine("ejs", ejsMate);

app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Pass current path to all EJS templates for active sidebar highlighting
app.use((req, res, next) => {
    res.locals.currentPath = req.path;
    next();
});

async function main() {
    await mongoose.connect(MONGO_URL);
}

main()
    .then(() => {
        console.log("connected to db");
    })
    .catch((err) => {
        console.log(err);
    });

// Redirect root "/" to "/gym"
app.get("/", (req, res) => {
    res.redirect("/gym");
});

// Dashboard
app.get("/gym", (req, res) => {
    res.render("dashboard/index.ejs", { pageTitle: "Dashboard" });
});

// All Members
app.get("/gym/members", wrapAsync(async (req, res) => {
    let members = await Member.find({});
    res.render("members/member", { members, pageTitle: "Members" });
}));

// Add Member Form
app.get("/gym/members/new", (req, res) => {
    res.render("members/new", { pageTitle: "Add Member" });
});

// Create New Member (using wrapAsync)
app.post("/gym/members", wrapAsync(async (req, res) => {
    const { fullName, email, phone, tier, joiningDate, renewalDate } = req.body;

    if (!fullName || !email || !phone || !tier || !joiningDate || !renewalDate) {
        throw new ExpressError(400, "All required fields must be filled out before saving.");
    }

    if (new Date(renewalDate) < new Date(joiningDate)) {
        throw new ExpressError(400, "Next renewal date cannot be earlier than the joining date.");
    }

    const planFees = {
        Normal: 1000,
        Pro: 2000,
        Premium: 3500
    };

    const newMember = new Member({
        fullName,
        email,
        phone,
        tier,
        joiningDate,
        renewalDate,
        monthlyFee: planFees[tier] || 1000
    });

    await newMember.save();
    res.redirect("/gym/members");
}));

const methodOverride = require("method-override");
app.use(methodOverride("_method"));

// Edit Member Form
app.get("/gym/members/:id/edit", wrapAsync(async (req, res) => {
    const { id } = req.params;
    const member = await Member.findById(id);
    if (!member) {
        throw new ExpressError(404, "Member not found.");
    }
    res.render("members/edit", { member, pageTitle: "Edit Member" });
}));

// Update Member
// Update Member (Server-Side Validation + wrapAsync)
app.put("/gym/members/:id", wrapAsync(async (req, res) => {
    const { id } = req.params;
    const { fullName, email, phone, tier, joiningDate, renewalDate } = req.body;

    if (!fullName || !fullName.trim() || !email || !phone || !tier || !joiningDate || !renewalDate) {
        throw new ExpressError(400, "All required fields must be filled out.");
    }

    if (!/^[0-9]{10}$/.test(phone.trim())) {
        throw new ExpressError(400, "Please enter a valid 10-digit mobile number.");
    }

    if (new Date(renewalDate) < new Date(joiningDate)) {
        throw new ExpressError(400, "Next renewal date cannot be earlier than the joining date.");
    }

    const planFees = {
        Normal: 1000,
        Pro: 2000,
        Premium: 3500
    };

    const updatedMember = await Member.findByIdAndUpdate(
        id,
        {
            fullName: fullName.trim(),
            email: email.trim(),
            phone: phone.trim(),
            tier,
            joiningDate,
            renewalDate,
            monthlyFee: planFees[tier] || 1000
        },
        { runValidators: true, new: true }
    );

    if (!updatedMember) {
        throw new ExpressError(404, "Member not found.");
    }

    res.redirect("/gym/members");
}));

// Delete Member
app.delete("/gym/members/:id", wrapAsync(async (req, res) => {
    const { id } = req.params;
    await Member.findByIdAndDelete(id);
    res.redirect("/gym/members");
}));


// Central Error Handling Middleware
app.use((err, req, res, next) => {
    const { statusCode = 500, message = "Something went wrong!" } = err;
    const view = req.method === "PUT" ? "members/edit" : "members/new";
    res.status(statusCode).render(view, {
        pageTitle: req.method === "PUT" ? "Edit Member" : "Add Member",
        member: { _id: req.params.id, ...req.body },
        errorMsg: message,
        oldInput: req.body
    });
});


const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
