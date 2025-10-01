
import React, { useState, useEffect } from "react";
import {
  X,
  Phone,
  Edit,
  Printer,
  Mail,
  ChevronDown,
  MapPin,
  User,
  Download,
  Calendar,
  BookOpen,
  Users,
  ShoppingCart,
  UserCheck,
  Trash2,
} from "lucide-react";

function OnViewBooking({ courseData, onClose }) {
  const [open, setOpen] = useState(false);
  const [cwa, setCwa] = useState(false);
  const [delivery, setDelivery] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const openModal = () => setIsModalOpen(true);
  const closeModal = () => setIsModalOpen(false);

  const handSave = () => {
    console.log("Saving certificate...");
    closeModal();
  };

  const handleCancel = () => {
    closeModal();
  };

  const handleDownload = () => {
    console.log("Downloading certificate...");
  };

  const handleEdit = () => {
    console.log("Editing certificate...");
  };

  const handlePrint = () => {
    console.log("Printing certificate...");
  };

  const [courseDetails, setCourseDetails] = useState({
    courseId: "U-002",
    status: "In Progress",
    location: "Simian Abu Dhabi",
    enrolledCandidates: 14,
  });

  const [candidates, setCandidates] = useState([
    {
      id: "SI-003",
      firstName: "Takumi",
      lastName: "Fushiwara",
      dob: "7/20/2001",
      gender: "male",
      cardType: "new",
      cardNo: "",
      employer: "Descoin",
      empId: "DES-1342",
    },
    {
      id: "SI-002",
      firstName: "adnan",
      lastName: "saleem",
      dob: "9/12/1980",
      gender: "male",
      cardType: "renewal",
      cardNo: "",
      employer: "Descoin",
      empId: "fdfdfdfd",
    },
  ]);

  const [adding, setAdding] = useState(false);
  const [newCandidate, setNewCandidate] = useState({
    photo: "",
    firstName: "",
    lastName: "",
    dob: "",
    gender: "",
    cardType: "",
    cardNo: "",
    employer: "",
    empId: "",
  });

  const [invoices, setInvoices] = useState([
    {
      client: "Descoin",
      invoiceNo: "2515",
      date: "7/8/2025",
      qty: 10,
      amount: 2914,
      status: "Awaiting Payment",
    },
  ]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    client: "",
    invoiceNo: "",
    date: "",
    qty: "",
    amount: "",
    status: "Awaiting Payment",
  });

  const handleSaveCandidate = () => {
    if (!newCandidate.firstName) return alert("Enter first name!");
    setCandidates((prev) => [
      ...prev,
      { id: `SI-00${prev.length + 1}`, ...newCandidate },
    ]);
    setNewCandidate({
      photo: "",
      firstName: "",
      lastName: "",
      dob: "",
      gender: "",
      cardType: "",
      cardNo: "",
      employer: "",
      empId: "",
    });
    setAdding(false);
  };

  const handleSaveInvoice = () => {
    setInvoices([...invoices, formData]);
    setShowModal(false);
    setFormData({
      client: "",
      invoiceNo: "",
      date: "",
      qty: "",
      amount: "",
      status: "Awaiting Payment",
    });
  };

  useEffect(() => {
    if (courseData) setCourseDetails(courseData);
  }, [courseData]);

  return (
    <div className="bg-gray-50 min-h-screen overflow-auto p-4">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Header Card */}
        <div className="lg:col-span-4 bg-white rounded-lg shadow-sm border p-6">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
            {/* Course ID + Status */}
            <div className="flex items-center gap-4">
              <div className="bg-blue-600 text-white px-3 py-1 rounded font-bold text-sm">
                CISRS
              </div>
              <div className="flex items-center gap-3">
                <span className="text-2xl font-bold">
                  {courseDetails.courseId}
                </span>
                <span className="bg-yellow-500 text-white px-2 py-1 rounded text-xs font-medium">
                  {courseDetails.status}
                </span>
              </div>
            </div>

            {/* Status Select + Print */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <div className="text-sm">
                <div className="text-gray-600 mb-1">COURSE STATUS</div>
                <select
                  className="border border-gray-300 rounded px-3 py-1 bg-white text-sm"
                  value={courseDetails.status}
                  onChange={(e) =>
                    setCourseDetails({
                      ...courseDetails,
                      status: e.target.value,
                    })
                  }
                >
                  <option>In Progress</option>
                  <option>Completed</option>
                  <option>on hold</option>
                  <option>Cancelled</option>
                </select>
              </div>
              <button className="bg-blue-600 text-white px-4 py-2 rounded text-sm font-medium flex items-center gap-2">
                <svg
                  className="w-4 h-4"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path d="M4 3a2 2 0 100 4h12a2 2 0 100-4H4z" />
                  <path
                    fillRule="evenodd"
                    d="M3 8h14v7a2 2 0 01-2 2H5a2 2 0 01-2-2V8zm5 3a1 1 0 011-1h2a1 1 0 110 2H9a1 1 0 01-1-1z"
                    clipRule="evenodd"
                  />
                </svg>
                Print Report
              </button>
            </div>
          </div>

          {/* Location + Candidates */}
          <div className="mt-4 flex flex-wrap gap-6">
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <MapPin className="w-4 h-4" />
              <span className="font-medium">LOCATION</span>
              <span className="ml-1">{courseDetails.location}</span>
            </div>

            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Users className="w-4 h-4" />
              <span className="font-medium">CANDIDATES</span>
              <span className="ml-1">
                {courseDetails.enrolledCandidates} Enrolled
              </span>
            </div>
          </div>
        </div>

        {/* Course Details */}
        <div className="bg-white rounded-lg shadow-sm border p-6 flex flex-col">
          <div className="flex items-center gap-3 mb-4">
            <BookOpen className="w-5 h-5 text-blue-500" />
            <h3 className="font-semibold text-gray-900">Course Details</h3>
          </div>
          <div className="space-y-4 flex-1">
            <div>
              <div className="text-xs text-gray-600 uppercase tracking-wide mb-1">
                CENTER ID
              </div>
              <div className="font-medium">975</div>
            </div>
            <div>
              <div className="text-xs text-gray-600 uppercase tracking-wide mb-1">
                COURSE CATEGORY
              </div>
              <div className="font-medium">CISRS - Level Four</div>
            </div>
            <div>
              <div className="text-xs text-gray-600 uppercase tracking-wide mb-1">
                DURATION
              </div>
              <div className="font-medium">7/9/2025 - 7/14/2025</div>
            </div>
          </div>
        </div>

        {/* Instructor */}
        <div className="bg-white rounded-lg shadow-sm border p-6 flex flex-col">
          <div className="flex items-center gap-3 mb-4">
            <User className="w-5 h-5 text-green-500" />
            <h3 className="font-semibold text-gray-900">Instructor</h3>
          </div>
          <div className="space-y-4 flex-1">
            <div>
              <div className="text-xs text-gray-600 uppercase tracking-wide mb-1">
                FULL NAME
              </div>
              <div className="font-medium">eyed vasig</div>
              <div className="text-xs text-gray-500">ID: 0123145948</div>
            </div>
            <div>
              <div className="text-xs text-gray-600 uppercase tracking-wide mb-1">
                CONTACT
              </div>
              <div className="font-medium">2147483647</div>
            </div>
            <div>
              <div className="text-xs text-gray-600 uppercase tracking-wide mb-1">
                EMAIL
              </div>
              <div className="font-medium text-xs">eyedvasig@gmail.com</div>
            </div>
          </div>
        </div>

        {/* Order Details */}
        <div className="bg-white rounded-lg shadow-sm border p-6 flex items-center justify-center">
          <div className="text-gray-500 text-sm">
            No order details available
          </div>
        </div>

        {/* Client Details */}
        <div className="bg-white rounded-lg shadow-sm border p-6 flex flex-col">
          <div className="flex items-center gap-3 mb-4">
            <UserCheck className="w-5 h-5 text-purple-500" />
            <h3 className="font-semibold text-gray-900">Client Details</h3>
          </div>
          <div className="flex flex-col justify-between flex-1">
            <div>
              <div className="text-xs text-gray-600 uppercase tracking-wide mb-1">
                CLIENT NAME
              </div>
              <div className="font-medium">Descoin</div>
            </div>
            <div className="pt-4 text-center">
              <div className="text-2xl font-bold text-blue-600">14</div>
              <div className="text-xs text-gray-600 uppercase tracking-wide">
                TOTAL
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        {/* <div className="lg:col-span-4 bg-white rounded-lg shadow-sm border p-6 flex flex-wrap gap-4">
          <button className="bg-yellow-500 text-white px-4 py-2 rounded text-sm font-medium">
            + Add PO
          </button>
          <button className="bg-white text-gray-700 px-4 py-2 rounded text-sm font-medium border flex items-center gap-2">
            <Users className="w-4 h-4" /> Add CWA
          </button>
          <button className="bg-white text-gray-700 px-4 py-2 rounded text-sm font-medium border flex items-center gap-2">
            <BookOpen className="w-4 h-4" /> Course Completion
          </button>
          <button className="bg-white text-gray-700 px-4 py-2 rounded text-sm font-medium border flex items-center gap-2">
            <Calendar className="w-4 h-4" /> Delivery
          </button>
        </div> */}

        <div className="lg:col-span-4 bg-white rounded-lg shadow-sm border p-6 flex flex-wrap gap-4">
          <button
            onClick={() => setOpen(true)}
            className="bg-yellow-500 text-white px-4 py-2 rounded text-sm font-medium"
          >
            + Add PO
          </button>
          <button
            onClick={() => setCwa(true)}
            className="bg-white text-gray-700 px-4 py-2 rounded text-sm font-medium border flex items-center gap-2"
          >
            <Users className="w-4 h-4" /> Add CWA
          </button>
          <button
            onClick={openModal}
            className="bg-white text-gray-700 px-4 py-2 rounded text-sm font-medium border flex items-center gap-2"
          >
            <BookOpen className="w-4 h-4" /> Course Completion
          </button>
          <button
            onClick={() => setDelivery(true)}
            className="bg-white text-gray-700 px-4 py-2 rounded text-sm font-medium border flex items-center gap-2"
          >
            <Calendar className="w-4 h-4" /> Delivery
          </button>
        </div>
        {/* Candidate Table */}
        <div className="lg:col-span-4 bg-white rounded-lg shadow-sm border p-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
            <h2 className="text-lg font-semibold text-gray-900">
              Candidate Lists
            </h2>
            <button
              className="bg-yellow-500 text-white px-4 py-2 rounded text-sm font-medium"
              onClick={() => setAdding(true)}
            >
              + Add Candidate
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b border-gray-200">
                  {[
                    "ID",
                    "Photo",
                    "First Name",
                    "Second Name",
                    "DOB",
                    "Gender",
                    "Card Type",
                    "Card No",
                    "Employer",
                    "Emp. ID",
                    "Status",
                    "Delete",
                  ].map((h) => (
                    <th
                      key={h}
                      className="text-left py-3 px-4 font-medium text-gray-600 text-sm"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {candidates.map((c) => (
                  <tr
                    key={c.id}
                    className="border-b border-gray-100 hover:bg-gray-50"
                  >
                    <td className="py-3 px-4 text-sm">{c.id}</td>
                    <td className="py-3 px-4">
                      <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center">
                        <User className="w-5 h-5 text-gray-500" />
                      </div>
                    </td>
                    <td className="py-3 px-4 text-sm">{c.firstName}</td>
                    <td className="py-3 px-4 text-sm">{c.lastName}</td>
                    <td className="py-3 px-4 text-sm">{c.dob}</td>
                    <td className="py-3 px-4 text-sm">{c.gender}</td>
                    <td className="py-3 px-4 text-sm">{c.cardType}</td>
                    <td className="py-3 px-4 text-sm">{c.cardNo}</td>
                    <td className="py-3 px-4 text-sm">{c.employer}</td>
                    <td className="py-3 px-4 text-sm">{c.empId}</td>
                    <td className="py-3 px-4">
                      <select className="border border-gray-300 rounded px-2 py-1 text-xs">
                        <option>P...</option>
                      </select>
                    </td>
                    <td className="py-3 px-4">
                      <button className="text-red-500 hover:text-red-700">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}

                {adding && (
                  <tr className="bg-gray-50">
                    <td className="py-3 px-4 text-sm text-gray-400">Auto</td>
                    <td className="py-3 px-4">
                      <input type="file" className="w-16 text-xs" />
                    </td>
                    <td className="py-3 px-4">
                      <input
                        type="text"
                        className="border p-1 rounded w-full text-sm"
                        placeholder="First Name"
                        value={newCandidate.firstName}
                        onChange={(e) =>
                          setNewCandidate({
                            ...newCandidate,
                            firstName: e.target.value,
                          })
                        }
                      />
                    </td>
                    <td className="py-3 px-4">
                      <input
                        type="text"
                        className="border p-1 rounded w-full text-sm"
                        placeholder="Last Name"
                        value={newCandidate.lastName}
                        onChange={(e) =>
                          setNewCandidate({
                            ...newCandidate,
                            lastName: e.target.value,
                          })
                        }
                      />
                    </td>
                    <td className="py-3 px-4">
                      <input
                        type="date"
                        className="border p-1 rounded w-full text-sm"
                        value={newCandidate.dob}
                        onChange={(e) =>
                          setNewCandidate({
                            ...newCandidate,
                            dob: e.target.value,
                          })
                        }
                      />
                    </td>
                    <td className="py-3 px-4">
                      <select
                        className="border p-1 rounded w-full text-sm"
                        value={newCandidate.gender}
                        onChange={(e) =>
                          setNewCandidate({
                            ...newCandidate,
                            gender: e.target.value,
                          })
                        }
                      >
                        <option value="">Select</option>
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                      </select>
                    </td>
                    <td className="py-3 px-4">
                      <select
                        className="border p-1 rounded w-full text-sm"
                        value={newCandidate.cardType}
                        onChange={(e) =>
                          setNewCandidate({
                            ...newCandidate,
                            cardType: e.target.value,
                          })
                        }
                      >
                        <option value="">Type</option>
                        <option value="new">New</option>
                        <option value="renewal">Renewal</option>
                      </select>
                    </td>
                    <td className="py-3 px-4">
                      <input
                        type="text"
                        className="border p-1 rounded w-full text-sm"
                        placeholder="Card No"
                        value={newCandidate.cardNo}
                        onChange={(e) =>
                          setNewCandidate({
                            ...newCandidate,
                            cardNo: e.target.value,
                          })
                        }
                      />
                    </td>
                    <td className="py-3 px-4">
                      <input
                        type="text"
                        className="border p-1 rounded w-full text-sm"
                        placeholder="Employer"
                        value={newCandidate.employer}
                        onChange={(e) =>
                          setNewCandidate({
                            ...newCandidate,
                            employer: e.target.value,
                          })
                        }
                      />
                    </td>
                    <td className="py-3 px-4">
                      <input
                        type="text"
                        className="border p-1 rounded w-full text-sm"
                        placeholder="Employer ID"
                        value={newCandidate.empId}
                        onChange={(e) =>
                          setNewCandidate({
                            ...newCandidate,
                            empId: e.target.value,
                          })
                        }
                      />
                    </td>
                    <td className="py-3 px-4"></td>
                    <td className="py-3 px-4">
                      <div className="flex gap-2">
                        <button
                          onClick={handleSaveCandidate}
                          className="bg-green-500 text-white px-2 py-1 rounded text-xs"
                        >
                          ✓
                        </button>
                        <button
                          onClick={() => setAdding(false)}
                          className="bg-red-500 text-white px-2 py-1 rounded text-xs"
                        >
                          ✕
                        </button>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Upload Certificates Section */}
        <div className="lg:col-span-4 bg-white rounded-lg shadow-sm border p-6 mt-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Upload Certificates
          </h2>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b border-gray-200">
                  {[
                    "First Name",
                    "Last Name",
                    "Status",
                    "Printing",
                    "Card",
                    "Card No",
                    "Certificate",
                    "Certificate No",
                  ].map((h) => (
                    <th
                      key={h}
                      className="text-left py-3 px-4 font-medium text-gray-600 text-sm"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {candidates.map((c) => (
                  <tr
                    key={c.id}
                    className="border-b border-gray-100 hover:bg-gray-50"
                  >
                    <td className="py-3 px-4 text-sm">{c.firstName}</td>
                    <td className="py-3 px-4 text-sm">{c.lastName}</td>
                    <td className="py-3 px-4">
                      <select className="border border-gray-300 rounded px-2 py-1 text-xs">
                        <option>Applied</option>
                        <option>Rejected</option>
                        <option>Approved</option>
                      </select>
                    </td>
                    <td className="py-3 px-4">
                      <select className="border border-gray-300 rounded px-2 py-1 text-xs">
                        <option>Printed</option>
                        <option>Not Printed</option>
                      </select>
                    </td>
                    <td className="py-3 px-4">
                      <input type="file" className="w-16 text-xs" />
                    </td>
                    <td className="py-3 px-4">
                      <input
                        type="text"
                        className="border p-1 rounded w-full text-sm"
                        placeholder="Card No"
                      />
                    </td>
                    <td className="py-3 px-4">
                      <input type="file" className="w-16 text-xs" />
                    </td>
                    <td className="py-3 px-4">
                      <input
                        type="text"
                        className="border p-1 rounded w-full text-sm"
                        placeholder="Certificate No"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Attendance Section */}
        <div className="lg:col-span-4 bg-white rounded-lg shadow-sm border p-6 mt-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Attendance
          </h2>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-medium text-gray-600 text-sm">
                    Full Name
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-gray-600 text-sm">
                    8 Jul
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-gray-600 text-sm">
                    9 Jul
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-gray-600 text-sm">
                    10 Jul
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-gray-600 text-sm">
                    11 Jul
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-gray-600 text-sm">
                    12 Jul
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-gray-600 text-sm">
                    13 Jul
                  </th>
                </tr>
              </thead>
              <tbody>
                {candidates.map((c) => (
                  <tr
                    key={c.id}
                    className="border-b border-gray-100 hover:bg-gray-50"
                  >
                    <td className="py-3 px-4 text-sm">{`${c.firstName} ${c.lastName}`}</td>
                    {[
                      "8 Jul",
                      "9 Jul",
                      "10 Jul",
                      "11 Jul",
                      "12 Jul",
                      "13 Jul",
                    ].map((d) => (
                      <td key={d} className="py-3 px-4">
                        <select className="border border-gray-300 rounded px-2 py-1 text-xs">
                          <option value="unmarked">Unmarked</option>
                          <option value="present">Present</option>
                          <option value="absent">Absent</option>
                        </select>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Course Paper Work & Assessment Section */}
        <div className="lg:col-span-4 grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
          {/* Course Paper Work */}
          <div className="bg-white rounded-lg shadow-sm border p-6 min-h-[20rem]">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold text-gray-900">
                Course Paper Work
              </h2>
              <label className="bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded text-sm font-medium cursor-pointer">
                Add Paperwork
                <input
                  type="file"
                  multiple
                  className="hidden"
                  onChange={(e) => {
                    const files = Array.from(e.target.files);
                    console.log("Paperwork files:", files);
                  }}
                />
              </label>
            </div>
            <div className="space-y-3">
              {/* Dynamically list uploaded files */}
              <div className="flex items-center justify-between">
                <span className="text-sm text-blue-600 cursor-pointer hover:underline">
                  SampleFile.pdf
                </span>
                <div className="flex items-center gap-3">
                  <button className="text-red-500 hover:text-red-700">
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  </button>
                  <button className="text-green-500 hover:text-green-700">
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M12 12V4m0 0L8 8m4-4l4 4"
                      />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Course Assessment */}
          <div className="bg-white rounded-lg shadow-sm border p-6 min-h-[20rem]">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold text-gray-900">
                Course Assessment
              </h2>
              <label className="bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded text-sm font-medium cursor-pointer">
                Add Assessment
                <input
                  type="file"
                  multiple
                  className="hidden"
                  onChange={(e) => {
                    const files = Array.from(e.target.files);
                    console.log("Assessment files:", files);
                  }}
                />
              </label>
            </div>
            <div className="text-gray-500 text-sm">No assessment uploaded</div>
          </div>
        </div>

        {/* Payment Details Section */}
        <div className="lg:col-span-4 p-6 bg-white rounded-lg shadow-sm border mt-6">
          {/* Header + Add Button */}
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-gray-900">
              Payment Details
            </h2>
            <button
              onClick={() => setShowModal(true)}
              className="bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded text-sm font-medium"
            >
              Add Invoice
            </button>
          </div>

          {/* Table */}
          <div className="overflow-x-auto border rounded-md">
            <table className="min-w-full divide-y divide-gray-200 text-sm">
              <thead className="bg-gray-50">
                <tr>
                  {[
                    "Client",
                    "Invoice No",
                    "Date",
                    "QTY",
                    "Amount",
                    "Status",
                  ].map((head) => (
                    <th
                      key={head}
                      className="px-4 py-2 text-left font-medium text-gray-700"
                    >
                      {head}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {invoices.map((inv, i) => (
                  <tr key={i} className="bg-amber-50 border-b">
                    <td className="px-4 py-2">{inv.client}</td>
                    <td className="px-4 py-2">{inv.invoiceNo}</td>
                    <td className="px-4 py-2">{inv.date}</td>
                    <td className="px-4 py-2">{inv.qty}</td>
                    <td className="px-4 py-2">{inv.amount}</td>
                    <td className="px-4 py-2">
                      <select
                        value={inv.status}
                        onChange={(e) => {
                          const updated = [...invoices];
                          updated[i].status = e.target.value;
                          setInvoices(updated);
                        }}
                        className="border border-yellow-400 rounded px-2 py-1 bg-white focus:outline-none"
                      >
                        <option>Awaiting Payment</option>
                        <option>Not Paid</option>
                        <option>Paid</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Modal */}
          {showModal && (
            <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
              <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-lg relative">
                <button
                  onClick={() => setShowModal(false)}
                  className="absolute top-2 right-3 text-gray-400 hover:text-black text-2xl"
                >
                  ×
                </button>
                <h3 className="text-lg font-semibold mb-4">Payment Details</h3>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">
                      Client
                    </label>
                    <select
                      className="w-full border rounded px-2 py-1"
                      value={formData.client}
                      onChange={(e) =>
                        setFormData({ ...formData, client: e.target.value })
                      }
                    >
                      <option value="">Select Client</option>
                      <option>Descoin</option>
                      <option>Other Client</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">
                      Invoice No
                    </label>
                    <input
                      className="w-full border rounded px-2 py-1"
                      value={formData.invoiceNo}
                      onChange={(e) =>
                        setFormData({ ...formData, invoiceNo: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">
                      Invoice Date
                    </label>
                    <input
                      type="date"
                      className="w-full border rounded px-2 py-1"
                      value={formData.date}
                      onChange={(e) =>
                        setFormData({ ...formData, date: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">
                      QTY
                    </label>
                    <input
                      type="number"
                      className="w-full border rounded px-2 py-1"
                      value={formData.qty}
                      onChange={(e) =>
                        setFormData({ ...formData, qty: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">
                      Amount
                    </label>
                    <input
                      type="number"
                      className="w-full border rounded px-2 py-1"
                      value={formData.amount}
                      onChange={(e) =>
                        setFormData({ ...formData, amount: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-3 mt-6">
                  <button
                    onClick={() => setShowModal(false)}
                    className="bg-gray-200 hover:bg-gray-300 text-gray-800 px-4 py-2 rounded"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveInvoice}
                    className="bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded"
                  >
                    Save
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {open && (
          <div className="fixed inset-0 z-50 flex items-center justify-center">
            {/* Background overlay with blur + dim */}
            <div
              className="absolute inset-0 bg-transparent bg-opacity-80 backdrop-blur-sm transition-all"
              onClick={() => setOpen(false)}
            ></div>

            {/* Modal */}
            <div className="relative bg-white rounded-xl shadow-2xl w-[90%] max-w-lg p-6 z-10">
              <h2 className="text-xl font-semibold mb-4">Add Purchase Order</h2>

              {/* Form */}
              <form className="space-y-4">
                <div>
                  <label className="block text-gray-700 font-medium">
                    Branch
                  </label>
                  <input
                    type="text"
                    placeholder="Branch"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-yellow-500 outline-none shadow-sm"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 font-medium">
                    NOCN Number
                  </label>
                  <input
                    type="text"
                    placeholder="NOCN Number"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-yellow-500 outline-none shadow-sm"
                  />
                </div>

                {/* Buttons */}
                <div className="flex justify-end gap-4 mt-6">
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300 transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2 bg-yellow-500 text-white font-semibold rounded-lg shadow hover:bg-yellow-600 transition"
                  >
                    Save
                  </button>
                </div>
              </form>

              {/* Close (X) button top-right */}
              <button
                className="absolute top-3 right-3 text-gray-500 hover:text-gray-700"
                onClick={() => setOpen(false)}
              >
                ✕
              </button>
            </div>
          </div>
        )}

        {cwa && (
          <div className="fixed inset-0 z-50 flex items-center justify-center">
            {/* Background overlay with blur + dim */}
            <div
              className="absolute inset-0 bg-transparent bg-opacity-80 backdrop-blur-sm transition-all"
              onClick={() => setCwa(false)}
            ></div>

            {/* Modal */}
            <div className="relative bg-white rounded-xl shadow-2xl w-[90%] max-w-lg p-6 z-10">
              <h2 className="text-xl font-semibold mb-4">Add CWA</h2>

              {/* Form */}
              <form className="space-y-4">
                <div>
                  <label className="block text-gray-700 font-medium">
                    PO Number
                  </label>
                  <input
                    type="text"
                    placeholder="PO Number"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-yellow-500 outline-none shadow-sm"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 font-medium">
                    CWA Number
                  </label>
                  <input
                    type="text"
                    placeholder="CWA Number"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-yellow-500 outline-none shadow-sm"
                  />
                </div>

                {/* Buttons */}
                <div className="flex justify-end gap-4 mt-6">
                  <button
                    type="button"
                    onClick={() => setCwa(false)}
                    className="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300 transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2 bg-yellow-500 text-white font-semibold rounded-lg shadow hover:bg-yellow-600 transition"
                  >
                    Save
                  </button>
                </div>
              </form>

              {/* Close (X) button top-right */}
              <button
                className="absolute top-3 right-3 text-gray-500 hover:text-gray-700"
                onClick={() => setCwa(false)}
              >
                ✕
              </button>
            </div>
          </div>
        )}

        {delivery && (
          <div className="fixed  inset-0 z-50 flex items-start md:items-center justify-center px-4 md:px-6 py-8 md:py-12">
            <div
              className="absolute inset-0 bg-transparent bg-opacity-80 backdrop-blur-sm transition-all"
              onClick={() => setDelivery(false)}
            />
            <div className="relative w-full max-w-4xl bg-white rounded-md shadow-2xl border border-gray-100 transform transition-all duration-200 ease-out">
              <div className="flex items-start justify-between px-6 py-4 border-b border-gray-100">
                <h3 className="text-lg md:text-xl font-semibold text-slate-800">
                  Delivery Management
                </h3>
                <button
                  onClick={() => setDelivery(false)}
                  className="text-slate-500 hover:text-slate-700 text-xl"
                >
                  ×
                </button>
              </div>

              <div className="px-6 py-6 md:px-8 md:py-8">
                <div className="flex flex-col items-center gap-4 py-8">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-14 w-14 text-slate-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.5"
                      d="M9 12h6M9 16h6M9 8h6M5 7h.01M5 12h.01M5 17h.01M17 5h2a2 2 0 012 2v10a2 2 0 01-2 2h-2M7 5h10l2 4v8a2 2 0 01-2 2H7a2 2 0 01-2-2V7a2 2 0 012-2z"
                    />
                  </svg>
                  <h4 className="text-slate-700 text-lg font-medium">
                    No invoices found
                  </h4>
                  <p className="text-slate-400 max-w-xl text-center">
                    There are no invoices available for delivery at this time.
                    Check if you have missed any requirements.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}


        {isModalOpen && (
          <div className="fixed inset-0 bg-transparent  backdrop-blur-sm transition-all bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
              <div className="flex items-center justify-between p-6 border-b bg-gray-50">
                <h1 className="text-xl font-semibold text-gray-900">
                  Course Completion Certificate
                </h1>
                <div className="flex items-center space-x-3">
                  <button
                    onClick={handleDownload}
                    className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors text-sm"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download</span>
                  </button>
                  <button
                    onClick={handleEdit}
                    className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors text-sm"
                  >
                    <Edit className="w-4 h-4" />
                    <span>Edit</span>
                  </button>
                  <button
                    onClick={handlePrint}
                    className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors text-sm"
                  >
                    <Printer className="w-4 h-4" />
                    <span>Print</span>
                  </button>
                  <button
                    onClick={closeModal}
                    className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                  >
                    <X className="w-5 h-5 text-gray-500" />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                <div className="space-y-4">
                  <h2 className="text-2xl font-bold text-gray-900">
                    INTERSCAFF For Security Training LLC
                  </h2>

                  <div className="text-gray-700 space-y-1">
                    <p>Warehouse No. WH B1. P3,</p>
                    <p>13, An Nethath, 1st Street, Mussafah - M44,</p>
                    <p>P.O Box: 90908, Abu Dhabi, UAE. TRN: 100293945000003</p>
                    <p>Tel: +971 (0) 2 668 8765</p>
                    <p>
                      Email: info@simianinternational.com Web:
                      www.simianinternational.com
                    </p>
                  </div>
                </div>

                <div className="space-y-4 pt-4 border-t">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">
                      Subject: Course Completion Letter
                    </h3>
                    <p className="text-gray-700 mt-2">PO Ref: PO-00089</p>
                  </div>

                  <div className="space-y-4">
                    <p className="text-gray-700">Dear Sir/Madam,</p>
                    <p className="text-gray-700 leading-relaxed">
                      We hereby confirm that below listed candidate(s) have
                      successfully completed below mentioned CISRS training with
                      us as per ADNOC Standards. Certificates for the said
                      training are under process and it will take minimum 5
                      (five) weeks to arrive from the UK.
                    </p>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="bg-gray-100">
                        <th className="border border-gray-300 px-4 py-3 text-left font-semibold text-gray-900">
                          Candidate Name
                        </th>
                        <th className="border border-gray-300 px-4 py-3 text-left font-semibold text-gray-900">
                          Course Name
                        </th>
                        <th className="border border-gray-300 px-4 py-3 text-left font-semibold text-gray-900">
                          Course Start Date
                        </th>
                        <th className="border border-gray-300 px-4 py-3 text-left font-semibold text-gray-900 relative">
                          <div className="flex items-center justify-between">
                            <span>Course End Date</span>
                            <ChevronDown className="w-4 h-4 text-gray-500" />
                          </div>
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td className="border border-gray-300 px-4 py-3 text-gray-700">
                          John Doe
                        </td>
                        <td className="border border-gray-300 px-4 py-3 text-gray-700">
                          CISRS Training
                        </td>
                        <td className="border border-gray-300 px-4 py-3 text-gray-700">
                          01 Apr 2025
                        </td>
                        <td className="border border-gray-300 px-4 py-3 text-gray-700 relative">
                          <div className="flex items-center justify-between">
                            <span>08 Apr 2025</span>
                            <ChevronDown className="w-4 h-4 text-gray-400" />
                          </div>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div> 
                 <h1 className="text-[#636467] text-xl font-semibold"> This letter is valid till 09 May 2025 Only (Unless advised). </h1>

                     <p className="text-[#6e727a]">For any query, please feel free to Contact: +971 2 668 8765. Yours sincerely,</p>
                 </div>
              </div>

              <div className="flex items-center justify-center space-x-4 p-6 border-t bg-gray-50">
                <button
                  onClick={handSave}
                  className="bg-yellow-500 hover:bg-yellow-600 text-white px-8 py-2 rounded-lg font-medium transition-colors"
                >
                  Save
                </button>
                <button
                  onClick={handleCancel}
                  className="text-gray-700 hover:bg-gray-100 px-8 py-2 rounded-lg font-medium transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default OnViewBooking;
