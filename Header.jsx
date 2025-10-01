// src/components/Header.jsx
import React, { useState } from "react";
import { CgAdd } from "react-icons/cg";
import { FiBell, FiMail, FiUser, FiSun, FiSearch, FiBox, FiHome, FiUsers } from "react-icons/fi";
import { SlCalender } from "react-icons/sl";
import { HiOutlineDuplicate } from "react-icons/hi";
import { Link, useNavigate } from "react-router-dom";
import { useUser } from "../context/userContext";

const Header = () => {
  const { setUser, setIsLogin } = useUser();
  const navigate = useNavigate();

  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [showQuickCreate, setShowQuickCreate] = useState(false);

  // ✅ Added icons for each quick creation option
  const quickCreateOptions = [
    { label: "Bookings", path: "/bookings", icon: <SlCalender /> },
    { label: "Instructor", path: "/instructor", icon: <FiUser /> },
    { label: "Duplicate Card", path: "/duplicates-cards", icon: <HiOutlineDuplicate /> },
    { label: "Inventory", path: "/inventory", icon: <FiBox /> },
    { label: "Center", path: "/centers", icon: <FiHome /> },
    { label: "Customer", path: "/customers", icon: <FiUsers /> },
  ];

  const handleLogout = () => {
    localStorage.removeItem("token");
    setUser(null);
    setIsLogin(false);
    navigate("/");
  };

  return (
    <header className="flex justify-between items-center px-6 py-2 bg-white border-b border-gray-200">
      {/* Search Bar + Quick Create */}
      <div className="flex items-center gap-3 relative">
        {/* Search Input */}
        <div className="relative">
          <span className="absolute inset-y-0 left-3 flex items-center text-[#D5B138] text-lg ">
            <FiSearch />
          </span>
          <input
            type="text"
            placeholder="Search..."
            className="w-64 pl-10 pr-4 py-2 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-[#D5B138] "
          />
        </div>

        {/* Quick Create Button */}
        <div className="relative">
          <button
            onClick={() => setShowQuickCreate(!showQuickCreate)}
            className="bg-[#d5b038] text-white flex items-center justify-center w-10 h-10 rounded-full shadow-md"
          >
            <CgAdd size={20} />
          </button>

          {showQuickCreate && (
            <div className="absolute right-0 mt-2 w-56 bg-white shadow-lg border border-gray-200 rounded-md z-50">
              {quickCreateOptions.map((item, index) => (
                <button
                  key={index}
                  onClick={() => {
                    navigate(item.path);
                    setShowQuickCreate(false);
                  }}
                  className="flex items-center gap-3 w-full text-left px-4 py-2 hover:bg-gray-100 text-gray-500 transition duration-200"
                >
                  <span className="bg-white text-black p-3 rounded-full hover:bg-[#D5B138] transition duration-300">{item.icon}</span>
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Right Side Icons */}
      <div className="flex items-center gap-3 text-[#D5B138] text-xl">
        {/* Theme toggle */}
        <button
          title="Toggle theme"
          className="bg-white text-black p-3 rounded-full hover:bg-[#D5B138] transition duration-300"
        >
          <FiSun />
        </button>

        {/* Email */}
        <button
          title="Email"
          className="bg-white text-black p-3 rounded-full hover:bg-[#D5B138] transition duration-300"
        >
          <FiMail />
        </button>

        {/* Notifications */}
        <button
          title="Notifications"
          className="bg-white text-black p-3 rounded-full hover:bg-[#D5B138] transition duration-300"
        >
          <FiBell />
        </button>

        {/* Profile */}
        <div className="relative">
          <button
            title="Profile"
            onClick={() => setShowProfileDropdown(!showProfileDropdown)}
            className="bg-white text-black p-3 rounded-full hover:bg-[#D5B138] transition duration-300"
          >
            <FiUser />
          </button>

          {showProfileDropdown && (
            <div className="absolute right-0 mt-2 w-32 border border-gray-200 rounded bg-white p-2 shadow-lg">
              <Link
                to="/profile"
                className="block px-2 py-1 text-sm hover:text-[#D5B138]"
              >
                My Profile
              </Link>
              <button
                onClick={handleLogout}
                className="block w-full text-left px-2 py-1 text-sm hover:text-[#D5B138]"
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;