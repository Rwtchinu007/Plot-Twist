import { lazy } from "react";

// The shop pages are in the first download. These are fetched when someone opens them
export const Register = lazy(() => import("../features/auth/pages/Register"));
export const Login = lazy(() => import("../features/auth/pages/Login"));
export const CreateProduct = lazy(() => import("../features/products/pages/CreateProduct"));
export const Dashboard = lazy(() => import("../features/products/pages/Dashboard"));
export const SellerProductDetails = lazy(() => import("../features/products/pages/SellerProductDetails"));
export const Cart = lazy(() => import("../features/cart/pages/Cart"));
export const Info = lazy(() => import("../features/Shared/pages/Info"));
export const OrderSuccess = lazy(() => import("../features/cart/pages/OrderSuccess"));
export const AccountLayout = lazy(() => import("../features/account/pages/AccountLayout"));
export const PersonalDetails = lazy(() => import("../features/account/pages/PersonalDetails"));
export const Orders = lazy(() => import("../features/account/pages/Orders"));
export const OrderDetail = lazy(() => import("../features/account/pages/OrderDetail"));
export const SavedPieces = lazy(() => import("../features/account/pages/SavedPieces"));
export const Addresses = lazy(() => import("../features/account/pages/Addresses"));
export const Security = lazy(() => import("../features/account/pages/Security"));
export const VerifyEmail = lazy(() => import("../features/auth/pages/VerifyEmail"));
export const ForgotPassword = lazy(() => import("../features/auth/pages/ForgotPassword"));
export const ResetPassword = lazy(() => import("../features/auth/pages/ResetPassword"));
