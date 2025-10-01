import React from "react";

function AddNewCenter({ onClose }) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg w-[700px] p-6 relative">
        <h2 className="text-xl font-semibold mb-4">Add New Center</h2>

        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-500 hover:text-gray-700 text-xl"
        >
          &times;
        </button>

        <form className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm mb-1">Centre Name</label>
            <input type="text" placeholder="Center Name" className="input" />
          </div>
          <div>
            <label className="block text-sm mb-1">Center Location</label>
            <input type="text" placeholder="Location" className="input" />
          </div>
          <div>
            <label className="block text-sm mb-1">Center Number</label>
            <input type="text" placeholder="123456" className="input" />
          </div>
          <div>
            <label className="block text-sm mb-1">Center Email Id</label>
            <input type="email" placeholder="partner@email.com" className="input" />
          </div>
          <div>
            <label className="block text-sm mb-1">Phone Number</label>
            <input type="text" placeholder="+971 123456789" className="input" />
          </div>
          <div>
            <label className="block text-sm mb-1">Address</label>
            <input type="text" placeholder="Address" className="input" />
          </div>
          <div>
            <label className="block text-sm mb-1">Username</label>
            <input type="text" placeholder="john.doe" className="input" />
          </div>
          <div>
            <label className="block text-sm mb-1">Password</label>
            <input type="password" className="input" />
          </div>
          <div>
            <label className="block text-sm mb-1">Role</label>
            <select className="input">
              <option>Choose role</option>
              <option>Admin</option>
              <option>Manager</option>
            </select>
          </div>
          <div>
            <label className="block text-sm mb-1">Partner Logo</label>
            <input type="file" className="block w-full text-sm" />
          </div>
          <div className="col-span-2 flex items-center space-x-2 mt-2">
            <input type="checkbox" />
            <label className="text-sm">Send Login Details to Center</label>
          </div>
          <div className="col-span-2 flex justify-center mt-4">
            <button
              type="submit"
              className="bg-yellow-500 text-white px-6 py-2 rounded cursor-pointer"
            >
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddNewCenter;
