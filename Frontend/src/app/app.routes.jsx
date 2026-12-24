import { createBrowserRouter, Navigate } from "react-router";
import {
    Register, Login, CreateProduct, Dashboard, SellerProductDetails, Cart,
    Info, OrderSuccess, AccountLayout, PersonalDetails, Orders, OrderDetail,
    SavedPieces, Addresses, Security, ForgotPassword, ResetPassword,
    VerifyEmail
} from "./lazyPages";
import Protected from "../features/auth/components/Protected";
import Home from "../features/products/pages/Home";
import ProductDetail from "../features/products/pages/ProductDetail";
import AppLayout from "./AppLayout";
import ErrorPage from "../features/Shared/pages/ErrorPage";
import Collections from "../features/products/pages/Collections";
import Wishlist from "../features/products/pages/Wishlist";


const pages = [

    {
        path: "/register",
        element: <Register />,
    },
    {
        path: "/login",
        element: <Login />,
    },
    {
        path: "/verify-email",
        element: <VerifyEmail />,
    },
    {
        path: "/forgot-password",
        element: <ForgotPassword />,
    },
    {
        path: "/reset-password",
        element: <ResetPassword />,
    },
    {
        element: <AppLayout />,
        children: [
            {
                path: "/",
                element: <Home view="home" />,
            },
            {
                path: "/shop",
                element: <Home />,
            },
            {
                path: "/women",
                element: <Home key="women" gender="Women" />,
            },
            {
                path: "/men",
                element: <Home key="men" gender="Men" />,
            },
            {
                path: "/new-arrivals",
                element: <Home view="new" />,
            },
            {
                path: "/bestsellers",
                element: <Home view="bestsellers" />,
            },
            {
                path: "/collections",
                element: <Collections />,
            },
            {
                path: "/info/:page",
                element: <Info />,
            },
            {
                path: "/wishlist",
                element: <Wishlist />,
            },
            {
                path: "/product/:productId",
                element: <ProductDetail />
            },
            {
                path: "/cart",
                element: <Protected> <Cart /></Protected>
            },
            {
                path: "/order-success",
                element: <Protected><OrderSuccess /></Protected>
            },
            {
                path: "/account",
                element: <Protected><AccountLayout /></Protected>,
                children: [
                    { index: true, element: <PersonalDetails /> },
                    { path: "orders", element: <Orders /> },
                    { path: "orders/:orderId", element: <OrderDetail /> },
                    { path: "wishlist", element: <SavedPieces /> },
                    { path: "addresses", element: <Addresses /> },
                    { path: "security", element: <Security /> },
                ]
            },
            {
                path: "/seller",
                children: [
                    {
                        path: "/seller/create-product",

                        element: <Protected role="seller" >
                            <CreateProduct />
                        </Protected>
                    },
                    {
                        path: "/seller/dashboard",
                        element: <Protected role="seller" >
                            <Dashboard />
                        </Protected>
                    },
                    {
                        path: "/seller/product/:productId",
                        element: <Protected role="seller" >
                            <SellerProductDetails />
                        </Protected>
                    }
                ]
            },
            {
                // Addresses that don't exist lead to the home page
                path: "*",
                element: <Navigate to="/" replace />
            }
        ]
    }
]

export const routes = createBrowserRouter([ { errorElement: <ErrorPage />, children: pages } ])
