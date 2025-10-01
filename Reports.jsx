import React from 'react'
import { useNavigate } from "react-router-dom";
import { MdOutlineHome } from "react-icons/md";
import robot404 from "../assets/images/404oops.jpg";

function Reports()  {
  const navigate = useNavigate();

  const handleBackToHome = () => {
    navigate("/dashboard"); // Change path if different
  };

  return (
    <div className=''>
      <div className="flex flex-col items-center justify-center text-center bg-white rounded border border-gray-200">
      
      {/* Image */}
      <img src={robot404} alt="404" className="w-80 mb-4" />

      {/* Title */}
      <h1 className="text-5xl font-bold text-yellow-500 mb-2">404</h1>
      <h2 className="text-2xl font-semibold mb-4">Page Not Found</h2>

      {/* Description */}
      <p className="text-gray-600 mb-8 max-w-md">
        The page you are looking for might have been removed, had its name changed, or is temporarily unavailable.
      </p>

      {/* Back to Home Button */}
      <button
        onClick={handleBackToHome}
        className="flex items-center gap-2 px-5 py-2 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg shadow-md"
      >
        <MdOutlineHome className="text-lg" />
        <span>Back to Home</span>
      </button>
      </div>
    </div>
  );
}
export default Reports