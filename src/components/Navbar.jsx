import { Link, NavLink, useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import Logo, { BRAND } from "./Logo";

export default function Navbar() {
    const navigate = useNavigate();
    const token = localStorage.getItem("atk");
    const userEmail = localStorage.getItem("email");
    const queryClient = useQueryClient();

    const handleLogout = () => {
        localStorage.removeItem("atk");
        localStorage.removeItem("email");
        localStorage.removeItem("activeProject");
        localStorage.removeItem("activeTeam");
        localStorage.removeItem("activeChat");
        queryClient.clear();
        navigate("/signin");
    };

    const getLinkClass = ({ isActive }) =>
        isActive
            ? "text-blue-600 bg-blue-50 font-semibold px-3 py-2 rounded-md transition-colors"
            : "text-gray-600 hover:text-blue-600 font-medium px-3 py-2 rounded-md transition-colors";

    return (
        <nav className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-50">
            <div className="max-w-screen-xl flex items-center justify-between mx-auto p-4">
                
                {/* Logo / Brand */}
                <Link 
                    to={token ? "/home" : "/"} 
                    aria-label={`${BRAND} home`}
                    className="flex items-center opacity-100 hover:opacity-90 transition-opacity"
                >
                    <Logo />
                </Link>

                {/* Navigation Links */}
                <div className="hidden md:flex items-center gap-4" id="navbar-default">
                    {token ? (
                        /* --- LOGGED IN STATE --- */
                        <>
                            <NavLink to="/home" className={getLinkClass}>
                                Home
                            </NavLink>
                            <NavLink to="/kanban" className={getLinkClass}>
                                Kanban
                            </NavLink>
                            <NavLink to="/gantt" className={getLinkClass}>
                                Gantt
                            </NavLink>
                            <NavLink to="/files" className={getLinkClass}>
                                Files
                            </NavLink>

                            <div className="flex items-center gap-3 ml-2 pl-4 border-l border-gray-200">
                                {userEmail && (
                                    <span className="text-sm font-medium text-gray-700 bg-gray-100 px-3 py-1.5 rounded-full">
                                        {userEmail}
                                    </span>
                                )}
                                <button 
                                    onClick={handleLogout} 
                                    className="px-4 py-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 hover:text-red-700 font-medium transition-colors focus:ring-4 focus:ring-red-100"
                                >
                                    Logout
                                </button>
                            </div>
                        </>
                    ) : (
                        /* --- LOGGED OUT STATE --- */
                        <>
                            <Link 
                                to="/signin" 
                                className="text-gray-600 hover:text-blue-600 font-medium px-3 py-2 rounded-md transition-colors"
                            >
                                Sign In
                            </Link>
                            <Link 
                                to="/signup" 
                                className="ml-2 px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 font-medium transition-colors focus:ring-4 focus:ring-blue-300 shadow-sm"
                            >
                                Sign Up
                            </Link>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
}