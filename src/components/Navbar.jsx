import { Link, useNavigate } from "react-router-dom";
import { useQueryClient } from '@tanstack/react-query';
import { NavLink } from 'react-router-dom'


export default function Navbar() {
    const navigate = useNavigate();
    const token = localStorage.getItem("atk");
    const queryClient = useQueryClient();
    const handleLogout = () => {
        localStorage.removeItem("atk");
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
                    className="text-2xl font-extrabold text-blue-600 tracking-tight hover:text-blue-700 transition-colors"
                >
                    Productivity Suite
                </Link>

                {/* Navigation Links */}
                <div className="hidden md:flex items-center gap-4" id="navbar-default">
                    {token ? (
                        /* --- LOGGED IN STATE --- */
                        <>
                            <NavLink 
                                to="/home" 
                                className={getLinkClass}
                            >
                                Dashboard
                            </NavLink>
                            {/* <NavLink 
                                to="/projects" 
                                className={getLinkClass}
                            >
                                Projects
                            </NavLink> */}
                            <NavLink 
                                to="/kanban" 
                                className={getLinkClass}
                            >
                                Kanban
                            </NavLink>
                            <NavLink
                                to="/gantt" 
                                className={getLinkClass}
                            >
                                Gantt
                            </NavLink>
                            <NavLink
                                to="/files" 
                                className={getLinkClass}
                            >
                                Files
                            </NavLink>
                            <button 
                                onClick={handleLogout} 
                                className="ml-2 px-4 py-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 hover:text-red-700 font-medium transition-colors focus:ring-4 focus:ring-red-100"
                            >
                                Logout
                            </button>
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