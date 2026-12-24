import { Heart, LayoutGrid, MapPin, Package, ShieldCheck, User } from 'lucide-react'

const sellerLink = { label: 'Seller Dashboard', to: '/seller/dashboard', icon: LayoutGrid }

// The short list in the navbar menu
export const getMenuLinks = (user) => [
    { label: 'My Profile', to: '/account', icon: User },
    { label: 'My Orders', to: '/account/orders', icon: Package },
    ...(user.role === 'seller' ? [ sellerLink ] : []),
]

// The full list on the account pages
export const getAccountLinks = (user) => [
    { label: 'Personal Details', to: '/account', icon: User, end: true },
    { label: 'My Orders', to: '/account/orders', icon: Package },
    { label: 'Wishlist', to: '/account/wishlist', icon: Heart },
    { label: 'Saved Addresses', to: '/account/addresses', icon: MapPin },
    { label: 'Account Security', to: '/account/security', icon: ShieldCheck },
    ...(user.role === 'seller' ? [ sellerLink ] : []),
]
