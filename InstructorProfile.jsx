import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { FaCamera, FaEye, FaTrash } from "react-icons/fa";
import axios from "axios";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:5000/api";
const EXTERNAL_API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";


const InstructorProfile = () => {
  const { id } = useParams();
  const [activeTab, setActiveTab] = useState("edit");
  const [loading, setLoading] = useState(false);
  const [centers, setCenters] = useState([]);
  const [courseCategories, setCourseCategories] = useState([]);
  const [instructor, setInstructor] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [avatarFile, setAvatarFile] = useState(null);

  // Form states
  const [profileForm, setProfileForm] = useState({
    first_name: "",
    last_name: "",
    dob: "",
    phone: "",
    email: "",
    primary_center_id: "",
    language: "",
    registration: "",
    earning_per_student: "",
    bio: "",
    course_levels: [],
  });

  const [documentForm, setDocumentForm] = useState({
    title: "",
    category: "",
    type: "",
    card_number: "",
    issued_by: "",
    issue_date: "",
    expiry_date: "",
    documentFile: null,
  });

  const [passwordForm, setPasswordForm] = useState({
    current_password: "",
    new_password: "",
    confirm_password: "",
  });

  // Course levels state for the UI
  const [courseSelections, setCourseSelections] = useState([]);

  // Fetch data on component mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        await Promise.all([
          fetchCenters(),
          fetchCourseCategories(),
          id ? fetchProfile() : setInstructor(getDefaultInstructor())
        ]);
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  const getDefaultInstructor = () => ({
    first_name: "",
    last_name: "",
    dob: "",
    phone: "",
    email: "",
    primary_center_id: "",
    language: "",
    registration: "",
    earning_per_student: "",
    bio: "",
    image: null,
    course_levels: [],
  });

  // Safe function to get course levels as arrayc
  const getCourseLevelsArray = (courseLevels) => {
    // console.log(courseLevels)

    if (!courseLevels) return [];
    if (Array.isArray(courseLevels)) return courseLevels;
    if (typeof courseLevels === 'string') {
      try {
        const parsed = JSON.parse(courseLevels);
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [];
      }
    }
    return [];
  };

  const fetchCenters = async () => {
    try {
      const res = await axios.get(`${API_BASE}/centers`);
      setCenters(res.data.data || res.data || []);
    } catch (error) {
      console.error("Error fetching centers:", error);
      setCenters([
        { id: "1", name: "Center A" },
        { id: "2", name: "Center B" },
        { id: "3", name: "Center C" },
      ]);
    }
  };

  const fetchCourseCategories = async () => {
    try {
      const res = await axios.get(`${API_BASE}/course-settings/category`);
      const categories = res.data.data || res.data || [];
      console.log("gggh",res.data.data)
         console.log( "fftrdy",res.data)
      setCourseCategories(categories);
    } catch (error) {
      console.error("Error fetching course categories:", error);
      setCourseCategories([
        {
          id: "101",
          name: "Music",
          levels: ["Beginner", "Intermediate", "Advanced"],
        },
        {
          id: "102",
          name: "Dance",
          levels: ["Level 1", "Level 2", "Level 3"],
        },
        { id: "103", name: "Sports", levels: ["Junior", "Senior"] },
      ]);
    }
  };

  const fetchProfile = async () => {
    if (!id) return;
    
    try {
      const res = await axios.get(`${API_BASE}/instructors/${id}/profile`);
      const data = res.data;
      
      // Ensure course_levels is always an array
      const normalizedData = {
        ...data,
        course_levels: getCourseLevelsArray(data.course_levels)
      };
      
      setInstructor(normalizedData);
      setProfileForm(normalizedData);
      setDocuments(data.documents || []);
      
      // Initialize course selections from course_levels
      setCourseSelections(
        normalizedData.course_levels.map((cl, index) => ({
          id: index,
          category: cl.category || "",
          level: cl.level || "",
        }))
      );
    } catch (err) {
      console.error("Error fetching profile:", err);
      try {
        const res = await axios.get(`${API_BASE}/instructors/${id}`);
        const data = res.data;
        
        // Ensure course_levels is always an array
        const normalizedData = {
          ...data,
          course_levels: getCourseLevelsArray(data.course_levels)
        };
        
        setInstructor(normalizedData);
        setProfileForm(normalizedData);
        
        // Initialize course selections from course_levels
        setCourseSelections(
          normalizedData.course_levels.map((cl, index) => ({
            id: index,
            category: cl.category || "",
            level: cl.level || "",
          }))
        );
      } catch (error) {
        console.error("Error fetching basic instructor data:", error);
        alert("Failed to load instructor profile");
      }
    }
  };

  const fetchDocuments = async () => {
    if (!id) return;
    try {
      const res = await axios.get(`${API_BASE}/instructors/${id}/documents`);
      setDocuments(res.data || []);
    } catch (err) {
      console.error("Error fetching documents:", err);
    }
  };

  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    setProfileForm(prev => ({ ...prev, [name]: value }));
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordForm(prev => ({ ...prev, [name]: value }));
  };

  // Course levels handlers
  const handleAddCourse = () => {
    setCourseSelections([
      ...courseSelections,
      { id: Date.now(), category: "", level: "" },
    ]);
  };

  const handleCategoryChange = (index, value) => {
    const updated = [...courseSelections];
    updated[index].category = value;
    updated[index].level = ""; 
    setCourseSelections(updated);
  };

  const handleLevelChange = (index, value) => {
    const updated = [...courseSelections];
    updated[index].level = value;
    setCourseSelections(updated);
  };

  const handleRemoveCourse = (index) => {
    const updated = [...courseSelections];
    updated.splice(index, 1);
    setCourseSelections(updated);
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    if (!id) return;

    setLoading(true);
    try {
      const formData = new FormData();
      
      // Add all profile form fields
      Object.keys(profileForm).forEach(key => {
        if (profileForm[key] !== null && profileForm[key] !== undefined && key !== 'course_levels') {
          formData.append(key, profileForm[key]);
        }
      });

      // Add course levels as JSON string
      formData.append("course_levels", JSON.stringify(
        courseSelections.map(c => ({ category: c.category, level: c.level }))
      ));

      if (avatarFile) {
        formData.append("image", avatarFile);
      }

      await axios.put(`${API_BASE}/instructors/${id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      await fetchProfile();
      setAvatarFile(null);
      alert("Profile updated successfully");
    } catch (err) {
      console.error("Error saving profile:", err);
      alert("Failed to save profile: " + (err.response?.data?.error || err.message));
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordSave = async (e) => {
    e.preventDefault();
    
    if (passwordForm.new_password !== passwordForm.confirm_password) {
      alert("New passwords don't match!");
      return;
    }

    if (passwordForm.new_password.length < 6) {
      alert("Password must be at least 6 characters long");
      return;
    }

    setLoading(true);
    try {
      await axios.put(`${API_BASE}/instructors/${id}/password`, passwordForm);
      
      setPasswordForm({
        current_password: "",
        new_password: "",
        confirm_password: "",
      });
      alert("Password changed successfully");
    } catch (err) {
      console.error("Error changing password:", err);
      alert("Failed to change password: " + (err.response?.data?.error || err.message));
    } finally {
      setLoading(false);
    }
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        alert("Please select an image file");
        return;
      }
      
      if (file.size > 5 * 1024 * 1024) {
        alert("Image size should be less than 5MB");
        return;
      }

      const imageUrl = URL.createObjectURL(file);
      setInstructor(prev => ({ ...prev, profile_image: imageUrl }));

      setAvatarFile(file);
    }
  };

  const handleDocumentChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "documentFile") {
      setDocumentForm(prev => ({ ...prev, documentFile: files?.[0] || null }));
    } else {
      setDocumentForm(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleAddDocument = async (e) => {
    e.preventDefault();

    if (!documentForm.title || !documentForm.category || !documentForm.documentFile) {
      alert("Please fill required fields: Title, Category, and Document File");
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      Object.keys(documentForm).forEach(key => {
        if (documentForm[key] !== null && documentForm[key] !== undefined && key !== 'documentFile') {
          formData.append(key, documentForm[key]);
        }
      });
      formData.append("document", documentForm.documentFile);

      await axios.post(`${API_BASE}/instructors/${id}/documents`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      await fetchDocuments();
      setShowModal(false);
      setDocumentForm({
        title: "",
        category: "",
        type: "",
        card_number: "",
        issued_by: "",
        issue_date: "",
        expiry_date: "",
        documentFile: null,
      });
      alert("Document uploaded successfully");
    } catch (err) {
      console.error("Error uploading document:", err);
      alert("Failed to upload document: " + (err.response?.data?.error || err.message));
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteDocument = async (docId) => {
    if (!window.confirm("Are you sure you want to delete this document?")) return;
    
    setLoading(true);
    try {
      await axios.delete(`${API_BASE}/instructors/${id}/documents/${docId}`);
      await fetchDocuments();
      alert("Document deleted successfully");
    } catch (err) {
      console.error("Error deleting document:", err);
      alert("Failed to delete document: " + (err.response?.data?.error || err.message));
    } finally {
      setLoading(false);
    }
  };

  const getImageUrl = (imagePath) => {
 
   
    if (!imagePath) return "/default-avatar.png";
    
    if (imagePath.startsWith('http')) return imagePath;

   
  
    return `${EXTERNAL_API_BASE}/uploads/instructors/${imagePath}`;
  };

  const resetForms = () => {
    setProfileForm(instructor || getDefaultInstructor());
    setPasswordForm({
      current_password: "",
      new_password: "",
      confirm_password: "",
    });
    // Reset course selections
    if (instructor) {
      setCourseSelections(
        getCourseLevelsArray(instructor.course_levels).map((cl, index) => ({
          id: index,
          category: cl.category || "",
          level: cl.level || "",
        }))
      );
    }
  };

  if (!instructor && id) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-lg">Loading instructor profile...</div>
      </div>
    );
  }

  // Get safe course levels array for display
  const safeCourseLevels = getCourseLevelsArray(instructor?.course_levels);
  // console.log("dfdf", safeCourseLevels)


  return (
    <div className="p-6 flex flex-col lg:flex-row gap-6 max-w-7xl mx-auto">
      {/* Left Profile Card */}
      <div className="w-full lg:w-1/3 bg-white shadow-lg rounded-xl p-6 border border-gray-200">
        <div className="flex flex-col items-center">
          <label htmlFor="avatarUpload" className="relative cursor-pointer group">
            <img
              src={getImageUrl(instructor?.profile_image)}
              //  src=
              alt="avatar"
              className="w-32 h-32 rounded-full object-cover border-4 border-gray-300 group-hover:opacity-80 transition duration-300"
              onError={(e) => {
                e.target.src = "/default-avatar.png";
              }}
            />
            <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-40 rounded-full opacity-0 group-hover:opacity-100 transition duration-300">
              <div className="flex items-center gap-2 text-white">
                <FaCamera className="text-lg" />
                <span className="text-sm font-medium">Change Photo</span>
              </div>
            </div>
            <input 
              type="file" 
              id="avatarUpload" 
              accept="image/*" 
              className="hidden" 
              onChange={handleAvatarChange} 
            />
          </label>

          <h3 className="text-xl font-bold mt-4 text-gray-800">
            {instructor?.first_name} {instructor?.last_name}
          </h3>
          <p className="text-sm text-gray-600 bg-gray-100 px-3 py-1 rounded-full mt-1">
            {instructor?.registration || "No registration number"}
          </p>
        </div>

        {/* Personal Info */}
        <div className="mt-6 space-y-3">
          <h4 className="font-bold text-lg border-b pb-2 text-gray-700">Personal Information</h4>
          <InfoItem label="Full Name" value={`${instructor?.first_name || ''} ${instructor?.last_name || ''}`.trim()} />
          <InfoItem label="Email" value={instructor?.email} />
          <InfoItem label="Phone" value={instructor?.phone} />
          <InfoItem label="Date of Birth" value={instructor?.dob} />
          <InfoItem 
            label="Center" 
            value={centers.find(c => c.id == instructor?.primary_center_id)?.name} 
          />
          <InfoItem label="Languages" value={instructor?.language} />
          <InfoItem label="Earning per Student" value={instructor?.earning_per_student} />
          <InfoItem label="Registration Number" value={instructor?.registration} />
          <InfoItem label="Bio" value={instructor?.bio} isTextArea />
          
          {/* Course Levels - FIXED: Using safeCourseLevels instead of instructor.course_levels directly */}
          <div className="flex flex-col">
            <span className="font-semibold text-gray-700 min-w-[120px]">Course Levels:</span>
            <div className="mt-1 space-y-1">
              {safeCourseLevels.length > 0 ? (
                safeCourseLevels.map((cl, index) => (
                  <span key={index} className="text-gray-600 block">
                    • {cl.category} - {cl.level}
              
                  </span>
                ))
              ) : (
                <span className="text-gray-600">No course levels assigned</span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Right Side Tabs */}
      <div className="w-full lg:w-2/3 bg-white shadow-lg rounded-xl p-6 border border-gray-200">
        {/* Tabs */}
        <div className="flex flex-wrap gap-4 border-b pb-3 mb-6">
          {[
            { id: "edit", label: "Edit Profile" },
            { id: "password", label: "Change Password" },
            { id: "documents", label: "Documents" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`pb-2 px-1 transition duration-200 ${
                activeTab === tab.id 
                  ? "border-b-2 border-yellow-500 text-yellow-600 font-semibold" 
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              {tab.label}
            </button>
          ))}
          {loading && (
            <div className="ml-auto flex items-center text-sm text-gray-500">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-yellow-500 mr-2"></div>
              Loading...
            </div>
          )}
        </div>

        {/* Tab Content */}
        <div className="mt-4">
          {activeTab === "edit" && (
            <ProfileEditForm
              profileForm={profileForm}
              centers={centers}
              courseCategories={courseCategories}
              courseSelections={courseSelections}
              onChange={handleProfileChange}
              onAddCourse={handleAddCourse}
              onCategoryChange={handleCategoryChange}
              onLevelChange={handleLevelChange}
              onRemoveCourse={handleRemoveCourse}
              onSave={handleProfileSave}
              onCancel={resetForms}
              loading={loading}
            />
          )}

          {activeTab === "password" && (
            <PasswordChangeForm
              passwordForm={passwordForm}
              onChange={handlePasswordChange}
              onSave={handlePasswordSave}
              onCancel={() => setPasswordForm({
                current_password: "",
                new_password: "",
                confirm_password: "",
              })}
              loading={loading}
            />
          )}

          {activeTab === "documents" && (
            <DocumentsTab
              documents={documents}
              courseCategories={courseCategories}
              onAddDocument={() => setShowModal(true)}
              onDeleteDocument={handleDeleteDocument}
              instructorId={id}
              apiBase={API_BASE}
              loading={loading}
            />
          )}
        </div>
      </div>

      {/* Add Document Modal */}
      {showModal && (
        <DocumentModal
          documentForm={documentForm}
          courseCategories={courseCategories}
          onChange={handleDocumentChange}
          onSave={handleAddDocument}
          onClose={() => setShowModal(false)}

          loading={loading}
        />
      )}
    </div>
  );
};

