import React, { useState } from "react";
import { Trash2, Eye, MoreHorizontal } from "lucide-react";
import AddDuplicateCardModel from "../components/AddDuplicateCardModel";

const data = [
  {
    id: 4910,
    courseType: "CISRS",
    candidate: "Jordan Stevenson",
    avatar: "🧑‍💼",
    quantity: 1,
    courseNumber: "OS-01",
    printStatus: "Printed",
  },
];

const DuplicateCards = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [showModel, setShowModel] = useState(false)

  const filteredData = data.filter((row) =>
    row.candidate.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-6 bg-white">
      {/* Top controls */}
      <div className="flex justify-between items-center mb-4">
        <div className="flex items-center gap-2">
          <select className="border rounded-sm shadow-sm border-gray-300 px-2 py-1 text-sm">
            <option>Course Type</option>
            <option>UAE Course</option>
            <option>Oversea Course</option>
          </select>

          <select className="border rounded-sm shadow-sm border-gray-300 px-2 py-1 text-sm">
            <option>Certificate Name</option>
            <option>CISRS</option>
            <option>PASMA</option>
            <option>LADDER</option>
            <option>CIS</option>
          </select>

          <button onClick={()=>setShowModel(!showModel)} className="bg-yellow-500 text-white text-sm px-3 py-1 rounded-sm shadow-sm border-gray-300">
            Add Duplicate Card
          </button>
        </div>

        <input
          type="text"
          placeholder="Search"
          className="border rounded-sm shadow-sm border-gray-300 px-3 py-1 text-sm"
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Table */}
      <table className="min-w-full text-sm">
        <thead>
          <tr className="bg-gray-100 text-gray-600 text-left">
            <th className="p-2">
              <input type="checkbox" />
            </th>
            <th className="p-2">Certificate</th>
            <th className="p-2">Course Type</th>
            <th className="p-2">Candidates</th>
            <th className="p-2">Quantity</th>
            <th className="p-2">Course Number</th>
            <th className="p-2">Print Status</th>
            <th className="p-2">Action</th>
          </tr>
        </thead>
        <tbody>
          {filteredData.map((row) => (
            <tr key={row.id} className="border-0 hover:bg-gray-50">
              <td className="p-2">
                <input type="checkbox" />
              </td>
              <td className="p-2 text-purple-600 font-semibold hover:underline cursor-pointer">
                #{row.id}
              </td>
              <td className="p-2">{row.courseType}</td>
              <td className="p-2 flex items-center gap-2">
                <span className="text-xl">{row.avatar}</span>
                {row.candidate}
              </td>
              <td className="p-2">{row.quantity}</td>
              <td className="p-2">{row.courseNumber}</td>
              <td className="p-2">
                <span className="bg-green-100 text-green-600 px-2 py-1 rounded text-xs">
                  {row.printStatus}
                </span>
              </td>
              <td className="p-2 flex gap-2 items-center">
                <Trash2 size={16} className="cursor-pointer text-gray-500 hover:text-red-500" />
                <Eye size={16} className="cursor-pointer text-gray-500 hover:text-blue-500" />
                <MoreHorizontal size={16} className="cursor-pointer text-gray-500" />
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Pagination */}
      <div className="flex justify-between items-center mt-4 text-sm text-gray-500">
        <div>Showing 1 to {filteredData.length} of 50 entries</div>
        <div className="flex items-center gap-1">
          <button className="px-2 py-1 border rounded-sm shadow-sm border-gray-300">&laquo;</button>
          {[1, 2, 3, 4, 5, 6].map((num) => (
            <button
              key={num}
              className={`px-2 py-1 border rounded-sm shadow-sm border-gray-300 ${num === 1 ? "bg-purple-600 text-white" : ""}`}
            >
              {num}
            </button>
          ))}
          <button className="px-2 py-1 border rounded-sm shadow-sm border-gray-300">&raquo;</button>
        </div>
      </div>
      {
        showModel && (
          <AddDuplicateCardModel onClose={()=>setShowModel(!showModel)}/>
        )
      }
    </div>
  );
};

export default DuplicateCards;