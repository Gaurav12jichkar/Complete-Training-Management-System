import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { FaEllipsisV } from "react-icons/fa";
import axios from "axios";
import AddInstructorModal from "../components/AddInstructorModal";

const API_ROOT = import.meta.env.VITE_API_BASE || "http://localhost:5000/api";
 const IMG_PATH = "http://localhost:5000";

const Instructor = () => {
  const navigate = useNavigate();
  const menuRef = useRef(null);

  const [menuOpen, setMenuOpen] = useState(null);
  const [search, setSearch] = useState("");
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [editInitial, setEditInitial] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalSaving, setModalSaving] = useState(false);

  const [entriesPerPage, setEntriesPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  // Fetch instructors
  const fetchInstructors = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${API_ROOT}/instructors`);
      console.log(res.data.data)
      setUsers(res.data.rows || []);

    } catch (err) {
      console.error("Error fetching instructors:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInstructors();
  }, []);

  // Click outside menu to close
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(null);
      }
    };
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  // Filtering & pagination
  const filteredUsers = users.filter((u) =>
    [u.name, u.email || "", u.id || ""].join(" ").toLowerCase().includes(search.toLowerCase())
  );
 
  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / entriesPerPage));
  const pageStart = (currentPage - 1) * entriesPerPage;
  const pageSlice = filteredUsers.slice(pageStart, pageStart + entriesPerPage);
 
  const openAddModal = () => {
    setEditInitial(null);
    setShowAddUserModal(true);
  };
  const closeModal = () => {
    setShowAddUserModal(false);
    setEditInitial(null);
  };

  const handleSaveInstructor = async (payload) => {
    try {
      setModalSaving(true);

      const formData = new FormData();
      formData.append("first_name", payload.firstName);
      formData.append("last_name", payload.lastName);
      formData.append("dob", payload.dob || "");
      formData.append("email", payload.email || "");
      formData.append("phone", payload.phone || "");
      formData.append("primary_center_id", payload.center || "");
      formData.append("language", payload.language || "");
      formData.append("registration", payload.registration || "");
      formData.append("earning_per_student", payload.earning || "");
      formData.append("course_levels", JSON.stringify(payload.courseLevels || []));
      formData.append("bio", payload.bio || "");
      if (payload.profileImage) formData.append("image", payload.profileImage);

      if (payload.id) {
        // Update
        await axios.put(`${API_ROOT}/instructors/${payload.id}`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      } else {
        // Create
        await axios.post(`${API_ROOT}/instructors`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      }

      await fetchInstructors();
      closeModal();
    } catch (err) {
      console.error("Error saving instructor:", err);
      alert(err.response?.data?.error || "Failed to save instructor");
    } finally {
      setModalSaving(false);
    }
  };

  const handleEdit = (user) => {
    setEditInitial(user);
    setShowAddUserModal(true);
    setMenuOpen(null);
  };

  const handleDelete = async (user) => {
    if (!window.confirm(`Delete instructor ${user.name} (${user.id})?`)) return;
    try {
      setLoading(true);
      await axios.delete(`${API_ROOT}/instructors/${user.id}`);
      await fetchInstructors();
      setMenuOpen(null);
    } catch (err) {
      console.error("Error deleting instructor:", err);
      alert("Failed to delete instructor");
    } finally {
      setLoading(false);
    }
  };

  const handleView = (user) => {
    navigate(`/instructor/${user.id}`);
    setMenuOpen(null);
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold">Instructor List</h2>
        <button
          className={`px-4 py-2 rounded text-white ${loading ? "bg-gray-400" : "bg-yellow-500 hover:bg-yellow-600"}`}
          onClick={openAddModal}
          disabled={loading}
        >
          {loading ? "Loading..." : "+ Add New Instructor"}
        </button>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-4 mb-6">
        <select
          className="border rounded px-3 py-2"
          value={entriesPerPage}
          onChange={(e) => {
            setEntriesPerPage(Number(e.target.value));
            setCurrentPage(1);
          }}
        >
          <option value={10}>Show 10</option>
          <option value={20}>Show 20</option>
          <option value={50}>Show 50</option>
        </select>
        <input
          type="text"
          placeholder="Search Instructor"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setCurrentPage(1);
          }}
          className="border rounded px-3 py-2 w-64"
        />
        {loading && <div className="text-sm text-gray-500">Loading...</div>}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {pageSlice.map((user) => (
          <div key={user.id} className=" rounded-lg shadow-sm bg-white relative">
            <span
              className={`absolute top-2 left-2 px-2 py-1 text-xs rounded ${
                user.status === "Active"
                  ? "bg-green-100 text-green-700"
                  : "bg-gray-200 text-gray-600"
              }`}
            >
              {user.status}
            </span>

            {/* Menu */}
            <div ref={menuRef} className="absolute top-2 right-2">
              <button
                onClick={() => setMenuOpen(menuOpen === user.id ? null : user.id)}
                className="p-1 rounded hover:bg-gray-100"
              >
                <FaEllipsisV />
              </button>
              {menuOpen === user.id && (
                <div className="absolute right-0 mt-2 w-28 bg-white border rounded shadow-md z-10">
                  <button
                    className="block w-full text-left px-4 py-2 hover:bg-gray-100"
                    onClick={() => handleView(user)}
                  >
                    View
                  </button>
                  <button
                    className="block w-full text-left px-4 py-2 hover:bg-gray-100"
                    onClick={() => handleEdit(user)}
                  >
                    Edit
                  </button>
                  <button
                    className="block w-full text-left px-4 py-2 hover:bg-gray-100 text-red-600"
                    onClick={() => handleDelete(user)}
                  >
                    Delete
                  </button>
                </div>
              )}
            </div>

            {/* Card Content */}
            <div className="flex flex-col items-center p-6">
           
              <img
  src={
    user.profile_image
      ? `${IMG_PATH}/uploads/instructors/${user.profile_image}`
      : "https://via.placeholder.com/80"
  }
  alt={`${user.first_name} ${user.last_name}`}
  className="w-28 h-28 rounded-full mb-4 object-cover"
/>             
              <h3 className="text-lg font-semibold mb-1">{user.first_name} {user.last_name}</h3>
              <p className="text-sm text-gray-500">{user.email}</p>
              <p className="text-xs text-gray-400">{user.registration}</p>
              
              
            </div>

            {/* View Profile */}
            <div className="p-3 text-center">
              <button
                className="bg-yellow-500 text-white px-4 py-2 rounded w-full"
                onClick={() => handleView(user)}
              >
                View Profile
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Empty State */}
      {pageSlice.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          No instructors found. {search && "Try adjusting your search."}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center mt-6 gap-2">
          <button
            className="px-3 py-1 rounded bg-gray-200 disabled:opacity-50"
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage === 1}
          >
            Prev
          </button>
          {Array.from({ length: totalPages }, (_, i) => (
            <button
              key={i + 1}
              className={`px-3 py-1 rounded ${
                currentPage === i + 1 ? "bg-yellow-500 text-white" : "bg-gray-100"
              }`}
              onClick={() => setCurrentPage(i + 1)}
            >
              {i + 1}
            </button>
          ))}
          <button
            className="px-3 py-1 rounded bg-gray-200 disabled:opacity-50"
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
          >
            Next
          </button>
        </div>
      )}

      {/* Modal */}
      {showAddUserModal && (
        <AddInstructorModal
          setShowAddUserModal={setShowAddUserModal}
          onSave={handleSaveInstructor}
          initial={editInitial}
          saving={modalSaving}
          onClose={closeModal}
        />
      )}
    </div>
  );
};

export default Instructor;
