import React, { useState } from "react";
import AddNewRole from "./AddNewRole";

function AssignRoles() {
  const [roles] = useState(["Instructor", "Center", "Sales", "Admin"]);
  const [users] = useState([
    { id: 1, name: "Kathryn Murphy", role: "Super Admin", status: "locked" },
    { id: 2, name: "Annette Black", role: "Instructor" },
    { id: 3, name: "Ronald Richards", role: "Manager" },
    { id: 4, name: "Eleanor Pena", role: "Sales" },
    { id: 5, name: "Leslie Alexander", role: "Admin" },
    { id: 6, name: "Albert Flores", role: "Head" },
    { id: 7, name: "Jacob Jones", role: "Management" },
    { id: 8, name: "Jerome Bell", role: "Instructor" },
    { id: 9, name: "Marvin McKinney", role: "Instructor" },
    { id: 10, name: "Cameron Williamson", role: "Instructor" },
  ]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [assignedRoles, setAssignedRoles] = useState({});
  const [selectedUsers, setSelectedUsers] = useState([]);

  const handleRoleChange = (userId, newRole) => {
    setAssignedRoles((prev) => ({ ...prev, [userId]: newRole }));
    console.log(`Assigned ${newRole} to user ID ${userId}`);
  };

  const handleCheckboxChange = (userId) => {
    setSelectedUsers((prev) =>
      prev.includes(userId)
        ? prev.filter((id) => id !== userId)
        : [...prev, userId]
    );
  };

  const handleSelectAll = (e) => {
    setSelectedUsers(e.target.checked ? users.map((u) => u.id) : []);
  };

  return (
    <div className="p-6 min-h-screen">
      {/* Header */}
      <div className="mb-6">
        <div className="flex justify-between items-center">
          <h1 className="heading-sm">Assign Role</h1>
          <p className="text-sm text-gray-500">Dashboard - Assign Role</p>
        </div>
        <div className="flex justify-end mt-2">
          <button
            onClick={() => setIsModalOpen(true)}
            className="bg-yellow-500 text-white px-4 py-2 rounded hover:bg-yellow-600"
          >
            + Add New Role
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="min-w-full divide-y divide-gray-200 border border-gray-200 rounded-lg">
        <table className="w-full text-sm text-left text-gray-700">
          <thead className="bg-gray-100 text-xs uppercase font-semibold">
            <tr>
              <th className="p-4">
                <input
                  type="checkbox"
                  onChange={handleSelectAll}
                  checked={selectedUsers.length === users.length}
                />
              </th>
              <th className="p-4">Name</th>
              <th className="p-4">Current Role</th>
              <th className="p-4">Assign New Role</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr
                key={user.id}
                className="border-b hover:bg-gray-50 transition-colors"
              >
                <td className="p-4">
                  <input
                    type="checkbox"
                    checked={selectedUsers.includes(user.id)}
                    onChange={() => handleCheckboxChange(user.id)}
                  />
                </td>
                <td className="p-4 font-medium">{user.name}</td>
                <td className="p-4">{user.role}</td>
                <td className="p-4">
                  <select
                    value={assignedRoles[user.id] || ""}
                    onChange={(e) =>
                      handleRoleChange(user.id, e.target.value)
                    }
                    className="border border-gray-300 rounded p-2 text-sm"
                  >
                    <option value="">Select Role</option>
                    {roles.map((role, idx) => (
                      <option key={idx} value={role}>
                        {role}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {isModalOpen && <AddNewRole setIsModalOpen={setIsModalOpen} />}
    </div>
  );
}

export default AssignRoles;
