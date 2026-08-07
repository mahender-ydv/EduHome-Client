import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";

const Layout = () => (
  <div className="min-h-screen flex flex-col bg-gray-50">
    <Navbar />
    <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-6">
      <Outlet />
    </main>
    <footer className="text-center text-xs text-gray-400 py-4 border-t">
      EduHome (Light MERN Edition) &mdash; Demo project
    </footer>
  </div>
);

export default Layout;
