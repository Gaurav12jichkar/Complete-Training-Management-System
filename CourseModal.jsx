import React, { useState } from "react";
import { X } from "lucide-react";

function CourseModal({ open, onClose }) {
  const [courseType, setCourseType] = useState("uae"); // uae | overseas

  if (!open) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50">
      <div className="bg-white rounded-lg shadow-lg w-[800px] p-6 relative">
        {/* Header */}
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold">Add New Course</h2>
          <button onClick={onClose}>
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Course Type Switch */}
        <div className="flex gap-6 mb-4">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              name="courseType"
              checked={courseType === "uae"}
              onChange={() => setCourseType("uae")}
            />
            <span
              className={`text-sm font-medium ${
                courseType === "uae" ? "text-yellow-600" : "text-gray-600"
              }`}
            >
              UAE COURSE
            </span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              name="courseType"
              checked={courseType === "overseas"}
              onChange={() => setCourseType("overseas")}
            />
            <span
              className={`text-sm font-medium ${
                courseType === "overseas" ? "text-yellow-600" : "text-gray-600"
              }`}
            >
              OVERSEAS COURSE
            </span>
          </label>
        </div>

        {/* Form */}
        <div className="grid grid-cols-2 gap-4">
          {courseType === "uae" && (
            <>
              <div>
                <label className="text-xs font-medium text-gray-600">LPO No</label>
                <input
                  type="text"
                  placeholder="Enter LPO NO"
                  className="w-full border rounded-md px-2 py-1 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600">LPO Type</label>
                <select className="w-full border rounded-md px-2 py-1 text-sm">
                  <option>Select Purchase Order Type</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-medium text-gray-600">Company Name</label>
                <input type="text" className="w-full border rounded-md px-2 py-1 text-sm" />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600">QTY</label>
                <input type="number" className="w-full border rounded-md px-2 py-1 text-sm" />
              </div>

              <div>
                <label className="text-xs font-medium text-gray-600">Price</label>
                <input type="number" className="w-full border rounded-md px-2 py-1 text-sm" />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600">Currency</label>
                <select className="w-full border rounded-md px-2 py-1 text-sm">
                  <option>Currency</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-medium text-gray-600">Branch</label>
                <select className="w-full border rounded-md px-2 py-1 text-sm">
                  <option>Select Branch</option>
                </select>
              </div>
            </>
          )}

          {/* Shared Fields (both UAE & Overseas) */}
          <div>
            <label className="text-xs font-medium text-gray-600">Course Category</label>
            <select className="w-full border rounded-md px-2 py-1 text-sm">
              <option>Select Course Category</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-gray-600">Course Type</label>
            <select className="w-full border rounded-md px-2 py-1 text-sm">
              <option>Select Course Type</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-medium text-gray-600">Start Date</label>
            <input type="date" className="w-full border rounded-md px-2 py-1 text-sm" />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-600">End Date</label>
            <input type="date" className="w-full border rounded-md px-2 py-1 text-sm" />
          </div>

          <div>
            <label className="text-xs font-medium text-gray-600">Center Location</label>
            <select className="w-full border rounded-md px-2 py-1 text-sm">
              <option>Select Center Location</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-gray-600">Center Name</label>
            <select className="w-full border rounded-md px-2 py-1 text-sm">
              <option>Select Center Name</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-medium text-gray-600">Document Instructor</label>
            <select className="w-full border rounded-md px-2 py-1 text-sm">
              <option>Document Instructor</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-gray-600">Actual Instructor</label>
            <select className="w-full border rounded-md px-2 py-1 text-sm">
              <option>Select Instructor</option>
            </select>
          </div>
        </div>

        {/* Checkbox for Overseas */}
        {courseType === "overseas" && (
          <div className="mt-4">
            <label className="flex items-center gap-2 text-sm text-gray-700">
              <input type="checkbox" />
              Send Email to Partner and Instructor
            </label>
          </div>
        )}

        {/* Footer Buttons */}
        <div className="flex justify-between mt-6">
          <button className="px-4 py-1.5 border border-gray-400 rounded-md text-sm text-gray-700 hover:bg-gray-100">
            Previous
          </button>
          <button className="px-4 py-1.5 bg-yellow-600 text-white rounded-md text-sm hover:bg-yellow-700">
            Save
          </button>
        </div>
      </div>
    </div>
  );
}

export default CourseModal;