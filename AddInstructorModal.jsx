// src/components/AddInstructorModal.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";
import PropTypes from "prop-types";

const API_ROOT = import.meta.env.VITE_API_BASE || "http://localhost:5000/api";

const AddInstructorModal = ({
  setShowAddUserModal,
  onSave = null,
  onSaved = null,
  initial = null,
}) => {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [dob, setDob] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [center, setCenter] = useState("");
  const [centers, setCenters] = useState([]);
  const [categories, setCategories] = useState([]);
  const [courseSelections, setCourseSelections] = useState([]);
  const [language, setLanguage] = useState("");
  const [earning, setEarning] = useState("");
  const [registration, setRegistration] = useState("");
  const [bio, setBio] = useState("");

  const [profileImage, setProfileImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initial) {
      setFirstName(initial.first_name ?? initial.firstName ?? "");
      setLastName(initial.last_name ?? initial.lastName ?? "");
      setDob(initial.dob ?? "");
      setPhone(initial.phone ?? "");
      setEmail(initial.email ?? "");
      setCenter(initial.primary_center_id ?? initial.center ?? "");
      setLanguage(initial.language ?? "");
      setRegistration(initial.registration ?? "");
      setPreview(initial.profile_image ?? null);
      setProfileImage(null);
      setEarning(initial.earning_per_student ?? initial.earning ?? "");
      setBio(initial.bio ?? "");
      if (Array.isArray(initial.course_levels)) {
        setCourseSelections(
          initial.course_levels.map((cl) => ({
            id: Date.now() + Math.random(),
            category: cl.category || "",
            level: cl.level || "",
          }))
        );
      }
    }
  }, [initial]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const centersRes = await axios.get(`${API_ROOT}/centers`);
        setCenters(centersRes.data.data || []);
      } catch (err) {
        console.warn("API failed, loading dummy centers");
        setCenters([
          { id: "1", name: "Center A" },
          { id: "2", name: "Center B" },
          { id: "3", name: "Center C" },
        ]);
      }

      try {
        const categoriesRes = await axios.get(
          `${API_ROOT}/course-settings/category`
        );
        setCategories(categoriesRes.data.data || []);
      } catch (err) {
        console.warn("API failed, loading dummy categories");
        setCategories([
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
    fetchData();
  }, []);

  const handleFileSelect = (file) => {
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      alert("Please select an image smaller than 2MB.")
      return;
    }
    setProfileImage(file);
    setPreview(URL.createObjectURL(file));
  };

  const removeImage = () => {
    setProfileImage(null);
    setPreview(null);
  };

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

  const validateForm = () => {
    const newErrors = {};
    if (!firstName.trim()) newErrors.firstName = "First name is required.";
    if (!email.trim()) {
      newErrors.email = "Email is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = "Invalid email format.";
    }
    if (phone && !/^\d{10}$/.test(phone)) {
      newErrors.phone = "Phone number must be 10 digits.";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setIsSubmitting(true);
    setUploadProgress(0);

    try {
      const formData = new FormData();
      formData.append("first_name", firstName.trim());
      formData.append("last_name", lastName.trim());
      formData.append("dob", dob || "");
      formData.append("email", email || "");
      formData.append("phone", phone || "");
      formData.append("primary_center_id", center || "");
      formData.append("language", language || "");
      formData.append("registration", registration || "");
      formData.append("earning_per_student", earning || "");
      formData.append("bio", bio || "");
      formData.append(
        "course_levels",
        JSON.stringify(
          courseSelections.map((c) => ({ category: c.category, level: c.level }))
        )
      );
      if (profileImage) formData.append("image", profileImage);

      const url = initial?.id
        ? `${API_ROOT}/instructors/${initial.id}`
        : `${API_ROOT}/instructors`;
      const method = initial?.id ? "put" : "post";

      await axios[method](url, formData, {
        headers: { "Content-Type": "multipart/form-data" },
        onUploadProgress: (ev) => {
          if (ev.total)
            setUploadProgress(Math.round((ev.loaded * 100) / ev.total));
        },
      });

      if (onSaved) await onSaved();
      setShowAddUserModal(false);
      setIsSubmitting(false);
    } catch (err) {
      console.error("Submit error:", err);
      alert("Failed to save instructor.");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(0,0,0,0.3)]">
      <div className="bg-white rounded-lg p-6 w-full max-w-4xl shadow-lg overflow-y-auto max-h-[90vh]">
        <h2 className="text-2xl font-semibold text-center mb-4">
          {initial ? "Edit Instructor" : "Add Instructor"}
        </h2>

        {/* Profile Image Upload */}
        <div className="flex flex-col items-center mb-6">
          <div
            className="w-24 h-24 border-2 border-dashed rounded-full flex items-center justify-center overflow-hidden cursor-pointer relative"
            onClick={() => document.getElementById("profileUpload")?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) =>
              e.key === "Enter" &&
              document.getElementById("profileUpload")?.click()
            }
          >
            {preview ? (
              <img
                src={preview}
                alt="Preview"
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-gray-400">📷</span>
            )}
            {preview && (
              <button
                type="button"
                className="absolute top-0 right-0 bg-red-500 text-white text-xs px-1 rounded"
                onClick={(e) => {
                  e.stopPropagation();
                  removeImage();
                }}
              >
                ✕
              </button>
            )}
          </div>
          <input
            id="profileUpload"
            type="file"
            accept="image/*"
            onChange={(e) => handleFileSelect(e.target.files[0])}
            className="hidden"
          />
        </div>

        {/* Basic Fields */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">First Name</label>
            <input
              type="text"
              className="border rounded px-3 py-2 w-full"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
            />
            {errors.firstName && (
              <p className="text-red-500 text-xs mt-1">{errors.firstName}</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Last Name</label>
            <input
              type="text"
              className="border rounded px-3 py-2 w-full"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Date of Birth</label>
            <input
              type="date"
              className="border rounded px-3 py-2 w-full"
              value={dob}
              onChange={(e) => setDob(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Phone Number</label>
            <input
              type="text"
              className="border rounded px-3 py-2 w-full"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
            {errors.phone && (
              <p className="text-red-500 text-xs mt-1">{errors.phone}</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Email</label>
            <input
              type="email"
              className="border rounded px-3 py-2 w-full"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            {errors.email && (
              <p className="text-red-500 text-xs mt-1">{errors.email}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Center Name</label>
            <select
              className="border rounded px-3 py-2 w-full"
              value={center}
              onChange={(e) => setCenter(e.target.value)}
            >
              <option value="">Select Center</option>
              {centers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Course Selection */}
        <div className="mt-6">
          <label className="block text-sm font-medium mb-2">
            Course Category & Levels
          </label>
          <div className="space-y-3">
            {courseSelections.map((row, idx) => {
              const category = categories.find(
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

              return (
                <div key={row.id} className="flex gap-3 items-center">
                  <select
                    className="border rounded px-3 py-2"
                    value={row.category}
                    onChange={(e) => handleCategoryChange(idx, e.target.value)}
                  >
                    <option value="">Select Category</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>

                  <select
                    className="border rounded px-3 py-2"
                    value={row.level}
                    onChange={(e) => handleLevelChange(idx, e.target.value)}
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
                    className="text-red-500"
                    onClick={() => handleRemoveCourse(idx)}
                  >
                    ❌
                  </button>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            className="px-3 py-2 bg-yellow-500 text-white rounded mt-3"
            onClick={handleAddCourse}
          >
            + Add Course
          </button>
        </div>

        {/* Extra Fields */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
          <div>
            <label className="block text-sm font-medium mb-1">Language</label>
            <input
              type="text"
              className="border rounded px-3 py-2 w-full"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">
              Earning per Student
            </label>
            <input
              type="text"
              className="border rounded px-3 py-2 w-full"
              value={earning}
              onChange={(e) => setEarning(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">
              Registration Number
            </label>
            <input
              type="text"
              className="border rounded px-3 py-2 w-full"
              value={registration}
              onChange={(e) => setRegistration(e.target.value)}
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium mb-1">Bio</label>
            <textarea
              className="border rounded px-3 py-2 w-full h-24"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Write a short bio about the instructor"
            />
          </div>
        </div>

        {/* Progress Bar */}
        {uploadProgress > 0 && (
          <div className="mt-4 w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-yellow-500 h-2 rounded-full"
              style={{ width: `${uploadProgress}%` }}
            ></div>
          </div>
        )}

        {/* Buttons */}
        <div className="flex justify-center gap-3 mt-6">
          <button
            type="button"
            className="px-4 py-2 bg-gray-400 text-white rounded"
            onClick={() => setShowAddUserModal(false)}
            disabled={isSubmitting}
          >
            Cancel
          </button>
          <button
            type="button"
            className="px-4 py-2 bg-yellow-500 text-white rounded"
            onClick={handleSubmit}
            disabled={isSubmitting}
          >
            {isSubmitting ? "Saving..." : initial ? "Update" : "Add"}
          </button>
        </div>
      </div>
    </div>
  );
};

AddInstructorModal.propTypes = {
  setShowAddUserModal: PropTypes.func.isRequired,
  onSave: PropTypes.func,
  onSaved: PropTypes.func,
  initial: PropTypes.object,
};

export default AddInstructorModal;
