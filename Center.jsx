import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  FaPlus,
  FaEye,
  FaEdit,
  FaTrash,
  FaFileCsv,
  FaFilePdf,
  FaPrint,
} from "react-icons/fa";
import { LuFileSpreadsheet } from "react-icons/lu";
import { Download } from "lucide-react";

function Center() {
  const [centers, setCenters] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [editingCenter, setEditingCenter] = useState(null);
  const [viewCenter, setViewCenter] = useState(null);

  const [formData, setFormData] = useState({
    center_name: "",
    center_email: "",
    center_phone: "",
    center_location: "",
    center_code: "",
    username: "",
    password: "",
    role: "Admin",
    status: "Active",
    file: null,
  });

  // Filters
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  // 🔹 Fetch centers from backend
  const fetchCenters = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/centers");
      setCenters(res.data);
    } catch (err) {
      console.error("Error fetching centers:", err);
      if (err.response) console.error("Error response:", err.response.data);
    }
  };

  useEffect(() => {
    fetchCenters();
  }, []);

  // 🔹 Form field change handler
  const handleChange = (e) => {
    if (e.target.name === "file") {
      setFormData({ ...formData, file: e.target.files[0] });
    } else {
      setFormData({ ...formData, [e.target.name]: e.target.value });
    }
  };

  // 🔹 Form submit handler (Add/Update)
  const handleSubmit = async (e) => {
    e.preventDefault();
    const data = new FormData();
    Object.keys(formData).forEach((key) => {
      if (formData[key]) data.append(key, formData[key]);
    });

    try {
      if (editingCenter) {
        await axios.put(
          `http://localhost:5000/api/centers/${editingCenter.id}`,
          data,
          { headers: { "Content-Type": "multipart/form-data" } }
        );
      } else {
        await axios.post("http://localhost:5000/api/centers", data, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      }
      fetchCenters();
      setShowModal(false);
      setEditingCenter(null);
      resetForm();
    } catch (err) {
      console.error("Error saving center:", err);
      if (err.response) console.error("Error response:", err.response.data);
    }
  };

  // 🔹 Reset form
  const resetForm = () => {
    setFormData({
      center_name: "",
      center_email: "",
      center_phone: "",
      center_location: "",
      center_code: "",
      username: "",
      password: "",
      role: "Admin",
      status: "Active",
      file: null,
    });
  };

  // 🔹 Delete center
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this center?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/centers/${id}`);
      fetchCenters();
    } catch (err) {
      console.error("Error deleting center:", err);
    }
  };

  // 🔹 Edit center
  const handleEdit = (center) => {
    setEditingCenter(center);
    setFormData({
      center_name: center.center_name || "",
      center_email: center.center_email || "",
      center_phone: center.center_phone || "",
      center_location: center.center_location || "",
      center_code: center.center_code || "",
      username: center.username || "",
      password: "", // don’t prefill password
      role: center.role || "Admin",
      status: center.status || "Active",
      file: null,
    });
    setShowModal(true);
  };

  // 🔹 View center
  const handleView = (center) => {
    setViewCenter(center);
  };

  // 🔹 Filtering logic
  const filteredCenters = centers.filter((center) => {
    if (statusFilter !== "All" && center.status !== statusFilter) return false;
    const search = searchTerm.toLowerCase();
    return (
      center.center_name?.toLowerCase().includes(search) ||
      center.center_email?.toLowerCase().includes(search) ||
      center.center_phone?.toLowerCase().includes(search) ||
      center.center_location?.toLowerCase().includes(search)
    );
  });

  const modalWrapper =
    "fixed inset-0 bg-black/30 backdrop-blur-sm bg-opacity-40 flex items-center justify-center z-50";

  return (
    <div className="p-4 bg-white rounded-lg shadow-md">
      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold">Centers</h2>
        <div className="flex items-center gap-2">
          <button
            className="bg-yellow-500 text-white px-4 py-2 rounded hover:bg-yellow-600 text-sm flex items-center gap-1"
            onClick={() => {
              setShowModal(true);
              resetForm();
              setEditingCenter(null);
            }}
          >
            <FaPlus /> Add Center
          </button>
          <div className="relative">
            <button
              className="border border-yellow-500 text-yellow-500 px-4 py-2 rounded hover:bg-yellow-500 hover:text-white text-sm flex items-center gap-2"
              onClick={() => setExportOpen(!exportOpen)}
            >
              <Download size={16} /> Export as
            </button>
            {exportOpen && (
              <div className="absolute right-0 mt-1 w-32 bg-white border rounded shadow z-10 text-sm">
                <button className="flex items-center gap-2 w-full text-left px-4 py-2 hover:bg-gray-100">
                  <FaFileCsv /> CSV
                </button>
                <button className="flex items-center gap-2 w-full text-left px-4 py-2 hover:bg-gray-100">
                  <LuFileSpreadsheet /> Excel
                </button>
                <button className="flex items-center gap-2 w-full text-left px-4 py-2 hover:bg-gray-100">
                  <FaFilePdf /> PDF
                </button>
                <button className="flex items-center gap-2 w-full text-left px-4 py-2 hover:bg-gray-100">
                  <FaPrint /> Print
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2 mb-4">
        <select
          className="border rounded-sm shadow-sm border-gray-300 px-2 py-1 text-sm"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="All">All Status</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>
        <input
          type="text"
          placeholder="Search by name, email, phone, location"
          className="border px-2 py-1 rounded-sm shadow-sm border-gray-300 text-sm w-40 focus:outline-none focus:ring-2 focus:ring-[#D5B138]"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left border-none border-gray-300 rounded-sm">
          <thead className="bg-gray-100 text-gray-600">
            <tr>
              <th className="p-2">#</th>
              <th className="p-2">Logo</th>
              <th className="p-2">Name</th>
              <th className="p-2">Email</th>
              <th className="p-2">Phone</th>
              <th className="p-2">Location</th>
              <th className="p-2">Code</th>
              <th className="p-2">Status</th>
              <th className="p-2">Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredCenters.length > 0 ? (
              filteredCenters.map((center, index) => (
                <tr key={center.id}>
                  <td className="p-2 text-center">
                    {String(index + 1).padStart(2, "0")}
                  </td>
                  <td className="p-2">
                    {center.file_path ? (
                      <img
                        src={`http://localhost:5000/${center.file_path}`}
                        alt="logo"
                        className="w-8 h-8 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-gray-300"></div>
                    )}
                  </td>
                  <td className="p-2">{center.center_name}</td>
                  <td className="p-2">{center.center_email}</td>
                  <td className="p-2">{center.center_phone}</td>
                  <td className="p-2">{center.center_location}</td>
                  <td className="p-2">{center.center_code}</td>
                  <td className="p-2">
                    <span
                      className={`px-2 py-1 text-xs rounded-full font-medium ${
                        center.status === "Active"
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-200 text-gray-600"
                      }`}
                    >
                      {center.status}
                    </span>
                  </td>
                  <td className="p-2 space-x-2 text-lg">
                    <button
                      className="text-blue-300 hover:text-blue-500"
                      onClick={() => handleView(center)}
                    >
                      <FaEye />
                    </button>
                    <button
                      className="text-green-300 hover:text-green-500"
                      onClick={() => handleEdit(center)}
                    >
                      <FaEdit />
                    </button>
                    <button
                      className="text-red-300 hover:text-red-500"
                      onClick={() => handleDelete(center.id)}
                    >
                      <FaTrash />
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="9" className="text-center py-4 text-gray-500">
                  No centers found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal for Add/Edit */}
      {showModal && (
        <div className={modalWrapper}>
          <div className="bg-white p-6 rounded-lg w-1/2">
            <h2 className="text-lg font-bold mb-4">
              {editingCenter ? "Edit Center" : "Add Center"}
            </h2>
            <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
              {/* Inputs */}
              <input
                type="text"
                name="center_name"
                placeholder="Center Name"
                value={formData.center_name}
                onChange={handleChange}
                className="border p-2 rounded"
                required
              />
              <input
                type="email"
                name="center_email"
                placeholder="Email"
                value={formData.center_email}
                onChange={handleChange}
                className="border p-2 rounded"
                required
              />
              <input
                type="text"
                name="center_phone"
                placeholder="Phone"
                value={formData.center_phone}
                onChange={handleChange}
                className="border p-2 rounded"
                required
              />
              <input
                type="text"
                name="center_location"
                placeholder="Location"
                value={formData.center_location}
                onChange={handleChange}
                className="border p-2 rounded"
                required
              />
              <input
                type="text"
                name="center_code"
                placeholder="Code"
                value={formData.center_code}
                onChange={handleChange}
                className="border p-2 rounded"
                required
              />
              <input
                type="text"
                name="username"
                placeholder="Username"
                value={formData.username}
                onChange={handleChange}
                className="border p-2 rounded"
                required
              />
              <input
                type="password"
                name="password"
                placeholder="Password"
                value={formData.password}
                onChange={handleChange}
                className="border p-2 rounded"
                required={!editingCenter}
              />
              <select
                name="role"
                value={formData.role}
                onChange={handleChange}
                className="border p-2 rounded"
              >
                <option value="Admin">Admin</option>
                <option value="Manager">Manager</option>
                <option value="Staff">Staff</option>
              </select>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="border p-2 rounded"
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
              <input
                type="file"
                name="file"
                onChange={handleChange}
                className="border p-2 rounded col-span-2"
              />

              {/* Buttons */}
              <div className="col-span-2 flex justify-end gap-2 mt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    resetForm();
                    setEditingCenter(null);
                  }}
                  className="bg-gray-500 text-white px-4 py-2 rounded"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-yellow-600 text-white px-4 py-2 rounded"
                >
                  {editingCenter ? "Update" : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal for View */}
      {viewCenter && (
        <div className={modalWrapper}>
          <div className="bg-white p-6 rounded-lg w-1/3">
            <h2 className="text-lg font-bold mb-4">Center Details</h2>
            <div className="space-y-2">
              <div>
                <strong>Name:</strong> {viewCenter.center_name}
              </div>
              <div>
                <strong>Email:</strong> {viewCenter.center_email}
              </div>
              <div>
                <strong>Phone:</strong> {viewCenter.center_phone}
              </div>
              <div>
                <strong>Location:</strong> {viewCenter.center_location}
              </div>
              <div>
                <strong>Code:</strong> {viewCenter.center_code}
              </div>
              <div>
                <strong>Status:</strong> {viewCenter.status}
              </div>
              {viewCenter.file_path && (
                <div>
                  <strong>Logo:</strong>
                  <img
                    src={`http://localhost:5000/${viewCenter.file_path}`}
                    alt="logo"
                    className="w-20 h-20 rounded-full mt-1"
                  />
                </div>
              )}
            </div>
            <div className="flex justify-end mt-4">
              <button
                onClick={() => setViewCenter(null)}
                className="bg-gray-500 text-white px-4 py-2 rounded"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Center;
