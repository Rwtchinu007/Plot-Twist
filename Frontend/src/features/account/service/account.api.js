import axios from "axios";

const accountApiInstance = axios.create({
    baseURL: "/api/account",
    withCredentials: true,
})

const getData = (request) => request.then(response => response.data)

export const updateProfile = (details) => getData(accountApiInstance.patch("/profile", details))

export const resendVerification = () => getData(accountApiInstance.post("/email/verification"))

export const uploadAvatar = (file) => {
    const formData = new FormData()
    formData.append("avatar", file)
    return getData(accountApiInstance.put("/avatar", formData))
}

export const removeAvatar = () => getData(accountApiInstance.delete("/avatar"))

export const getOrders = () => getData(accountApiInstance.get("/orders"))

export const getWishlist = () => getData(accountApiInstance.get("/wishlist"))
export const addToWishlist = (ids) => getData(accountApiInstance.post("/wishlist", { ids }))
export const removeFromWishlist = (id) => getData(accountApiInstance.delete(`/wishlist/${encodeURIComponent(id)}`))

export const getAddresses = () => getData(accountApiInstance.get("/addresses"))
export const addAddress = (address) => getData(accountApiInstance.post("/addresses", address))
export const updateAddress = (id, address) => getData(accountApiInstance.put(`/addresses/${id}`, address))
export const setDefaultAddress = (id) => getData(accountApiInstance.patch(`/addresses/${id}/default`))
export const deleteAddress = (id) => getData(accountApiInstance.delete(`/addresses/${id}`))

export const changePassword = (passwords) => getData(accountApiInstance.put("/password", passwords))
export const signOutOtherDevices = () => getData(accountApiInstance.post("/sessions/end-others"))