// Sub-components remain the same as in your previous code...
// [Keep all the sub-components exactly as they were in your previous code]

// Sub-components for better organization
const InfoItem = ({ label, value, isTextArea = false }) => (
  <div className="flex flex-col sm:flex-row sm:items-start">
    <span className="font-semibold text-gray-700 min-w-[120px]">{label}:</span>
    <span className={`text-gray-600 mt-1 sm:mt-0 ${isTextArea ? 'whitespace-pre-line' : ''}`}>
      {value || "Not provided"}
    </span>
  </div>
);

const ProfileEditForm = ({ 
  profileForm, 
  centers, 
  courseCategories, 
  courseSelections,
  onChange, 
  onAddCourse,
  onCategoryChange,
  onLevelChange,
  onRemoveCourse,
  onSave, 
  onCancel, 
  loading 
}) => (
  <form onSubmit={onSave} className="space-y-6">
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <FormField
        label="First Name"
        name="first_name"
        value={profileForm.first_name}
        onChange={onChange}
        type="text"
        required
      />
      <FormField
        label="Last Name"
        name="last_name"
        value={profileForm.last_name}
        onChange={onChange}
        type="text"
        required
      />
      <FormField
        label="Date of Birth"
        name="dob"
        value={profileForm.dob}
        onChange={onChange}
        type="date"
      />
      <FormField
        label="Phone"
        name="phone"
        value={profileForm.phone}
        onChange={onChange}
        type="tel"
      />
      <FormField
        label="Email"
        name="email"
        value={profileForm.email}
        onChange={onChange}
        type="email"
        required
      />
      <SelectField
        label="Center"
        name="primary_center_id"
        value={profileForm.primary_center_id}
        onChange={onChange}
        options={centers}
        optionValue="id"
        optionLabel="name"
      />
      <FormField
        label="Languages"
        name="language"
        value={profileForm.language}
        onChange={onChange}
        type="text"
        placeholder="e.g., English, Hindi"
      />
      <FormField
        label="Earning per Student"
        name="earning_per_student"
        value={profileForm.earning_per_student}
        onChange={onChange}
        type="text"
        placeholder="e.g., $50"
      />
      <FormField
        label="Registration Number"
        name="registration"
        value={profileForm.registration}
        onChange={onChange}
        type="text"
      />
      <div className="md:col-span-2">
        <FormField
          label="Bio"
          name="bio"
          value={profileForm.bio}
          onChange={onChange}
          type="textarea"
          rows={4}
          placeholder="Tell us about your experience and qualifications..."
        />
      </div>
    </div>

    {/* Course Levels Section - Matching AddInstructorModal */}
    <div className="mt-6">
      <label className="block text-sm font-medium mb-2 text-gray-700">
        Course Category & Levels
      </label>
      <div className="space-y-3">
        {courseSelections.map((row, idx) => {
          const category = courseCategories.find(
            (c) => String(c.name) === String(row.category)
          );

          const usedLevels = courseSelections
            .filter(
              (sel, sIdx) =>
                sIdx !== idx && sel.category === row.category && sel.level
            )
            .map((sel) => sel.level);

          const availableLevels =
            category?.levels?.filter((lvl) => !usedLevels.includes(lvl)) || [];

        {/* console.log("fdf", availableLevels, courseSelections) */}
          return (
            <div key={row.id} className="flex gap-3 items-center">
              <select
                className="border border-gray-300 rounded-lg px-3 py-2 flex-1"
                value={row.category}
                onChange={(e) => onCategoryChange(idx, e.target.value)}
              >
                <option value="">Select Category</option>
                {courseCategories.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>

              <select
                className="border border-gray-300 rounded-lg px-3 py-2 flex-1"
                value={row.level}
                onChange={(e) => onLevelChange(idx, e.target.value)}
                disabled={!row.category}
              >
                <option value="">Select Level</option>
                {availableLevels.map((lvl, i) => (
                  <option key={i} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>

              <button
                type="button"
                className="text-red-500 hover:text-red-700 p-2"
                onClick={() => onRemoveCourse(idx)}
                disabled={courseSelections.length <= 1}
              >
                ❌
              </button>
            </div>
          );
        })}
      </div>

      <button
        type="button"
        className="px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition duration-200 mt-3"
        onClick={onAddCourse}
      >
        + Add Course
      </button>
    </div>

    <div className="flex justify-center space-x-4 pt-4">
      <button
        type="button"
        onClick={onCancel}
        className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition duration-200"
        disabled={loading}
      >
        Cancel
      </button>
      <button
        type="submit"
        className="px-6 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition duration-200 disabled:opacity-50"
        disabled={loading}
      >
        {loading ? "Saving..." : "Save Changes"}
      </button>
    </div>
  </form>
);

const PasswordChangeForm = ({ passwordForm, onChange, onSave, onCancel, loading }) => (
  <form onSubmit={onSave} className="max-w-md mx-auto space-y-6">
    <FormField
      label="Current Password"
      name="current_password"
      value={passwordForm.current_password}
      onChange={onChange}
      type="password"
      required
    />
    <FormField
      label="New Password"
      name="new_password"
      value={passwordForm.new_password}
      onChange={onChange}
      type="password"
      required
    />
    <FormField
      label="Confirm New Password"
      name="confirm_password"
      value={passwordForm.confirm_password}
      onChange={onChange}
      type="password"
      required
    />
    <div className="flex justify-center space-x-4 pt-4">
      <button
        type="button"
        onClick={onCancel}
        className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition duration-200"
        disabled={loading}
      >
        Cancel
      </button>
      <button
        type="submit"
        className="px-6 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition duration-200 disabled:opacity-50"
        disabled={loading}
      >
        {loading ? "Updating..." : "Change Password"}
      </button>
    </div>
  </form>
);

const DocumentsTab = ({ documents, onAddDocument, onDeleteDocument, instructorId, apiBase, loading }) => (
  <div>
    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
      <h3 className="text-xl font-semibold text-gray-800">Documents</h3>
      <button
        onClick={onAddDocument}
        className="bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded-lg transition duration-200 flex items-center gap-2"
      >
        <FaCamera className="text-sm" />
        Add Document
      </button>
    </div>
    
    <div className="overflow-x-auto rounded-lg border border-gray-200">
      <table className="w-full">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Document</th>
            <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Category</th>
            <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Card Number</th>
            <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Issued Date</th>
            <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Expiry Date</th>
            <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {documents.map((doc) => (
            <tr key={doc.id} className="hover:bg-gray-50 transition duration-150">
              <td className="px-4 py-3">
                <a
                  href={`${apiBase}/instructors/${instructorId}/documents/${doc.id}/download`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:text-blue-800 flex items-center gap-2"
                >
                  <FaEye className="text-sm" />
                  {doc.title}
                </a>
              </td>
              <td className="px-4 py-3 text-gray-700">{doc.category}</td>
              <td className="px-4 py-3 text-gray-700">{doc.card_number || "-"}</td>
              <td className="px-4 py-3 text-gray-700">{doc.issue_date || "-"}</td>
              <td className="px-4 py-3 text-gray-700">{doc.expiry_date || "-"}</td>
              <td className="px-4 py-3">
                <button
                  onClick={() => onDeleteDocument(doc.id)}
                  className="text-red-600 hover:text-red-800 flex items-center gap-2 transition duration-200"
                  title="Delete document"
                >
                  <FaTrash className="text-sm" />
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {documents.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          No documents found. Click "Add Document" to upload your first document.
        </div>
      )}
    </div>
  </div>
);

const DocumentModal = ({ documentForm, courseCategories, onChange, onSave, onClose, loading }) => (
  <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50 p-4">
    <div className="bg-white rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
      <div className="p-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-semibold text-gray-800">Add New Document</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-2xl"
          >
            ×
          </button>
        </div>
        
        <form onSubmit={onSave} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              label="Title *"
              name="title"
              value={documentForm.title}
              onChange={onChange}
              type="text"
              required
            />
            <SelectField
              label="Category *"
              name="category"
              value={documentForm.category}
              onChange={onChange}
              options={courseCategories}
              optionValue="name"
              optionLabel="name"
              required
            />
            <FormField
              label="Type"
              name="type"
              value={documentForm.type}
              onChange={onChange}
              type="text"
            />
            <FormField
              label="Card Number"
              name="card_number"
              value={documentForm.card_number}
              onChange={onChange}
              type="text"
            />
            <FormField
              label="Issued By"
              name="issued_by"
              value={documentForm.issued_by}
              onChange={onChange}
              type="text"
            />
            <FormField
              label="Issued Date"
              name="issue_date"
              value={documentForm.issue_date}
              onChange={onChange}
              type="date"
            />
            <FormField
              label="Expiry Date"
              name="expiry_date"
              value={documentForm.expiry_date}
              onChange={onChange}
              type="date"
            />
            <div className="md:col-span-2">
              <FormField
                label="Document File *"
                name="documentFile"
                onChange={onChange}
                type="file"
                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                required
              />
              <p className="text-sm text-gray-500 mt-1">
                Supported formats: PDF, DOC, DOCX, JPG, JPEG, PNG (Max: 10MB)
              </p>
            </div>
          </div>
          
          <div className="flex justify-center space-x-4 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition duration-200"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition duration-200 disabled:opacity-50"
              disabled={loading}
            >
              {loading ? "Uploading..." : "Upload Document"}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
);

// Reusable form components
const FormField = ({ label, name, value, onChange, type = "text", required = false, ...props }) => (
  <div className="flex flex-col">
    <label className="text-sm font-medium mb-2 text-gray-700">
      {label}
      {required && <span className="text-red-500 ml-1">*</span>}
    </label>
    {type === "textarea" ? (
      <textarea
        name={name}
        value={value || ""}
        onChange={onChange}
        required={required}
        className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent transition duration-200"
        {...props}
      />
    ) : type === "file" ? (
      <input
        type="file"
        name={name}
        onChange={onChange}
        required={required}
        className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent transition duration-200"
        {...props}
      />
    ) : (
      <input
        type={type}
        name={name}
        value={value || ""}
        onChange={onChange}
        required={required}
        className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent transition duration-200"
        {...props}
      />
    )}
  </div>
);

const SelectField = ({ label, name, value, onChange, options, optionValue, optionLabel, required = false }) => (
  <div className="flex flex-col">
    <label className="text-sm font-medium mb-2 text-gray-700">
      {label}
      {required && <span className="text-red-500 ml-1">*</span>}
    </label>
    <select
      name={name}
      value={value || ""}
      onChange={onChange}
      required={required}
      className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent transition duration-200"
    >
      <option value="">Select {label}</option>
      {options.map(option => (
        <option key={option[optionValue]} value={option[optionValue]}>
          {option[optionLabel]}
        </option>
      ))}
    </select>
  </div>
);

export default InstructorProfile;













