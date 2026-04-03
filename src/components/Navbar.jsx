import { Link, useNavigate } from "react-router-dom";

export default function Navbar() {
    const navigate = useNavigate();
    const token = localStorage.getItem("atk");

    const handleLogout = () => {
        localStorage.removeItem("atk");
        navigate("/signin");
    };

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
                            <Link 
                                to="/home" 
                                className="text-gray-600 hover:text-blue-600 font-medium px-3 py-2 rounded-md transition-colors"
                            >
                                Dashboard
                            </Link>
                            <Link 
                                to="/projects" 
                                className="text-gray-600 hover:text-blue-600 font-medium px-3 py-2 rounded-md transition-colors"
                            >
                                Projects
                            </Link>
                            <Link 
                                to="/kanban" 
                                className="text-gray-600 hover:text-blue-600 font-medium px-3 py-2 rounded-md transition-colors"
                            >
                                Kanban
                            </Link>
                            <Link 
                                to="/gantt" 
                                className="text-gray-600 hover:text-blue-600 font-medium px-3 py-2 rounded-md transition-colors"
                            >
                                Gantt
                            </Link>
                            <Link 
                                to="/files" 
                                className="text-gray-600 hover:text-blue-600 font-medium px-3 py-2 rounded-md transition-colors"
                            >
                                Files
                            </Link>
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