import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import InterscafeLogo from "../assets/images/interscafe-logo.png";

import {
  HiOutlineHome,
  HiOutlineOfficeBuilding,
  HiOutlineDuplicate,
} from "react-icons/hi";
import {
  FiUsers,
  FiFileText,
  FiSettings,
  FiShoppingCart,
  FiBarChart2,
  FiAward,
} from "react-icons/fi";
import { RiBookletLine, RiUserStarLine } from "react-icons/ri";
import { BiCubeAlt } from "react-icons/bi";
import { IoIosArrowDown, IoIosArrowUp, IoIosContact } from "react-icons/io";
import { IoChatboxEllipsesOutline, IoDocumentTextOutline, IoPieChartSharp } from "react-icons/io5";
import { MdOutlineEmail, MdOutlineInventory2 } from "react-icons/md";
import { SlCalender } from "react-icons/sl";
import { AiOutlinePieChart } from "react-icons/ai";
import { PiShoppingBagOpenLight } from "react-icons/pi";
import { useLogo } from "../context/logoContext";
import axios from "axios";


const Sidebar = () => {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const { logo } = useLogo();


  return (
    <div className="w-[260px] h-screen overflow-y-auto scrollbar-hide border border-b border-gray-200">
      <div className="w-full h-[90px] sticky top-0 left-0 bg-white mb-2">
        <div className="w-4/5 h-full ">
          <img src={`http://localhost:5000/${logo}`} alt="Logo" className="h-full py-3 px-5 object-contain box-border" onError={(e) => {
            e.target.onerror = null; // prevent infinite loop
            e.target.src = InterscafeLogo; // fallback logo
          }} />
        </div>
      </div>

      <ul className="container grid grid-cols-1 gap-1 transition-all duration-300 ease-in-out pt-1">
        {/* Menu Items */}
        <SidebarItem icon={<HiOutlineHome />} to="/dashboard" label="Home" />
        <SidebarItem icon={<FiFileText />} to="/eligibility-form" label="Eligibility Forms" />
        <SidebarItem icon={<FiShoppingCart />} to="/orders" label="Orders" />
        <SidebarItem icon={<SlCalender />} to="/bookings" label="Bookings" />
        <SidebarItem icon={<HiOutlineOfficeBuilding />} to="/centers" label="Center" />
        <SidebarItem icon={<FiUsers />} to="/customers" label="Customers" />
        <SidebarItem icon={<PiShoppingBagOpenLight />} to="/deliveries" label="Deliveries" />
        <SidebarItem icon={<IoChatboxEllipsesOutline />} to="/chat" label="Chat" />
        <SidebarItem icon={<IoIosContact />} to="/instructor" label="Instructor" />
        <SidebarItem icon={<MdOutlineEmail />} to="/email" label="Email" />
        <SidebarItem icon={<RiUserStarLine />} to="/delegates" label="Delegates" />
        <SidebarItem icon={<MdOutlineInventory2 />} to="/inventory" label="Inventory" />
        <SidebarItem icon={<FiAward />} to="/certificates" label="Certificates" />
        <SidebarItem icon={<IoDocumentTextOutline />} to="/ducuments" label="Documents" />
        <SidebarItem icon={<HiOutlineDuplicate />} to="/duplicates-cards" label="Duplicate Cards" />
        <SidebarItem icon={<AiOutlinePieChart />} to="/reports" label="Reports" />

        {/* Settings Toggle */}
        <li
          className="group p-2 rounded hover:bg-[#d5b038] transition-all duration-300 ease-in-out cursor-pointer"
          onClick={() => setOpen(!open)}
        >
          <div className="flex items-center">
            <FiSettings className="mr-3 text-gray-600 group-hover:text-white text-[22px] transition-all duration-300 ease-in-out" />
            <span className="font-sm text-gray-600 group-hover:text-white group-hover:underline transition-all duration-300 ease-in-out">
              Settings
            </span>
            {open ? (
              <IoIosArrowUp className="ml-auto text-gray-600 group-hover:text-white text-2xl transition-all duration-300 ease-in-out" />
            ) : (
              <IoIosArrowDown className="ml-auto text-gray-600 group-hover:text-white text-2xl transition-all duration-300 ease-in-out" />
            )}
          </div>
        </li>

        {/* Settings Sub-items */}
        {open && (
          <>
            {[
              ["Company Settings", "/settings/company-settings"],
              ["Users & Roles", "/settings/usersrole-settings"],
              ["Course Settings", "/settings/course-settings"],
              ["Currency Settings", "/settings/currency-settings"],
              ["Email Settings", "/settings/email-settings"],
              ["Certificates Settings", "/settings/certificates-settings"],
              ["Chat Settings", "/settings/chat-settings"],
              ["Import & Export", "/settings/importexport-settings"],
              ["System Backup", "/settings/system-settings"],
            ].map(([label, path]) => (
              <li
                key={path}
                className="group p-1 pl-2 rounded hover:bg-gray-100 transition-all duration-300 ease-in-out w-4/5 ml-auto"
              >
                <Link
                  to={path}
                  className="text-sm text-gray-600 group-hover:text-[#D5B138] group-hover:underline transition-all duration-300 ease-in-out"
                >
                  {label}
                </Link>
              </li>
            ))}
          </>
        )}
      </ul>
    </div>
  );
};

// SidebarItem reusable component
const SidebarItem = ({ icon, to, label }) => (
  <li className="group p-2 rounded hover:bg-[#D5B138] transition-all duration-300 ease-in-out">
    <div className="flex items-center">
      <span className="mr-3 text-gray-600 text-[22px] group-hover:text-white transition-all duration-300 ease-in-out">
        {icon}
      </span>
      <Link
        to={to}
        className="font-sm text-gray-600 group-hover:text-white group-hover:underline transition-all duration-300 ease-in-out"
      >
        {label}
      </Link>
    </div>
  </li>
);

export default Sidebar;
