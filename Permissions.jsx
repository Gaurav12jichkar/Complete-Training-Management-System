import React, { useState, useEffect } from "react";
import LaptopGirl from "../assets/images/laptop-girl.png";

const Permissions = () => {
  const [data, setData] = useState([
    { id: 1, type: "Eligibility Forms", create: false, view: false, edit: false, delete: false },
    { id: 2, type: "Orders", create: false, view: false, edit: false, delete: false },
    { id: 3, type: "Bookings", create: false, view: false, edit: false, delete: false },
    { id: 4, type: "Center", create: false, view: false, edit: false, delete: false },
    { id: 5, type: "Customers", create: false, view: false, edit: false, delete: false },
    { id: 6, type: "Chat", create: false, view: false, edit: false, delete: false },
    { id: 7, type: "Email", create: false, view: false, edit: false, delete: false },
    { id: 8, type: "Delegates", create: false, view: false, edit: false, delete: false },
    { id: 9, type: "Inventory", create: false, view: false, edit: false, delete: false },
    { id: 10, type: "Certificates", create: false, view: false, edit: false, delete: false },
    { id: 11, type: "Duplicate Cards", create: false, view: false, edit: false, delete: false },
    { id: 12, type: "Reports", create: false, view: false, edit: false, delete: false },
    { id: 13, type: "Settings", create: false, view: false, edit: false, delete: false },
  ]);

  // Master "Is User Admin" checkbox state
  const [isUserAdmin, setIsUserAdmin] = useState(false);

  // Handle individual permission toggle
  const handleCheckboxChange = (id, permissionType) => {
    setData((prevData) =>
      prevData.map((item) =>
        item.id === id ? { ...item, [permissionType]: !item[permissionType] } : item
      )
    );
  };

  // Handle master checkbox toggle
  const handleUserAdminChange = (e) => {
    const checked = e.target.checked;
    setIsUserAdmin(checked);

    setData((prevData) =>
      prevData.map((item) => ({
        ...item,
        create: checked,
        view: checked,
        edit: checked,
        delete: checked,
      }))
    );
  };

  // Sync master checkbox if all permissions are manually checked/unchecked
  useEffect(() => {
    const allChecked = data.every(
      (item) => item.create && item.view && item.edit && item.delete
    );
    if (allChecked !== isUserAdmin) {
      setIsUserAdmin(allChecked);
    }
  }, [data, isUserAdmin]);

  return (
    <div className="container w-full">
      {/* Role input and image */}
      <div>
        <div className="w-full grid grid-cols-2 gap-6">
          <div>
            <p className="heading-sm">Permission</p>
            <div className="py-2 relative">
              <label
                htmlFor="selectRole"
                className="block text-sm font-medium text-gray-700 py-2"
              >
                Select Role name
              </label>
              <select
                id="selectRole"
                name="selectRole"
                className="input focus:outline-none focus:ring-[#D5B138] focus:border-[#D5B138] w-full"
              >
                <option value="">Select a role</option>
                <option value="instructor">Instructor</option>
                <option value="center">Center</option>
                <option value="admin">Admin</option>
                <option value="new">Create New</option>
              </select>

              {/* Static role options - hidden unless you implement a dropdown */}
              <div className="absolute z-10 w-full bg-white border border-gray-300 rounded-md shadow-lg py-1 overflow-y-auto hidden">
                <div className="px-3 py-2 text-gray-700 text-sm">Instructor</div>
                <div className="px-3 py-2 text-gray-700 text-sm">Center</div>
                <div className="px-3 py-2 text-gray-700 text-sm">Sales</div>
                <div className="px-3 py-2 text-gray-700 text-sm">Admin</div>
                <div className="px-3 py-2 text-gray-700 text-sm">Create New</div>
              </div>
            </div>
          </div>
          <div className="w-full h-50">
            <img
              src={LaptopGirl}
              alt="laptop"
              className="w-full h-full object-cover rounded"
            />
          </div>
        </div>

        {/* Roles & Permission Table */}
        <div className="overflow-x-auto mt-8">
          <p className="heading-sm mb-4">Roles & Permissions</p>
          <table className="min-w-full divide-y divide-gray-200 border border-gray-200 rounded-lg">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  TYPE
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  CREATE
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  VIEW
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  EDIT
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  DELETE
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {data.map((item) => (
                <tr key={item.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {item.type}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-center">
                    <input
                      type="checkbox"
                      checked={item.create}
                      onChange={() => handleCheckboxChange(item.id, "create")}
                    />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-center">
                    <input
                      type="checkbox"
                      checked={item.view}
                      onChange={() => handleCheckboxChange(item.id, "view")}
                    />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-center">
                    <input
                      type="checkbox"
                      checked={item.edit}
                      onChange={() => handleCheckboxChange(item.id, "edit")}
                    />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-center">
                    <input
                      type="checkbox"
                      checked={item.delete}
                      onChange={() => handleCheckboxChange(item.id, "delete")}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Buttons and Admin checkbox */}
        <div className="w-2/5 grid grid-cols-1 gap-3 my-6">
          <label className="flex items-center text-sm font-medium text-gray-700 cursor-pointer">
            <input
              type="checkbox"
              className="form-checkbox h-5 w-5 text-blue-600 rounded-md mr-2"
              checked={isUserAdmin}
              onChange={handleUserAdminChange}
            />
            Is User Admin
          </label>

          <label className="flex items-center text-sm font-medium text-gray-700">
            Send Email Notification to user
          </label>
          <input
            type="email"
            className="input focus:outline-none focus:ring-[#D5B138] focus:border-[#D5B138]"
            placeholder="user@example.com"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex justify-start items-center space-x-4 mt-4">
          <button type="button" className="px-3 py-2 btn-orange cursor-pointer rounded">
            Create Role
          </button>
          <button type="button" className="px-3 py-2 btn-gray cursor-pointer rounded">
            Discard
          </button>
        </div>
      </div>
    </div>
  );
};

export default Permissions;
