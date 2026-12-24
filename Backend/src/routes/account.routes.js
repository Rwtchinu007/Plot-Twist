import { Router } from "express";
import { authenticateUser } from "../middlewares/auth.middleware.js";
import { limitPasswordReset } from "../middlewares/rateLimit.middleware.js";
import { uploadPhoto } from "../middlewares/upload.middleware.js";
import { validateAddress, validateAddressId, validatePassword, validateProfile, validateWishlist } from "../validator/account.validator.js";
import {
    addAddress, addToWishlist, changePassword, deleteAddress, getAddresses, getOrders, getWishlist,
    removeAvatar, removeFromWishlist, resendVerification, setDefaultAddress, signOutOtherDevices, updateAddress, updateAvatar, updateProfile
} from "../controllers/account.controller.js";

const router = Router();

// Everything under /api/account belongs to the signed-in user, buyer or seller
router.use(authenticateUser)

router.patch("/profile", validateProfile, updateProfile)
router.post("/email/verification", limitPasswordReset, resendVerification)
router.put("/avatar", uploadPhoto("avatar"), updateAvatar)
router.delete("/avatar", removeAvatar)

router.get("/orders", getOrders)

router.get("/wishlist", getWishlist)
router.post("/wishlist", validateWishlist, addToWishlist)
router.delete("/wishlist/:cardId", removeFromWishlist)

router.get("/addresses", getAddresses)
router.post("/addresses", validateAddress, addAddress)
router.put("/addresses/:addressId", validateAddressId, validateAddress, updateAddress)
router.patch("/addresses/:addressId/default", validateAddressId, setDefaultAddress)
router.delete("/addresses/:addressId", validateAddressId, deleteAddress)

router.put("/password", validatePassword, changePassword)
router.post("/sessions/end-others", signOutOtherDevices)

export default router;
