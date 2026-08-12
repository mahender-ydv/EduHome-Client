import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/", { replace: true });
  };

  return (
    <header className="bg-[#2b1f6b] text-white sticky top-0 z-20 shadow-md">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        {/* <Link to="/" className="text-xl font-bold tracking-tight flex">
          Edu<span className="text-orange-400">Home</span>
        </Link> */}
        <Link
          to="/"
          className="flex items-center gap-2 group"
          aria-label="EduHome Home"
        >
          <img
            src="/eduhome.png"
            alt="EduHome"
            className="w-10 h-10 object-contain transition-transform duration-200 group-hover:scale-105"
          />

          <span className="text-2xl font-extrabold tracking-tight leading-none">
            <span className="text-white">Edu</span>
            <span className="text-orange-400">Home</span>
          </span>
        </Link>

        <nav className="flex items-center gap-4 text-sm">
          <Link to="/" className="hover:text-orange-300">
            Courses
          </Link>
          <Link to="/schools" className="hover:text-orange-300">
            Schools
          </Link>

          {!user && (
            <>
              <Link to="/list-your-school" className="hover:text-orange-300">
                List Your School
              </Link>
              <Link to="/login" className="hover:text-orange-300">
                Login
              </Link>
              <Link
                to="/register"
                className="bg-orange-500 hover:bg-orange-600 px-3 py-1.5 rounded-full font-semibold"
              >
                Sign Up
              </Link>
            </>
          )}

          {user && user.role === "student" && (
            <>
              <Link to="/dashboard" className="hover:text-orange-300">
                My Dashboard
              </Link>
              <Link to="/account" className="hover:text-orange-300">
                Account
              </Link>
              <span className="text-purple-200">Hi, {user.name.split(" ")[0]}</span>
              <button
                onClick={handleLogout}
                className="border border-white/40 hover:bg-white/10 px-3 py-1.5 rounded-full"
              >
                Logout
              </button>
            </>
          )}

          {user && user.role === "admin" && (
            <>
              <Link to="/admin" className="hover:text-orange-300">
                Admin Panel
              </Link>
              <Link to="/account" className="hover:text-orange-300">
                Account
              </Link>
              <span className="text-purple-200">{user.name}</span>
              <button
                onClick={handleLogout}
                className="border border-white/40 hover:bg-white/10 px-3 py-1.5 rounded-full"
              >
                Logout
              </button>
            </>
          )}

          {user && user.role === "super_admin" && (
            <>
              <Link to="/super-admin" className="hover:text-orange-300">
                Platform Admin
              </Link>
              <Link to="/account" className="hover:text-orange-300">
                Account
              </Link>
              <span className="text-purple-200">{user.name}</span>
              <button
                onClick={handleLogout}
                className="border border-white/40 hover:bg-white/10 px-3 py-1.5 rounded-full"
              >
                Logout
              </button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
