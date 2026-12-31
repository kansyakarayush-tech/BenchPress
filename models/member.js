const mongoose = require("mongoose");

const memberSchema = new mongoose.Schema({

    fullName: {
        type: String,
        required: true,
        trim: true
    },

    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true
    },

    phone: {
        type: String,
        required: true
    },

    tier: {
        type: String,
        enum: ["Normal", "Pro", "Premium"],
        required: true
    },

    joiningDate: {
        type: Date,
        default: Date.now
    },

    renewalDate: {
        type: Date,
        required: true
    },

    monthlyFee: {
        type: Number,
        required: true,
        min: 0
    }

}, { timestamps: true });

const Member = mongoose.model("Member", memberSchema);

module.exports = Member;