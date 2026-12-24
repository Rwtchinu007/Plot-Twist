import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const addressSchema = new mongoose.Schema({
    label: String, // "Home", "Work"
    fullname: { type: String, required: true },
    phone: { type: String, required: true },
    line1: { type: String, required: true },
    line2: String,
    city: { type: String, required: true },
    state: { type: String, required: true },
    pincode: { type: String, required: true },
    isDefault: { type: Boolean, default: false }
})

const userSchema = new mongoose.Schema({
    email: { type: String, required: true, unique: true },
    contact: { type: String, required: false },
    password: {
        type: String,
        required: function () {
            return !this.googleId;
        }
    },
    fullname: { type: String, required: true },
    role: {
        type: String,
        enum: [ "buyer", "seller" ],
        default: "buyer"
    },
    googleId: {
        type: String,
    },
    avatar: String, // photo url
    addresses: [ addressSchema ],
    // Saved cards from the shop: "productId" or "productId:Color"
    wishlist: [ String ],
    emailVerified: Boolean, // false for new accounts; missing for accounts from before this existed
    // See token.service.js
    verification: { tokenHash: String, expiresAt: Date, requestedAt: Date },
    passwordReset: { tokenHash: String, expiresAt: Date, requestedAt: Date },
    // Raised to sign out every device: older tokens carry the old number
    tokenVersion: { type: Number, default: 0 },
    // Tokens that were signed out before they expired
    endedSessions: [ { _id: false, tokenId: String, expiresAt: Date } ]
})

userSchema.pre("save", async function () {
    if (!this.password || !this.isModified("password")) return;

    const hash = await bcrypt.hash(this.password, 10);
    this.password = hash;
})


userSchema.methods.comparePassword = async function (password) {
    if (!this.password) return false; // signed up with Google
    return await bcrypt.compare(password, this.password);
}

// What the browser may know about a user
userSchema.methods.toProfile = function () {
    return {
        id: this._id,
        email: this.email,
        contact: this.contact,
        fullname: this.fullname,
        role: this.role,
        avatar: this.avatar,
        emailVerified: Boolean(this.emailVerified),
        hasPassword: Boolean(this.password),
        hasGoogle: Boolean(this.googleId)
    }
}


const userModel = mongoose.model('user', userSchema);

export default userModel;
