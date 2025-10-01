import React, { useState } from "react";
import { Eye, Edit, Trash2, Download, X, Plus, Minus } from "lucide-react";

function Orders() {
  const [exportOpen, setExportOpen] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [formType, setFormType] = useState("Corporate");
  const [courses, setCourses] = useState([
    { category: "", type: "", qty: "", price: "" },
  ]);

  // Dropdown options
  const clients = ["Target International LLC", "Descoin"];
  const currencies = ["USD", "AED"];
  const categories = ["CISRS", "Full Stack", "LADDER", "PASMA"];
  const courseTypes = ["Online", "Offline", "Workshop"];

  const data = [
    {
      id: "#000258769",
      client: "Descoin",
      date1: "7/30/2025",
      date2: "7/30/2025",
      qty: 30,
      amount: 16200,
      status: "Active",
    },
    {
      id: "#00112233",
      client: "Target International",
      date1: "7/8/2025",
      date2: "7/8/2025",
      qty: 35,
      amount: 5000,
      status: "Expired",
    },
    {
      id: "#0011447788",
      client: "Target International",
      date1: "1/8/2025",
      date2: "1/8/2025",
      qty: 10,
      amount: 5000,
      status: "Expired",
    },
    {
      id: "#00225588",
      client: "Target International",
      date1: "1/8/2025",
      date2: "1/8/2025",
      qty: 20,
      amount: 14000,
      status: "Active",
    },
    {
      id: "#8854568222",
      client: "Target International",
      date1: "7/30/2025",
      date2: "7/30/2025",
      qty: 15,
      amount: 7500,
      status: "Active",
    },
    {
      id: "#LPO-UAE1",
      client: "Descoin",
      date1: "5/7/2025",
      date2: "5/7/2025",
      qty: 61,
      amount: 27750,
      status: "Expired",
    },
    {
      id: "#MPP104-0031",
      client: "Target International",
      date1: "7/21/2025",
      date2: "7/21/2025",
      qty: 20,
      amount: 32767,
      status: "Expired",
    },
  ];

  // Add a new course row
  const addCourse = () => {
    setCourses([...courses, { category: "", type: "", qty: "", price: "" }]);
  };

  // Remove a course row
  const removeCourse = (index) => {
    setCourses(courses.filter((_, i) => i !== index));
  };

  return (
    <div className="p-6">
      <h1 className="text-xl font-semibold mb-4">Total LPO</h1>

      {/* Table + Export Section */}
      <div className="bg-white rounded-lg shadow p-4 relative">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <input
            type="text"
            placeholder="Search LPO No"
            className="border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-[#D5B138] px-3 py-2 w-1/3 text-sm"
          />
          <div className="flex gap-2 relative">
            <button
              className="bg-[#d5b038] text-white px-4 py-2 rounded text-sm"
              onClick={() => setShowModal(true)}
            >
              + Create LPO
            </button>

            {/* Export Button */}
            <div className="relative">
              <button
                className="border bg-[#d5b038] text-white px-4 py-2 rounded hover:text-white text-sm flex items-center gap-2"
                onClick={() => setExportOpen(!exportOpen)}
              >
                <Download size={16} /> Export as
              </button>
              {exportOpen && (
                <div className="absolute right-0 mt-1 w-32 bg-white border-[#d5b038] rounded shadow z-10 text-sm">
                  <button className="block w-full text-left px-4 py-2 hover:bg-gray-100">
                    CSV
                  </button>
                  <button className="block w-full text-left px-4 py-2 hover:bg-gray-100">
                    Excel
                  </button>
                  <button className="block w-full text-left px-4 py-2 hover:bg-gray-100">
                    PDF
                  </button>
                  <button className="block w-full text-left px-4 py-2 hover:bg-gray-100">
                    Print
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Table */}
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-gray-100 text-sm">
              <th className="p-2 text-left">
                <input type="checkbox" />
              </th>
              <th className="p-2 text-left">LPO No</th>
              <th className="p-2 text-left">Client</th>
              <th className="p-2 text-left">LPO Date</th>
              <th className="p-2 text-left">LPO End Date</th>
              <th className="p-2 text-left">Qty</th>
              <th className="p-2 text-left">Amount</th>
              <th className="p-2 text-left">Status</th>
              <th className="p-2 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {data.map((row, i) => (
              <tr
                key={i}
                className="border-none text-sm hover:bg-gray-50 cursor-pointer"
                onClick={() => setShowModal(true)}
              >
                <td className="p-2">
                  <input type="checkbox" />
                </td>
                <td className="p-2 text-blue-500">{row.id}</td>
                <td className="p-2">{row.client}</td>
                <td className="p-2">{row.date1}</td>
                <td className="p-2">{row.date2}</td>
                <td className="p-2">{row.qty}</td>
                <td className="p-2">{row.amount}</td>
                <td className="p-2">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium ${
                      row.status === "Active"
                        ? "bg-green-100 text-green-600"
                        : "bg-yellow-100 text-yellow-600"
                    }`}
                  >
                    {row.status}
                  </span>
                </td>
                <td className="p-2 flex gap-2">
                  <Eye className="w-4 h-4 text-gray-500 cursor-pointer" />
                  <Edit className="w-4 h-4 text-blue-500 cursor-pointer" />
                  <Trash2 className="w-4 h-4 text-red-500 cursor-pointer" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(0,0,0,0.3)] scrollbar-hide">
          <div className="bg-white rounded-lg shadow-lg w-[700px] max-h-[90vh] overflow-y-auto relative p-6">
            {/* Close */}
            <button
              className="absolute top-3 right-3 text-gray-500 hover:text-gray-700"
              onClick={() => setShowModal(false)}
            >
              <X size={20} />
            </button>

            <h2 className="text-lg font-semibold mb-4">New LPO</h2>

            {/* Tabs */}
            <div className="flex border-b mb-4">
              <button
                className={`px-4 py-2 text-sm font-medium ${
                  formType === "Corporate"
                    ? "border-b-2 border-yellow-500 text-yellow-600"
                    : "text-gray-500"
                }`}
                onClick={() => setFormType("Corporate")}
              >
                Corporate
              </button>
              <button
                className={`px-4 py-2 text-sm font-medium ${
                  formType === "Individual"
                    ? "border-b-2 border-yellow-500 text-yellow-600"
                    : "text-gray-500"
                }`}
                onClick={() => setFormType("Individual")}
              >
                Individual
              </button>
            </div>

            {/* Corporate Form */}
            {formType === "Corporate" && (
              <div >
                <div className="grid grid-cols-3 gap-4 text-sm">
                  {/* LPO Number */}
                  <div className="flex flex-col">
                    <label className="mb-1 text-gray-600 font-medium text-xs">
                      LPO No
                    </label>
                    <input
                      className="bg-white shadow-lg border border-gray-200 rounded-md p-2"
                      placeholder="LPO Number"
                    />
                  </div>

                  {/* Client */}
                  <div className="flex flex-col">
                    <label className="mb-1 text-gray-600 font-medium text-xs">
                      Client Name
                    </label>
                    <select className="bg-white shadow-lg border border-gray-200 rounded-md p-2">
                      <option>Select Client</option>
                      {clients.map((c, i) => (
                        <option key={i}>{c}</option>
                      ))}
                    </select>
                  </div>

                  {/* Currency */}
                  <div className="flex flex-col">
                    <label className="mb-1 text-gray-600 font-medium text-xs">
                      Currency
                    </label>
                    <select className="bg-white shadow-lg border border-gray-200 rounded-md p-2">
                      <option>Select Currency</option>
                      {currencies.map((c, i) => (
                        <option key={i}>{c}</option>
                      ))}
                    </select>
                  </div>

                  {/* Order Date */}
                  <div className="flex flex-col">
                    <label className="mb-1 text-gray-600 font-medium text-xs">
                      Order Date
                    </label>
                    <input
                      type="date"
                      className="bg-white shadow-lg border border-gray-200 rounded-md p-2"
                    />
                  </div>

                  {/* Order End Date */}
                  <div className="flex flex-col">
                    <label className="mb-1 text-gray-600 font-medium text-xs">
                      Order End Date
                    </label>
                    <input
                      type="date"
                      className="bg-white shadow-lg border border-gray-200 rounded-md p-2"
                    />
                  </div>
                </div>

                {/* Courses Section */}
                <div className="mt-2 space-y-3">
                  {courses.map((course, index) => (
                    <div
                      key={index}
                      className="grid grid-cols-3 gap-4 items-center"
                    >
                      {/* Course Category */}
                      <div className="flex flex-col">
                        <label className="mb-1 text-gray-600 font-medium text-xs">
                          Course Category
                        </label>
                        <select className="bg-white shadow-lg border border-gray-200 rounded-md p-2">
                          <option>Select Category</option>
                          {categories.map((cat, i) => (
                            <option key={i}>{cat}</option>
                          ))}
                        </select>
                      </div>

                      {/* Course Type */}
                      <div className="flex flex-col">
                        <label className="mb-1 text-gray-600 font-medium text-xs">
                          Course Type
                        </label>
                        <select className="bg-white shadow-lg border border-gray-200 rounded-md p-2">
                          <option>Select Type</option>
                          {courseTypes.map((t, i) => (
                            <option key={i}>{t}</option>
                          ))}
                        </select>
                      </div>

                      {/* Quantity */}
                      <div className="flex flex-col">
                        <label className="mb-1 text-gray-600 font-medium text-xs">
                          Quantity
                        </label>
                        <input
                          type="number"
                          placeholder="Qty"
                          className="bg-white shadow-lg border border-gray-200 rounded-md p-2"
                        />
                      </div>

                      {/* Price */}
                      <div className="">
                        <label className="mb-1 text-gray-600 font-medium text-xs">
                          Price Per Unit
                        </label>
                        <input
                          type="number"
                          placeholder="Price"
                          className="bg-white shadow-lg border border-gray-200 rounded-md p-2"
                        />
                      </div>

                      {/* Remove Button */}
                        <div className="mt-4 text-gray-600 font-medium text-xs">
                          <button
                            onClick={() => removeCourse(index)}
                            className="flex items-center px-4 py-2 bg-[#d5b038] text-white rounded "
                          >
                           Remove
                          </button>
                        </div>
                    </div>
                  ))}
                  <div className="flex justify-center">
                    <button
                      onClick={addCourse}
                      className="flex items-center px-4 py-2 bg-[#d5b038] text-white rounded"
                    >
                     Add Course
                    </button>
                  </div>
                </div>
              </div>
            )}

            {formType === "Individual" && (
              <div>
                <div className="grid grid-cols-3 gap-4 text-sm">
                  {/* LPO Number */}
                  <div className="flex flex-col">
                    <label className="mb-1 text-gray-600 font-medium text-xs">
                      LPO No
                    </label>
                    <input
                      className="bg-white shadow-lg border border-gray-200 rounded-md p-2"
                      placeholder="LPO Number"
                    />
                  </div>

                  {/* Client */}
                  <div className="flex flex-col">
                    <label className="mb-1 text-gray-600 font-medium text-xs">
                      Client Name
                    </label>
                    <select className="bg-white shadow-lg border border-gray-200 rounded-md p-2">
                      <option>Select Client</option>
                      {clients.map((c, i) => (
                        <option key={i}>{c}</option>
                      ))}
                    </select>
                  </div>

                  {/* Currency */}
                  <div className="flex flex-col">
                    <label className="mb-1 text-gray-600 font-medium text-xs">
                      Currency
                    </label>
                    <select className="bg-white shadow-lg border border-gray-200 rounded-md p-2">
                      <option>Select Currency</option>
                      {currencies.map((c, i) => (
                        <option key={i}>{c}</option>
                      ))}
                    </select>
                  </div>

                  {/* Order Date */}
                  <div className="flex flex-col">
                    <label className="mb-1 text-gray-600 font-medium text-xs">
                      Order Date
                    </label>
                    <input
                      type="date"
                      className="bg-white shadow-lg border border-gray-200 rounded-md p-2"
                    />
                  </div>

                  {/* Order End Date */}
                  <div className="flex flex-col">
                    <label className="mb-1 text-gray-600 font-medium text-xs">
                      Order End Date
                    </label>
                    <input
                      type="date"
                      className="bg-white shadow-lg border border-gray-200 rounded-md p-2"
                    />
                  </div>
                </div>

                {/* Courses Section */}
                <div className="mt-2 space-y-3">
                  {courses.map((course, index) => (
                    <div
                      key={index}
                      className="grid grid-cols-3 gap-4 items-center"
                    >
                      {/* Course Category */}
                      <div className="flex flex-col">
                        <label className="mb-1 text-gray-600 font-medium text-xs">
                          Course Category
                        </label>
                        <select className="bg-white shadow-lg border border-gray-200 rounded-md p-2">
                          <option>Select Category</option>
                          {categories.map((cat, i) => (
                            <option key={i}>{cat}</option>
                          ))}
                        </select>
                      </div>

                      {/* Course Type */}
                      <div className="flex flex-col">
                        <label className="mb-1 text-gray-600 font-medium text-xs">
                          Course Type
                        </label>
                        <select className="bg-white shadow-lg border border-gray-200 rounded-md p-2">
                          <option>Select Type</option>
                          {courseTypes.map((t, i) => (
                            <option key={i}>{t}</option>
                          ))}
                        </select>
                      </div>

                      {/* Quantity */}
                      <div className="flex flex-col">
                        <label className="mb-1 text-gray-600 font-medium text-xs">
                          Quantity
                        </label>
                        <input
                          type="number"
                          placeholder="Qty"
                          className="bg-white shadow-lg border border-gray-200 rounded-md p-2"
                        />
                      </div>

                      {/* Price */}
                      <div className="">
                        <label className="mb-1 text-gray-600 font-medium text-xs">
                          Price Per Unit
                        </label>
                        <input
                          type="number"
                          placeholder="Price"
                          className="bg-white shadow-lg border border-gray-200 rounded-md p-2"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Upload */}
            <div className="mt-4">
              <label className="text-sm font-medium">Upload LPO</label>
              <input
                type="file"
                className="bg-white shadow-lg border border-gray-200 rounded-md p-2 w-full mt-1"
              />
            </div>

            {/* Buttons */}
            <div className="flex justify-end gap-3 mt-6">
              <button
                className="px-4 py-2 bg-gray-200 rounded"
                onClick={() => setShowModal(false)}
              >
                Cancel
              </button>
              <button className="px-4 py-2 bg-[#d5b038] text-white rounded">
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Orders;