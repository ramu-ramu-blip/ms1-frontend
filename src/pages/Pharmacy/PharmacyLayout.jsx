import React, { useState, useEffect } from "react";
import { useNavigate, Outlet, NavLink } from "react-router-dom";
import { logoutUser, getActiveUser } from "../../api/authservices/authservice";
import Sidebar from "../../components/slidebar/Sidebar";
import { Menu, Sun, Moon } from "lucide-react";
import NotificationBell from "../../components/NotificationBell";
import { getInitials, getColor } from "../../utils/avatarUtils";

const PharmacyLayout = () => {
    const navigate = useNavigate();
    const [activeUser, setActiveUser] = useState(getActiveUser() || { name: "Pharmacy", role: "pharmacymanager" });
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [theme, setTheme] = useState(localStorage.getItem("theme") || "light");

    const handleLogout = async () => {
        const currentUser = getActiveUser();
        await logoutUser(currentUser ? currentUser.id : null);
        navigate("/login");
    };

    // Toggle Theme
    const toggleTheme = () => {
        const newTheme = theme === "light" ? "dark" : "light";
        setTheme(newTheme);
        localStorage.setItem("theme", newTheme);
        if (newTheme === "dark") {
            document.documentElement.setAttribute("data-theme", "dark");
            document.documentElement.classList.add("dark");
        } else {
            document.documentElement.removeAttribute("data-theme");
            document.documentElement.classList.remove("dark");
        }
        window.dispatchEvent(new Event("themeChange"));
    };

    const pharmacyMenu = [
        { icon: "/dashboard.png", label: "Dashboard", path: "/pharmacy" },
        { icon: "/assets/app.png", label: "Products", path: "/pharmacy/products" },
        { icon: "/assets/user.png", label: "Suppliers", path: "/pharmacy/suppliers" },
        { icon: "/assets/biiling.png", label: "Pharmacy Billing", path: "/pharmacy/billing/create" },
        { icon: "/assets/biiling.png", label: "Invoices", path: "/pharmacy/invoices" },
        { icon: "/assets/app.png", label: "Reports", path: "/pharmacy/reports" },
    ];

    const sidebarTheme = {
        sidebarBg: "bg-white",
        navBg: "bg-white",
        pageBg: "bg-[#f5f7fa]",
        border: "border-gray-200",
        activeBg: "bg-green-100 text-green-700", // Green for pharmacy
        hoverBg: "hover:bg-gray-100 hover:text-black",
    };

    return (
        <div className="min-h-screen w-full bg-[var(--bg-color)] text-[var(--text-color)]">
            {/* Sidebar */}
            <Sidebar
                menu={pharmacyMenu}
                user={activeUser}
                theme={sidebarTheme}
                onLogout={handleLogout}
                isOpen={isSidebarOpen}
                onClose={() => setIsSidebarOpen(false)}
            />

            {/* Fixed Navbar */}
            <div className="fixed top-0 left-0 right-0 h-16 bg-[var(--card-bg)] border-b border-[var(--border-color)] z-30 flex items-center justify-between px-4 lg:px-6 transition-all duration-300">
                {/* Left: Mobile Menu & Title */}
                <NavLink to="/pharmacy">
                    <div className="flex items-center gap-3">
                        <h1 className="text-xl font-bold bg-gradient-to-r from-green-600 to-teal-500 bg-clip-text text-transparent lg:hidden">
                            MScurechain
                        </h1>
                    </div>
                </NavLink>

                {/* Right: Actions */}
                <div className="flex items-center gap-2 sm:gap-4">
                    <button
                        onClick={toggleTheme}
                        className="p-2 rounded-lg  dark:hover:bg-gray-800 transition-colors text-[var(--text-color)]"
                    >
                        {theme === "dark" ? <Sun size={20} /> : <Moon size={20} />}
                    </button>

                    <NotificationBell />

                    <div
                        className="flex items-center gap-3 cursor-pointer pl-2 sm:pl-4 sm:border-l border-[var(--border-color)]"
                        // No profile page edit for now, or maybe just dummy
                        onClick={() => navigate('/pharmacy/profile')}
                    >
                        <div className={`w-9 h-9 rounded-full overflow-hidden border-2 text-[var(--text-color)] ${activeUser.avatar ? 'border-green-500' : 'border-transparent'}`}>
                            {activeUser.avatar && activeUser.avatar !== "/avatar.png" ? (
                                <img src={activeUser.avatar} alt="Profile" className="w-full h-full object-cover" />
                            ) : (
                                <div className={`w-full h-full flex items-center justify-center text-white font-bold text-xs ${getColor(activeUser.name || 'Pharmacy')}`}>
                                    {getInitials(activeUser.name || 'Pharmacy')}
                                </div>
                            )}
                        </div>
                    </div>
                    <button
                        onClick={() => setIsSidebarOpen(true)}
                        className="lg:hidden p-2 dark:hover:bg-gray-800 rounded-lg transition-colors"
                    >
                        <Menu size={24} />
                    </button>
                </div>
            </div>

            {/* Main Content */}
            <div className="lg:ml-54 pt-16 min-h-screen transition-all duration-300">
                <div className="p-4 lg:p-6">
                    <Outlet />
                </div>
            </div>
        </div>
    );
};

export default PharmacyLayout;
