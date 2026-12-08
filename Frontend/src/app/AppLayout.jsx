import { Outlet, ScrollRestoration } from "react-router";
import ToastViewport from "./ToastViewport";

// Wraps every route so navigation always starts at the top of the page
const RootLayout = () => (
  <>
    <ScrollRestoration />
    <Outlet />
    <ToastViewport />
  </>
);

export default RootLayout;
