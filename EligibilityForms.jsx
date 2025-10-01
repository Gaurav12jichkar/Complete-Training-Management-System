import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const API_URL = "http://localhost:5000/api/eligibility";
const BASE_URL = "http://localhost:5000/";

const EligibilityForms = () => {
  const [formData, setFormData] = useState({
    companyName: "",
    courseCategory: "",
    courseType: "",
    instructor: "",
    numCandidates: "",
  });
  const [document, setDocument] = useState(null);
  const [forms, setForms] = useState([]);
  const navigate = useNavigate();

  // ✅ Generic change handler
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // ✅ File change handler (store file + preview name)
  const handleFileChange = (e) => {
    if (e.target.files.length > 0) {
      setDocument(e.target.files[0]);
    }
  };

  // ✅ Fetch forms
  const fetchForms = async () => {
    try {
      const res = await axios.get(API_URL);
      setForms(res.data);
      console.log("Fetched forms:", res.data);
    } catch (err) {
      console.error("❌ Error fetching forms:", err);
    }
  };

  useEffect(() => {
    fetchForms();
  }, []);

  // ✅ Submit form
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = new FormData();
      Object.entries(formData).forEach(([key, value]) => {
        data.append(key, value);
      });
      if (document) data.append("document", document);

      await axios.post(API_URL, data, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      alert("Form submitted successfully!");

      // Reset
      setFormData({
        companyName: "",
        courseCategory: "",
        courseType: "",
        instructor: "",
        numCandidates: "",
      });
      setDocument(null);
      e.target.reset();

      fetchForms();
    } catch (err) {
      console.error("❌ Error submitting form:", err);
    }
  };

  // ✅ Delete form
  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API_URL}/${id}`);
      fetchForms();
    } catch (err) {
      console.error("❌ Error deleting form:", err);
    }
  };

  return (
    <div className=" min-h-screen p-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Eligibility Form Card */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-xl font-bold mb-6 text-gray-800">
            Eligibility Check
          </h2>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Company Name */}
              <div>
                <label
                  htmlFor="companyName"
                  className="block text-sm font-medium text-gray-700"
                >
                  Company Name
                </label>
                <div className="mt-1">
                  <select
                    id="companyName"
                    name="companyName"
                    value={formData.companyName}
                    onChange={handleInputChange}
                    className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-yellow-500 focus:border-yellow-500 sm:text-sm rounded-md shadow-sm border"
                  >
                    <option value="">Select Company Name</option>
                    <option value="Target International LLC">
                      Target International LLC
                    </option>
                  </select>
                </div>
              </div>

              {/* Course Category */}
              <div>
                <label
                  htmlFor="courseCategory"
                  className="block text-sm font-medium text-gray-700"
                >
                  Course Category
                </label>
                <div className="mt-1">
                  <select
                    id="courseCategory"
                    name="courseCategory"
                    value={formData.courseCategory}
                    onChange={handleInputChange}
                    className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-yellow-500 focus:border-yellow-500 sm:text-sm rounded-md shadow-sm border"
                  >
                    <option value="">Select Course Category</option>
                    <option value="CISRS">CISRS</option>
                  </select>
                </div>
              </div>

              {/* Course Type */}
              <div>
                <label
                  htmlFor="courseType"
                  className="block text-sm font-medium text-gray-700"
                >
                  Course Type
                </label>
                <div className="mt-1">
                  <select
                    id="courseType"
                    name="courseType"
                    value={formData.courseType}
                    onChange={handleInputChange}
                    className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-yellow-500 focus:border-yellow-500 sm:text-sm rounded-md shadow-sm border"
                  >
                    <option value="">Select Course Type</option>
                    <option value="Level One">Level One</option>
                  </select>
                </div>
              </div>

              {/* Instructor */}
              <div>
                <label
                  htmlFor="instructor"
                  className="block text-sm font-medium text-gray-700"
                >
                  Instructor
                </label>
                <div className="mt-1">
                  <select
                    id="instructor"
                    name="instructor"
                    value={formData.instructor}
                    onChange={handleInputChange}
                    className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-yellow-500 focus:border-yellow-500 sm:text-sm rounded-md shadow-sm border"
                  >
                    <option value="">Select Instructor Name</option>
                    <option value="syed vasiq">syed vasiq</option>
                  </select>
                </div>
              </div>

              {/* No of Candidates */}
              <div>
                <label
                  htmlFor="numCandidates"
                  className="block text-sm font-medium text-gray-700"
                >
                  No of Candidates
                </label>
                <div className="mt-1">
                  <input
                    type="number"
                    id="numCandidates"
                    name="numCandidates"
                    value={formData.numCandidates}
                    onChange={handleInputChange}
                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-yellow-500 focus:border-yellow-500"
                  />
                </div>
              </div>

              {/* Upload Document */}
              <div>
                <label
                  htmlFor="document"
                  className="block text-sm font-medium text-gray-700"
                >
                  Upload File
                </label>
                <div className="mt-1 flex items-center p-2 rounded-md shadow-sm border border-gray-300">
                  <input
                    type="file"
                    id="document"
                    name="document"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <label
                    htmlFor="document"
                    className="cursor-pointer inline-flex items-center px-4 py-2 bg-gray-100 text-gray-700 rounded-md shadow-sm text-sm font-medium hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-500"
                  >
                    <svg
                      className="w-5 h-5 mr-2"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
                      ></path>
                    </svg>
                    Upload
                  </label>
                  {/* ✅ Show selected file name */}
                  {document && (
                    <span className="ml-2 text-sm text-gray-500 truncate">
                      {document.name}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <div className="mt-6 flex justify-center">
              <button
                type="submit"
                className="inline-flex justify-center py-2 px-8 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-yellow-500 hover:bg-yellow-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-500"
              >
                Submit
              </button>
            </div>
          </form>
        </div>

        {/* Instructors Forms Table */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-xl font-bold mb-4 text-gray-800">
            Instructors Forms
          </h2>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Instructor Name
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Client Name
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Course Category
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Course Type
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Total Candidate
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Add Candidate
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Document
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {forms.map((item) => (
                  <tr key={item.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 text-center">
                      {item.instructor_name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-center">
                      {item.company_name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-center">
                      {item.course_category}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-center">
                      {item.course_type}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-center">
                      {item.num_candidates}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-center">
                      <button
                        className="text-indigo-600 hover:text-indigo-900"
                        onClick={() => navigate(`/addcandidate/${item.id}`)}
                      >
                        Add <span className="text-xs">↗️</span>
                      </button>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-center">
                      <a
                        href={`${BASE_URL}${item.document_path}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-indigo-600 hover:text-indigo-900"
                      >
                        View <span className="text-xs">↗️</span>
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

          </div>
        </div>
      </div>
    </div>
  );
};

export default EligibilityForms;
