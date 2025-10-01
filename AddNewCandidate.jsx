import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";

const API_URL = "http://localhost:5000/api/candidates";
const Base_URL = "http://localhost:5000/";

function AddNewCandidate() {
  const { ecid } = useParams();
  const [candidates, setCandidates] = useState([
    {
      id: 1,
      firstName: "",
      lastName: "",
      dateOfBirth: "",
      status: "",
      reasonNotes: "",
      avatar: null,
    },
  ]);
  const [savedCandidates, setSavedCandidates] = useState([]);

  // 🔹 Fetch saved candidates from backend
  useEffect(() => {
    const fetchCandidates = async () => {
      try {
        const res = await axios.get(`${API_URL}/${ecid}`);
        setSavedCandidates(res.data);
        console.log("Fetched candidates:", res.data);
      } catch (err) {
        console.error("❌ Error fetching candidates:", err);
      }
    };
    fetchCandidates();
  }, [ecid]);

  // ➕ Add Candidate Row
  const addCandidate = () => {
    setCandidates([
      ...candidates,
      {
        id: Date.now(),
        firstName: "",
        lastName: "",
        dateOfBirth: "",
        status: "",
        reasonNotes: "",
        avatar: null,
      },
    ]);
  };

  // ❌ Remove Candidate Row
  const removeCandidate = (id) => {
    if (candidates.length > 1) {
      setCandidates(candidates.filter((c) => c.id !== id));
    }
  };

  // ✏️ Update Candidate Field
  const updateCandidate = (id, field, value) => {
    setCandidates(
      candidates.map((c) => (c.id === id ? { ...c, [field]: value } : c))
    );
  };


  const handleSubmit = async () => {
    try {
      for (const candidate of candidates) {
        const data = new FormData();
        data.append("ec_id", ecid);
        data.append("firstName", candidate.firstName);
        data.append("lastName", candidate.lastName);
        data.append("dateOfBirth", candidate.dateOfBirth);
        data.append("status", candidate.status);
        data.append("reasonNotes", candidate.reasonNotes);
        if (candidate.avatar) data.append("avatar", candidate.avatar);

        await axios.post(API_URL, data, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      }
      alert("✅ Candidates saved successfully!");
      setCandidates([
        {
          id: 1,
          firstName: "",
          lastName: "",
          dateOfBirth: "",
          status: "",
          reasonNotes: "",
          avatar: null,
        },
      ]);

      // Refresh saved candidates
      const res = await axios.get(`${API_URL}/${ecid}`);
      setSavedCandidates(res.data);
      console.log("Fetched candidates:", res.data);
    } catch (err) {
      console.error("❌ Error saving candidates:", err);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-6">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Add Candidates Card */}
        <div className="bg-white rounded-md border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">
              Add Candidates (ECID: {ecid})
            </h2>
          </div>

          <div className="p-6 space-y-6">
            {candidates.map((candidate, index) => (
              <div key={candidate.id} className="space-y-4">
                <div className="grid grid-cols-12 gap-4 items-start">
                  {/* Avatar Upload */}
                  <div className="col-span-1 flex flex-col items-center relative">
                    <div className="w-14 h-14 rounded-full bg-gray-200 flex items-center justify-center text-gray-600 font-medium text-lg overflow-hidden">
                      {candidate.avatar ? (
                        <img
                          src={URL.createObjectURL(candidate.avatar)}
                          alt="Avatar"
                          className="w-14 h-14 object-cover rounded-full"
                        />
                      ) : (
                        candidate.firstName?.charAt(0).toUpperCase() || "C"
                      )}
                    </div>
                    <input
                      type="file"
                      id={`avatar-${candidate.id}`}
                      accept="image/*"
                      onChange={(e) =>
                        updateCandidate(candidate.id, "avatar", e.target.files[0])
                      }
                      className="hidden"
                    />
                    <label
                      htmlFor={`avatar-${candidate.id}`}
                      className="absolute bottom-0 right-0 bg-yellow-500 text-white p-1 rounded-full cursor-pointer"
                    >
                      📷
                    </label>
                  </div>

                  {/* First Name */}
                  <div className="col-span-2">
                    <label className="block text-sm text-gray-700 font-medium">
                      First Name
                    </label>
                    <input
                      type="text"
                      value={candidate.firstName}
                      onChange={(e) =>
                        updateCandidate(candidate.id, "firstName", e.target.value)
                      }
                      placeholder="Enter first name"
                      className="mt-1 w-full text-sm px-3 py-2 border border-gray-300 rounded-md focus:ring-yellow-500 focus:border-yellow-500 outline-none"
                    />
                  </div>

                  {/* Last Name */}
                  <div className="col-span-2">
                    <label className="block text-sm text-gray-700 font-medium">
                      Last Name
                    </label>
                    <input
                      type="text"
                      value={candidate.lastName}
                      onChange={(e) =>
                        updateCandidate(candidate.id, "lastName", e.target.value)
                      }
                      placeholder="Enter last name"
                      className="mt-1 w-full text-sm px-3 py-2 border border-gray-300 rounded-md focus:ring-yellow-500 focus:border-yellow-500 outline-none"
                    />
                  </div>

                  {/* DOB */}
                  <div className="col-span-2">
                    <label className="block text-sm text-gray-700 font-medium">
                      Date of Birth
                    </label>
                    <input
                      type="date"
                      value={candidate.dateOfBirth}
                      onChange={(e) =>
                        updateCandidate(candidate.id, "dateOfBirth", e.target.value)
                      }
                      className="mt-1 w-full text-sm px-3 py-2 border border-gray-300 rounded-md focus:ring-yellow-500 focus:border-yellow-500 outline-none"
                    />
                  </div>

                  {/* Status */}
                  <div className="col-span-2">
                    <label className="block text-sm text-gray-700 font-medium">
                      Status
                    </label>
                    <select
                      value={candidate.status}
                      onChange={(e) =>
                        updateCandidate(candidate.id, "status", e.target.value)
                      }
                      className="mt-1 w-full text-sm px-3 py-2 border border-gray-300 rounded-md focus:ring-yellow-500 focus:border-yellow-500 outline-none"
                    >
                      <option value="">Select status</option>
                      <option value="approved">Approved</option>
                      <option value="rejected">Rejected</option>
                    </select>
                  </div>

                  {/* Remove */}
                  <div className="col-span-1 flex justify-end">
                    <button
                      onClick={() => removeCandidate(candidate.id)}
                      disabled={candidates.length === 1}
                      className="mt-6 text-red-500 border border-red-500 text-xs px-3 py-1 rounded hover:bg-red-50 disabled:opacity-50"
                    >
                      Remove
                    </button>
                  </div>
                </div>

                {/* Reason/Notes */}
                <div className="grid grid-cols-12 gap-4">
                  <div className="col-span-1" />
                  <div className="col-span-8">
                    <label className="block text-sm font-medium text-gray-700">
                      Reason/Notes
                    </label>
                    <textarea
                      rows={2}
                      value={candidate.reasonNotes}
                      onChange={(e) =>
                        updateCandidate(candidate.id, "reasonNotes", e.target.value)
                      }
                      placeholder="Add any additional notes..."
                      className="mt-1 w-full text-sm px-3 py-2 border border-gray-300 rounded-md focus:ring-yellow-500 focus:border-yellow-500 outline-none resize-none"
                    />
                  </div>
                </div>

                {index < candidates.length - 1 && (
                  <hr className="border-gray-200 my-6" />
                )}
              </div>
            ))}

            <div className="flex justify-center">
              <button
                onClick={addCandidate}
                className="px-6 py-2 bg-yellow-500 hover:bg-yellow-600 text-white text-sm font-medium rounded-md"
              >
                Add Candidate
              </button>
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end">
          <button
            onClick={handleSubmit}
            className="px-6 py-2 bg-yellow-500 hover:bg-yellow-600 text-white text-sm font-medium rounded-md"
          >
            Submit
          </button>
        </div>

        {/* ✅ Saved Candidates Table */}
        <div className="bg-white rounded-md shadow-lg p-6">
          <h2 className="text-lg font-semibold mb-4 text-gray-900 text-center">
            Eligible Candidates
          </h2>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 text-sm text-center">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 font-medium text-gray-500 uppercase tracking-wider">
                    ID
                  </th>
                  <th className="px-6 py-3 font-medium text-gray-500 uppercase tracking-wider">
                    First Name
                  </th>
                  <th className="px-6 py-3 font-medium text-gray-500 uppercase tracking-wider">
                    Last Name
                  </th>
                  <th className="px-6 py-3 font-medium text-gray-500 uppercase tracking-wider">
                    DOB
                  </th>
                  <th className="px-6 py-3 font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 font-medium text-gray-500 uppercase tracking-wider">
                    Reason
                  </th>
                  <th className="px-6 py-3 font-medium text-gray-500 uppercase tracking-wider">
                    Avatar
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {savedCandidates.length > 0 ? (
                  savedCandidates.map((c, index) => (
                    <tr key={c.id}>
                      <td className="px-6 py-2">{index + 1}</td>
                      <td className="px-6 py-2">{c.first_name}</td>
                      <td className="px-6 py-2">{c.last_name}</td>
                      <td className="px-6 py-4">
                        {c.date_of_birth ? c.date_of_birth.split("T")[0] : "-"}
                      </td>
                      <td className="px-6 py-2">{c.status}</td>
                      <td className="px-6 py-2">{c.reason_notes}</td>
                      <td className="px-6 py-2">
                        {c.img_path ? (
                          <img
                            src={`${Base_URL}${c.img_path}`}
                            alt="avatar"
                            className="w-10 h-10 rounded-full object-cover mx-auto"
                          />
                        ) : (
                          "-"
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className="py-4 text-gray-500">
                      No candidates available.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AddNewCandidate;
