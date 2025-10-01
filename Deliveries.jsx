import React, { useState, useEffect } from "react";
import { FaPlus, FaFilter, FaEye, FaEdit, FaTrash } from "react-icons/fa";
import AddNewDelivery from "../components/AddNewDelivery";
import axios from "axios";

const statusColor = {
  Completed: "text-green-600",
  "Not Delivered": "text-red-500",
  Pending: "text-blue-500",
};

const Deliveries = () => {
  const [deliveries, setDeliveries] = useState([]);
  const [showModel, setShowModel] = useState(false);
  const [editingDelivery, setEditingDelivery] = useState(null);

  // ---------------- Fetch Deliveries ----------------
  const fetchDeliveries = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/deliveries");
      setDeliveries(res.data.data || []);
    } catch (err) {
      console.error("Error fetching deliveries:", err);
    }
  };

  useEffect(() => {
    fetchDeliveries();
  }, []);

  // ---------------- Add / Update Delivery ----------------
  const handleAddOrUpdate = async (delivery) => {
    try {
      if (editingDelivery) {
        // Update
        await axios.put(
          `http://localhost:5000/api/deliveries/${editingDelivery.id}`,
          delivery
        );
      } else {
        // Create
        await axios.post("http://localhost:5000/api/deliveries", delivery);
      }
      setShowModel(false);
      setEditingDelivery(null);
      fetchDeliveries();
    } catch (err) {
      console.error("Error saving delivery:", err);
    }
  };

  // ---------------- Edit Delivery ----------------
  const handleEdit = (delivery) => {
    setEditingDelivery(delivery);
    setShowModel(true);
  };

  // ---------------- Delete Delivery ----------------
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this delivery?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/deliveries/${id}`);
      fetchDeliveries();
    } catch (err) {
      console.error("Error deleting delivery:", err);
    }
  };

  return (
    <div className="p-6 bg-white w-full h-full border border-gray-200">
      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-lg font-semibold">Delivery</h1>
      </div>

      {/* Action buttons */}
      <div className="flex items-center gap-2 mb-4">
        <button
          className="bg-yellow-500 text-white px-4 py-2 rounded-lg text-sm font-medium"
          onClick={() => {
            setEditingDelivery(null);
            setShowModel(true);
          }}
        >
          New
        </button>
        <button
          className="bg-[#D5B138] text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-medium"
          onClick={() => setShowModel(!showModel)}
        >
          <FaPlus /> Add Delivery
        </button>
        <button className="bg-white border px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-medium">
          <FaFilter /> Filter
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded overflow-hidden shadow">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-100 text-left">
            <tr>
              <th className="px-4 py-3">Course Number</th>
              <th className="px-4 py-3">Delivery Type</th>
              <th className="px-4 py-3">Transmittal</th>
              <th className="px-4 py-3">Clients</th>
              <th className="px-4 py-3">Delivery Reference</th>
              <th className="px-4 py-3">Delivery Status</th>
              <th className="px-4 py-3">Action</th>
            </tr>
          </thead>
          <tbody>
            {deliveries.map((item) => (
              <tr key={item.id} className="border-t hover:bg-gray-50">
                <td className="px-4 py-2">{item.course_number}</td>
                <td className="px-4 py-2 font-semibold">{item.delivery_type}</td>
                <td className="px-4 py-2">{item.transmittal}</td>
                <td className="px-4 py-2">{item.client_name}</td>
                <td className="px-4 py-2">{item.delivery_reference}</td>
                <td className={`px-4 py-2 font-medium ${statusColor[item.status]}`}>
                  {item.status}
                </td>
                <td className="px-4 py-2 flex gap-2 text-gray-500">
                  <button onClick={() => handleEdit(item)}>
                    <FaEdit />
                  </button>
                  <button onClick={() => handleDelete(item.id)}>
                    <FaTrash />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {showModel && (
        <AddNewDelivery
          onClose={() => {
            setShowModel(false);
            setEditingDelivery(null);
          }}
          onSave={handleAddOrUpdate}
          delivery={editingDelivery}
        />
      )}
    </div>
  );
};

export default Deliveries;