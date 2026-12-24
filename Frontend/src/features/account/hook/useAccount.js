import { useDispatch } from "react-redux"
import { setUser } from "../../auth/state/auth.slice"
import * as api from "../service/account.api"

export const useAccount = () => {
    const dispatch = useDispatch()

    // Runs a request. When the sign-in has ended, the protected pages send the user to the login page
    async function send(request) {
        try {
            const data = await request
            if (data.user) dispatch(setUser(data.user))
            return data
        } catch (error) {
            if (error.response?.status === 401) dispatch(setUser(null))
            throw error
        }
    }

    return {
        handleUpdateProfile: (details) => send(api.updateProfile(details)),
        handleResendVerification: () => send(api.resendVerification()),
        handleUploadAvatar: (file) => send(api.uploadAvatar(file)),
        handleRemoveAvatar: () => send(api.removeAvatar()),
        handleGetOrders: () => send(api.getOrders()),
        handleGetAddresses: () => send(api.getAddresses()),
        handleSaveAddress: (id, address) => send(id ? api.updateAddress(id, address) : api.addAddress(address)),
        handleSetDefaultAddress: (id) => send(api.setDefaultAddress(id)),
        handleDeleteAddress: (id) => send(api.deleteAddress(id)),
        handleChangePassword: (passwords) => send(api.changePassword(passwords)),
        handleSignOutOtherDevices: () => send(api.signOutOtherDevices()),
    }
}
