import React from 'react';

function AddNewRole({ setIsModalOpen }) {
  return (
    <div className="fixed inset-0 bg-gray-800 bg-opacity-50 flex items-center justify-center z-50">
      {/* Modal Box */}
      <div className="bg-white w-full max-w-md p-6 rounded-lg shadow-lg relative">
        {/* Modal Header */}
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold">Add New Role</h2>
          <button
            onClick={() => setIsModalOpen(false)}
            className="text-gray-500 hover:text-gray-700"
          >
            X
          </button>
        </div>

        {/* Modal Body */}
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium">Role Name</label>
            <input
              type="text"
              placeholder="Enter Role Name"
              className="input focus:outline-none focus:ring-2 focus:ring-yellow-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium">Description</label>
            <textarea
              placeholder="Write some text"
              className="input focus:outline-none focus:ring-2 focus:ring-yellow-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium">Status</label>
            <div className="flex space-x-4 mt-1">
              <label className="flex items-center space-x-1">
                <input type="radio" name="status" className="text-blue-600" />
                <span className="text-sm text-blue-600">Active</span>
              </label>
              <label className="flex items-center space-x-1">
                <input type="radio" name="status" className="text-red-600" />
                <span className="text-sm text-red-600">Inactive</span>
              </label>
            </div>
          </div>
        </div>

        {/* Buttons */}
        <div className="mt-4 flex justify-center space-x-3">
          <button
            className="border border-red-500 text-red-500 px-3 py-1 rounded hover:bg-red-50"
            onClick={() => setIsModalOpen(false)}
          >
            Cancel
          </button>
          <button className="bg-yellow-500 text-white px-3 py-1 rounded hover:bg-yellow-600">
            Save
          </button>
        </div>
      </div>
    </div>
  );
}

export default AddNewRole;
