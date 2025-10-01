import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const CompanyForm = ({ companyId = null, initialData = null, onSubmitSuccess }) => {
  const [formData, setFormData] = useState({
    company_name: "",
    email: "",
    phone_number: "",
    website: "",
    country: "",
    city: "",
    state: "",
    pincode: "",
    address: "",
    status: "active",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  // Pre-fill form when editing
  useEffect(() => {
    if (initialData) {
      setFormData({
        company_name: initialData.company_name || "",
        email: initialData.email || "",
        phone_number: initialData.phone_number || "",
        website: initialData.website || "",
        country: initialData.country || "",
        city: initialData.city || "",
        state: initialData.state || "",
        pincode: initialData.pincode || "",
        address: initialData.address || "",
        status: initialData.status || "active",
      });
    }
  }, [initialData]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleReset = () => {
    setFormData({
      company_name: "",
      email: "",
      phone_number: "",
      website: "",
      country: "",
      city: "",
      state: "",
      pincode: "",
      address: "",
      status: "active",
    });
    setError("");
  };

  const defaultSave = async (data) => {
    try {
      // ✅ Updated URLs to match backend route
      const url = companyId
        ? `http://localhost:5000/api/company/${companyId}`
        : "http://localhost:5000/api/company";

      const method = companyId ? "put" : "post";
      const response = await axios[method](url, data);

      alert(`Company ${companyId ? "updated" : "saved"} successfully!`);

      navigate("/customers")
      console.log(response.data);
    } catch (err) {
      console.error("Default save failed:", err.response || err);
      throw err;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    // Validate required fields
    const requiredFields = {
      company_name: "Company Name",
      email: "Email",
      phone_number: "Phone Number",
      address: "Address",
      city: "City",
      pincode: "Zip / Pincode",
      country: "Country",
    };

    for (let field in requiredFields) {
      if (!formData[field]?.trim()) {
        setError(`${requiredFields[field]} is required`);
        setLoading(false);
        return;
      }
    }

    try {
      // Use parent's onSubmitSuccess if provided, otherwise default save
      if (typeof onSubmitSuccess === "function") {
        await onSubmitSuccess(formData);
      } else {
        await defaultSave(formData);
      }

      if (!companyId) handleReset(); // reset form only for new
    } catch (err) {
      console.error("Error saving company:", err.response || err);
      setError("❌ Failed to save company. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4">
      <h2 className="font-semibold text-[20px] pb-2">
        {companyId ? "Edit Company" : "Add Company"}
      </h2>

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-gray-200 rounded p-6 grid grid-cols-2 gap-4"
      >
        {/* Company Name */}
        <div className="flex flex-col">
          <label className="mb-1 font-medium text-gray-700">Company Name</label>
          <input
            type="text"
            name="company_name"
            placeholder="Enter your company name"
            value={formData.company_name}
            onChange={handleChange}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-[#D5B138] focus:border-[#D5B138] sm:text-sm bg-gray-100"
          />
        </div>

        {/* Email */}
        <div className="flex flex-col">
          <label className="mb-1 font-medium text-gray-700">Email</label>
          <input
            type="email"
            name="email"
            placeholder="Enter your email"
            value={formData.email}
            onChange={handleChange}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-[#D5B138] focus:border-[#D5B138] sm:text-sm bg-gray-100"
          />
        </div>

        {/* Phone Number */}
        <div className="flex flex-col">
          <label className="mb-1 font-medium text-gray-700">Phone Number</label>
          <input
            type="text"
            name="phone_number"
            placeholder="Enter phone number"
            value={formData.phone_number}
            onChange={handleChange}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-[#D5B138] focus:border-[#D5B138] sm:text-sm bg-gray-100"
          />
        </div>

        {/* Website */}
        <div className="flex flex-col">
          <label className="mb-1 font-medium text-gray-700">Website</label>
          <input
            type="text"
            name="website"
            placeholder="Enter website"
            value={formData.website}
            onChange={handleChange}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-[#D5B138] focus:border-[#D5B138] sm:text-sm bg-gray-100"
          />
        </div>

        {/* Country */}
        <div className="flex flex-col">
          <label className="mb-1 font-medium text-gray-700">Country</label>
          <input
            type="text"
            name="country"
            placeholder="Enter country"
            value={formData.country}
            onChange={handleChange}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-[#D5B138] focus:border-[#D5B138] sm:text-sm bg-gray-100"
          />
        </div>

        {/* City */}
        <div className="flex flex-col">
          <label className="mb-1 font-medium text-gray-700">City</label>
          <input
            type="text"
            name="city"
            placeholder="Enter city"
            value={formData.city}
            onChange={handleChange}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-[#D5B138] focus:border-[#D5B138] sm:text-sm bg-gray-100"
          />
        </div>

        {/* State */}
        <div className="flex flex-col">
          <label className="mb-1 font-medium text-gray-700">State</label>
          <input
            type="text"
            name="state"
            placeholder="Enter state"
            value={formData.state}
            onChange={handleChange}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-[#D5B138] focus:border-[#D5B138] sm:text-sm bg-gray-100"
          />
        </div>

        {/* Zip / Pincode */}
        <div className="flex flex-col">
          <label className="mb-1 font-medium text-gray-700">Zip / Pincode</label>
          <input
            type="text"
            name="pincode"
            placeholder="Enter zip code"
            value={formData.pincode}
            onChange={handleChange}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-[#D5B138] focus:border-[#D5B138] sm:text-sm bg-gray-100"
          />
        </div>

        {/* Address */}
        <div className="flex flex-col col-span-2">
          <label className="mb-1 font-medium text-gray-700">Address</label>
          <textarea
            name="address"
            placeholder="Enter address"
            value={formData.address}
            onChange={handleChange}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-[#D5B138] focus:border-[#D5B138] sm:text-sm bg-gray-100"
          />
        </div>

        {/* Status */}
        <div className="flex flex-col">
          <label className="mb-1 font-medium text-gray-700">Status</label>
          <select
            name="status"
            value={formData.status}
            onChange={handleChange}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-[#D5B138] focus:border-[#D5B138] sm:text-sm bg-gray-100"
          >
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        {/* Buttons */}
        <div className="col-span-2 flex justify-center gap-4 mt-4">
          {!companyId && (
            <button
              type="button"
              onClick={handleReset}
              className="border border-yellow-500 text-yellow-500 px-4 py-2 rounded-md cursor-pointer"
            >
              Reset
            </button>
          )}
          <button
            type="submit"
            className="bg-[#D5B138] text-white px-4 py-2 rounded-md cursor-pointer"
            disabled={loading}
          >
            {loading ? "Saving..." : companyId ? "Update Company" : "Save Changes"}
          </button>
        </div>

        {error && (
          <p className="col-span-2 text-red-500 text-center mt-2">{error}</p>
        )}
      </form>
    </div>
  );
};

export default CompanyForm;