import React, { useState } from "react";

function AddDuplicateCardModel({ onClose }) {
  const formFields = [
    { label: "Location", type: "select", options: ["Select Location"] },
    { label: "Candidate First Name", type: "text" },
    { label: "Candidate Last Name", type: "text" },
    { label: "Date of Birth", type: "date" },
    { label: "Gender", type: "select", options: ["Select Gender", "Male", "Female"] },
    { label: "Course Category", type: "text" },
    { label: "Course Type", type: "select", options: ["Course Type"] },
    { label: "CISRS Register Number", type: "text" },
    { label: "Employee ID", type: "text" },
  ];
  

  return (
    <div className="fixed inset-0 bg-white bg-opacity-40 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-4xl p-6 relative">
        <button className="absolute top-2 right-2 text-xl" onClick={onClose}>
          &times;
        </button>

        <h2 className="text-xl font-bold mb-4">Add Duplicate Card</h2>

        <form className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {formFields.map((field, index) => (
            <div key={index}>
              <label className="block mb-1">{field.label}</label>
              {field.type === "select" ? (
                <select className="w-full border rounded px-3 py-2">
                  {field.options.map((opt, idx) => (
                    <option key={idx}>{opt}</option>
                  ))}
                </select>
              ) : (
                <input type={field.type} className="w-full border rounded px-3 py-2" />
              )}
            </div>
          ))}

          {/* Upload Field */}
          <div className="col-span-full">
            <label className="block mb-1">Upload</label>
            <div className="border border-dashed border-gray-400 p-6 rounded flex items-center justify-center">
              <span>📷 Upload</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="col-span-full flex justify-end gap-2 mt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border rounded"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-yellow-600 text-white rounded"
            >
              Submit
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AddDuplicateCardModel;