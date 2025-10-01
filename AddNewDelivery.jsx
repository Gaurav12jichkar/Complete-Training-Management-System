import React, { useState, useEffect } from "react";

function AddNewDelivery({ onClose, onSave, delivery }) {
  const [form, setForm] = useState({
    course_number: "",
    delivery_type: "",
    transmittal: "",
    client_name: "",
    delivery_reference: "",
    status: "Pending",
  });

  // Pre-fill form if editing
  useEffect(() => {
    if (delivery) {
      setForm({
        course_number: delivery.course_number || "",
        delivery_type: delivery.delivery_type || "",
        transmittal: delivery.transmittal || "",
        client_name: delivery.client_name || "",
        delivery_reference: delivery.delivery_reference || "",
        status: delivery.status || "Pending",
      });
    }
  }, [delivery]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Validate
    if (!form.course_number || !form.delivery_type) {
      alert("Course Number and Delivery Type are required");
      return;
    }
    onSave(form);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-2xl p-6 relative">
        {/* Header */}
        <div className="flex justify-between items-center border-b pb-3">
          <h2 className="text-lg font-semibold">
            {delivery ? "Edit Delivery" : "Add Delivery"}
          </h2>
          <button
            className="text-gray-600 hover:text-gray-900 text-xl"
            onClick={onClose}
          >
            &times;
          </button>
        </div>

        {/* Form */}
        <form className="mt-4 space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="block text-sm font-medium mb-1">Course Number</label>
            <input
              type="text"
              name="course_number"
              value={form.course_number}
              onChange={handleChange}
              placeholder="Course Number"
              className="input w-full"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Delivery Type</label>
            <input
              type="text"
              name="delivery_type"
              value={form.delivery_type}
              onChange={handleChange}
              placeholder="Delivery Type"
              className="input w-full"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Client Name</label>
            <input
              type="text"
              name="client_name"
              value={form.client_name}
              onChange={handleChange}
              placeholder="Client Name"
              className="input w-full"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Transmittal Number</label>
            <input
              type="text"
              name="transmittal"
              value={form.transmittal}
              onChange={handleChange}
              placeholder="Transmittal Number"
              className="input w-full"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Delivery Reference</label>
            <input
              type="text"
              name="delivery_reference"
              value={form.delivery_reference}
              onChange={handleChange}
              placeholder="Delivery Reference"
              className="input w-full"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Delivery Status</label>
            <select
              name="status"
              value={form.status}
              onChange={handleChange}
              className="input w-full"
            >
              <option value="Pending">Pending</option>
              <option value="Completed">Completed</option>
              <option value="Not Delivered">Not Delivered</option>
            </select>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded bg-gray-200 hover:bg-gray-300 text-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded bg-yellow-500 hover:bg-yellow-600 text-white text-sm"
            >
              {delivery ? "Update" : "Add"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AddNewDelivery;
