import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate, useLocation } from "react-router-dom";
import { FaEdit, FaTrash } from "react-icons/fa";

const Customers = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [status, setStatus] = useState("all");
  const [search, setSearch] = useState("");
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [perPage, setPerPage] = useState(10);

  const API_URL = "http://localhost:5000/api/customers";

  // Helper: safely extract phone from possible fields
  const getPhone = (c = {}) => {
    const possible = [
      c.phone,
      c.phone_number,
      c.mobile,
      c.contact_number,
      c.telephone,
      c.msisdn,
    ];
    for (const p of possible) {
      if (p !== undefined && p !== null && String(p).trim() !== "") return String(p);
    }
    return "-";
  };

  /**
   * Normalize status value from backend into canonical "Active" or "Inactive".
   * Handles: boolean, numeric, single-letter, different casing, trailing spaces, etc.
   */
  const normalizeStatus = (raw) => {
    if (raw === null || raw === undefined) return "";
    const s = String(raw).trim().toLowerCase();

    // Common truthy forms => Active
    const activeSet = new Set(["active", "1", "true", "yes", "y", "a"]);
    const inactiveSet = new Set(["inactive", "0", "false", "no", "n", "i"]);

    if (activeSet.has(s)) return "Active";
    if (inactiveSet.has(s)) return "Inactive";

    // Some backends may store ints (1/0) without string conversion:
    if (raw === 1 || raw === true) return "Active";
    if (raw === 0 || raw === false) return "Inactive";

    // If not recognizable, try a best-effort: words containing 'active' or 'inactiv'
    if (s.includes("active")) return "Active";
    if (s.includes("inactiv")) return "Inactive";

    // Fallback to capitalized raw string (but rarely).
    if (s.length > 0) return s.charAt(0).toUpperCase() + s.slice(1);
    return "";
  };

  // Fetch customers
  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const res = await axios.get(API_URL);
      const payload = res.data && res.data.data ? res.data.data : res.data;
      const list = Array.isArray(payload) ? payload : [];
      setCustomers(list);
    } catch (err) {
      console.error("Error fetching customers:", err);
      setCustomers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  // Refresh after add/edit
  useEffect(() => {
    if (location.state?.refresh) {
      fetchCustomers();
      try {
        window.history.replaceState({}, document.title);
      } catch (e) {
        /* noop */
      }
    }
  }, [location.state]);

  // Delete customer
  const handleDelete = async (id) => {
    if (!id) {
      alert("Invalid customer ID");
      return;
    }

    if (!window.confirm("Are you sure you want to delete this customer?")) return;

    try {
      await axios.delete(`${API_URL}/${id}`);
      setCustomers((prev) => prev.filter((c) => c.id !== id));
    } catch (err) {
      console.error("Error deleting customer:", err);
      alert("Failed to delete customer");
    }
  };

  // Filtering & search
  const filteredCustomers = customers
    .filter((customer) => {
      const searchText = (search ?? "").toLowerCase();

      const phone = getPhone(customer).toLowerCase();
      const company = (customer.company_name ?? "").toLowerCase();
      const email = (customer.email ?? "").toLowerCase();
      const city = (customer.city ?? "").toLowerCase();
      const normalizedStatus = normalizeStatus(customer.status).toLowerCase();

      const matchesSearch =
        company.includes(searchText) ||
        email.includes(searchText) ||
        phone.includes(searchText) ||
        city.includes(searchText);

      const matchesStatus =
        status === "all" ? true : normalizedStatus === status.toLowerCase();

      return matchesSearch && matchesStatus;
    })
    .slice(0, perPage);

  return (
    <div className="w-full h-full p-6 bg-white border border-gray-200 rounded">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-xl font-bold text-gray-800">Customers</h1>
        <button
          onClick={() => navigate("/customers/create")}
          className="bg-[#D5B138] text-white px-4 py-3 rounded text-sm cursor-pointer"
        >
          + Add New Customer
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl flex flex-wrap gap-4 items-center mb-4">
        <select
          value={perPage}
          onChange={(e) => setPerPage(Number(e.target.value))}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-yellow-400"
        >
          <option value={10}>10</option>
          <option value={20}>20</option>
          <option value={50}>50</option>
        </select>

        <input
          type="text"
          placeholder="Search customers..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border border-gray-300 rounded px-3 py-2 text-xs focus:outline-none focus:ring-[#D5B138] focus:border-[#D5B138] sm:text-sm bg-white"
        />

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-yellow-400"
        >
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      {/* Table */}
      <div className="overflow-hidden">
        {loading ? (
          <p className="p-6 text-gray-500">Loading customers...</p>
        ) : (
          <table className="w-full text-sm text-left border-collapse">
            <thead className="bg-gray-100 text-gray-700 uppercase text-xs border-gray-100">
              <tr>
                <th className="px-4 py-3">S.L</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">City</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-4 py-6 text-center text-gray-500">
                    No customers found.
                  </td>
                </tr>
              ) : (
                filteredCustomers.map((customer, index) => {
                  const phone = getPhone(customer);
                  const displayStatus = normalizeStatus(customer.status) || "Unknown";
                  const isActive = displayStatus.toLowerCase() === "active";

                  return (
                    <tr
                      key={customer.id ?? index}
                      className="border border-gray-100 hover:bg-gray-50 transition"
                    >
                      <td className="px-4 py-3">{index + 1}</td>
                      <td className="px-4 py-3 font-medium text-gray-800">
                        {customer.company_name ?? "-"}
                      </td>
                      <td className="px-4 py-3">{customer.email ?? "-"}</td>
                      <td className="px-4 py-3">{phone}</td>
                      <td className="px-4 py-3">{customer.city ?? "-"}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            isActive ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                          }`}
                        >
                          {displayStatus}
                        </span>
                      </td>
                      <td className="px-4 py-3 flex gap-3">
                        <button
                          onClick={() => navigate(`/customers/edit/${customer.id}`)}
                          className="text-blue-600 hover:text-blue-800"
                        >
                          <FaEdit className="cursor-pointer" />
                        </button>
                        <button
                          onClick={() => handleDelete(customer.id)}
                          className="text-red-600 hover:text-red-800"
                        >
                          <FaTrash className="cursor-pointer" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default Customers;
