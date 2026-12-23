import { createBrowserRouter } from "react-router";
import Register from "../features/auth/pages/Register";
import Login from "../features/auth/pages/Login";
import CreateProduct from "../features/products/pages/CreateProduct";
import Dashboard from "../features/products/pages/Dashboard";
import Protected from "../features/auth/components/Protected";
import Home from "../features/products/pages/Home";
import ProductDetail from "../features/products/pages/ProductDetail";
import SellerProductDetails from "../features/products/pages/SellerProductDetails";
import Cart from "../features/cart/pages/Cart";
import AppLayout from "./AppLayout";
import Collections from "../features/products/pages/Collections";
import Info from "../features/Shared/pages/Info";
import Wishlist from "../features/products/pages/Wishlist";
import OrderSuccess from "../features/cart/pages/OrderSuccess";

export const routes = createBrowserRouter([

    {
        path: "/register",
        element: <Register />,
    },
    {
        path: "/login",
        element: <Login />,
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
                element: <OrderSuccess />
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
            }
        ]
    }


])