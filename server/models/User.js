const mongoose = require ("mongoose");

const userSchema = mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
    },
    password: {
        type: String,
        required: true,
        unique: true
    }
    role: {
            type: String,
            enum: ["customer", "admin"],
            default: "customer"
        }
}, {timestamps: true})




module.exports =  mongoose.model('User', userSchema);