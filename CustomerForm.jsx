import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";

const CustomerForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();

  const [formData, setFormData] = useState({
    customer_type: "individual",
    name: "",
    contact_person: "",
    email: "",
    phone: "",
    company_name: "",
    trade_license: "",
    billing_address: "",
    city: "",
    country: "",
    customer_status: "active",
    notes: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Fetch customer data when editing
  useEffect(() => {
    if (id) {
      setLoading(true);
      axios
        .get(`http://localhost:5000/api/customers/${id}`)
        .then((res) => {
          const data = res.data;
          setFormData({
            customer_type: data.customer_type || "individual",
            name: data.name || "",
            contact_person: data.contact_person || "",
            email: data.email || "",
            phone: data.phone || "",
            company_name: data.company_name || "",
            trade_license: data.trade_license || "",
            billing_address: data.billing_address || "",
            city: data.city || "",
            country: data.country || "",
            customer_status: data.customer_status || "active",
            notes: data.notes || "",
          });
        })
        .catch((err) => {
          console.error("Error fetching customer:", err);
          setError("Failed to fetch customer data.");
        })
        .finally(() => setLoading(false));
    }
  }, [id]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleReset = () => {
    setFormData({
      customer_type: "individual",
      name: "",
      contact_person: "",
      email: "",
      phone: "",
      company_name: "",
      trade_license: "",
      billing_address: "",
      city: "",
      country: "",
      customer_status: "active",
      notes: "",
    });
    setError("");
  };

  const saveCustomer = async () => {
    try {
      const url = id
        ? `http://localhost:5000/api/customers/${id}`
        : "http://localhost:5000/api/customers";
      const method = id ? "put" : "post";

      // Map frontend form data to backend fields
      const payload = {
        customer_type: formData.customer_type,
        name: formData.name,
        contact_person: formData.contact_person,
        email: formData.email,
        phone: formData.phone,
        company_name: formData.company_name,
        trade_license: formData.trade_license,
        billing_address: formData.billing_address,
        city: formData.city,
        country: formData.country,
        customer_status: formData.customer_status,
        notes: formData.notes,
      };

      const response = await axios[method](url, payload);

      alert(`Customer ${id ? "updated" : "added"} successfully!`);
      navigate("/customers");
      return response.data;
    } catch (err) {
      console.error("Error saving customer:", err.response || err);
      throw new Error(err?.response?.data?.error || "Failed to save customer");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    // Validate required fields for backend
    if (!formData.name.trim()) {
      setError("Customer Name is required");
      setLoading(false);
      return;
    }
    if (!formData.email.trim() && !formData.phone.trim()) {
      setError("At least Email or Phone is required");
      setLoading(false);
      return;
    }

    try {
      await saveCustomer();
      if (!id) handleReset();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4">
      <h2 className="font-semibold text-[20px] pb-2">
        {id ? "Edit Customer" : "Add Customer"}
      </h2>

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-gray-200 rounded p-6 grid grid-cols-2 gap-4"
      >
        {/* Customer Name */}
        <div className="flex flex-col">
          <label className="mb-1 font-medium text-gray-700">Customer Name</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-[#D5B138] focus:border-[#D5B138] sm:text-sm bg-gray-100"
          />
        </div>

        {/* Contact Person */}
        <div className="flex flex-col">
          <label className="mb-1 font-medium text-gray-700">Contact Person</label>
          <input
            type="text"
            name="contact_person"
            value={formData.contact_person}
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
            value={formData.email}
            onChange={handleChange}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-[#D5B138] focus:border-[#D5B138] sm:text-sm bg-gray-100"
          />
        </div>

        {/* Phone */}
        <div className="flex flex-col">
          <label className="mb-1 font-medium text-gray-700">Phone</label>
          <input
            type="text"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-[#D5B138] focus:border-[#D5B138] sm:text-sm bg-gray-100"
          />
        </div>

        {/* Company Name */}
        <div className="flex flex-col">
          <label className="mb-1 font-medium text-gray-700">Company Name</label>
          <input
            type="text"
            name="company_name"
            value={formData.company_name}
            onChange={handleChange}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-[#D5B138] focus:border-[#D5B138] sm:text-sm bg-gray-100"
          />
        </div>

        {/* Trade License */}
        <div className="flex flex-col">
          <label className="mb-1 font-medium text-gray-700">Trade License</label>
          <input
            type="text"
            name="trade_license"
            value={formData.trade_license}
            onChange={handleChange}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-[#D5B138] focus:border-[#D5B138] sm:text-sm bg-gray-100"
          />
        </div>

        {/* Billing Address */}
        <div className="flex flex-col">
          <label className="mb-1 font-medium text-gray-700">Billing Address</label>
          <textarea
            name="billing_address"
            value={formData.billing_address}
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
            value={formData.city}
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
            value={formData.country}
            onChange={handleChange}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-[#D5B138] focus:border-[#D5B138] sm:text-sm bg-gray-100"
          />
        </div>

        {/* Status */}
        <div className="flex flex-col">
          <label className="mb-1 font-medium text-gray-700">Status</label>
          <select
            name="customer_status"
            value={formData.customer_status}
            onChange={handleChange}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-[#D5B138] focus:border-[#D5B138] sm:text-sm bg-gray-100"
          >
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        {/* Notes */}
        <div className="flex flex-col col-span-2">
          <label className="mb-1 font-medium text-gray-700">Notes</label>
          <textarea
            name="notes"
            value={formData.notes}
            onChange={handleChange}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-[#D5B138] focus:border-[#D5B138] sm:text-sm bg-gray-100"
          />
        </div>

        {/* Buttons */}
        <div className="col-span-2 flex justify-center gap-4 mt-4">
          {!id && (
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
            {loading ? "Saving..." : id ? "Update Customer" : "Save Customer"}
          </button>
        </div>

        {error && (
          <p className="col-span-2 text-red-500 text-center mt-2">{error}</p>
        )}
      </form>
    </div>
  );
};

export default CustomerForm;
