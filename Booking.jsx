// src/pages/Booking.jsx
import React, { useState, useMemo, useEffect } from "react";
import axios from "axios";
import PropTypes from "prop-types";
import { NavLink, useNavigate } from "react-router-dom";
import {
  Plus,
  Eye,
  Edit,
  Trash2,
  X,
  Info,
  Calendar,
  FileText,
  ChevronDown,
} from "lucide-react";

/**
 * API root: prefer Vite env, then fallback to localhost backend.
 * Set VITE_API_BASE to "http://localhost:5000/api" in your frontend .env if needed.
 */
const API_ROOT = import.meta.env.VITE_API_BASE || "http://localhost:5000/api";
import OnViewBooking from "./../components/OnViewBooking";

/* ---------------- CourseModal (UI) ---------------- */
function CourseModal({
  open,
  onClose,
  initialTab = "uae",
  mode = "create",
  onSave,
  initialData = null,
}) {
  const [activeTab, setActiveTab] = useState(initialTab);

  const emptyUae = {
    courseId: "",
    courseCategory: "",
    courseType: "",
    startDate: "",
    endDate: "",
    actualInstructor: "",
    documentInstructor: "",
    trainingType: "",
    center: "",
    lpoNumber: "",
    client: "",
    numberOfAttendees: 0,
  };

  const emptyOverseas = {
    courseId: "",
    courseCategory: "",
    courseType: "",
    startDate: "",
    endDate: "",
    actualInstructor: "",
    documentInstructor: "",
    center: "",
    clientName: "",
    lpoNumber: "",
    numberOfAttendees: 0,
  };

  const [uaeForm, setUaeForm] = useState(emptyUae);
  const [overseasForm, setOverseasForm] = useState(emptyOverseas);
  const [centers, setCenters] = useState([]);
  const [orders, setOrders] = useState([]);

  // Fetch orders when component mounts (use API_ROOT)
  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await axios.get(`${API_ROOT}/orders`);
        if (Array.isArray(res.data)) {
          setOrders(res.data);
        } else if (res.data?.data && Array.isArray(res.data.data)) {
          setOrders(res.data.data);
        }
      } catch (err) {
        console.error("Error fetching orders:", err);
      }
    };

    fetchOrders();
  }, []);

  useEffect(() => {
    const fetchCenters = async () => {
      try {
        const res = await axios.get(`${API_ROOT}/centers`);
        if (Array.isArray(res.data)) {
          setCenters(res.data);
        } else if (res.data?.data && Array.isArray(res.data.data)) {
          setCenters(res.data.data);
        }
      } catch (err) {
        console.error("Error fetching centers:", err);
      }
    };

    fetchCenters();
  }, []);

  // categories fetched from server (was 'drop' in your file)
  const [categories, setCategories] = useState([]);
  const [instructors, setInstructors] = useState([]);
  const [isDisabled, setIsDisabled] = useState(false);

  useEffect(() => {
    const fetchInstructors = async () => {
      try {
        const res = await axios.get(`${API_ROOT}/instructors`);
        if (Array.isArray(res.data)) {
          setInstructors(res.data);
        } else if (res.data?.data && Array.isArray(res.data.data)) {
          setInstructors(res.data.data);
        }
      } catch (err) {
        console.error("Error fetching instructors:", err);
      }
    };
    fetchInstructors();
  }, []);

  // Robust categories fetch: try multiple likely endpoints and normalize shape
  useEffect(() => {
    const fetchCategories = async () => {
      const endpoints = [
        `${API_ROOT}/course-settings/category`, // possible aggregated endpoint
        `${API_ROOT}/course-settings`, // returns course_settings rows
        `${API_ROOT}/course-categories`, // dedicated categories endpoint
        `${API_ROOT}/course-settings/list`,
      ];

      let rows = null;
      for (const url of endpoints) {
        try {
          const res = await axios.get(url);
          const payload = res.data;

          // accept shapes: { success: true, data: [...] }, { data: [...] }, or [...]
          if (Array.isArray(payload)) {
            rows = payload;
            break;
          } else if (payload?.success && Array.isArray(payload.data)) {
            rows = payload.data;
            break;
          } else if (payload?.data && Array.isArray(payload.data)) {
            rows = payload.data;
            break;
          }
        } catch (err) {
          // try next endpoint silently
          // console.debug(`categories endpoint ${url} failed:`, err?.message);
        }
      }

      if (!rows) {
        console.warn("No categories found from endpoints tried.");
        setCategories([]);
        return;
      }

      // normalize rows into { id, name, categoryTypes: [] }
      const normalized = rows.map((row) => {
        const id =
          row.id ??
          row._id ??
          row.category_id ??
          row.categoryId ??
          row.name ??
          row.setting_type ??
          row.settingType ??
          String(Math.random()).slice(2);

        const name = row.name ?? row.setting_type ?? row.title ?? row.category ?? `cat-${id}`;

        const rawTypes =
          row.category_types ??
          row.categoryTypes ??
          row.types ??
          row.type ??
          row.type_list ??
          "";

        let types = [];
        if (Array.isArray(rawTypes)) {
          types = rawTypes.map((t) => (typeof t === "string" ? t : t.name ?? String(t)));
        } else if (typeof rawTypes === "string") {
          // rawTypes might be a JSON string or comma-separated
          const trimmed = rawTypes.trim();
          if (!trimmed) types = [];
          else {
            try {
              const parsed = JSON.parse(trimmed);
              if (Array.isArray(parsed)) types = parsed.map((t) => (typeof t === "string" ? t : t.name ?? String(t)));
              else types = String(trimmed).split(",").map((s) => s.trim()).filter(Boolean);
            } catch {
              types = String(trimmed).split(",").map((s) => s.trim()).filter(Boolean);
            }
          }
        } else if (rawTypes == null) {
          types = [];
        } else {
          // fallback: try to coerce
          types = [String(rawTypes)];
        }

        return {
          id,
          name,
          categoryTypes: types,
          raw: row,
        };
      });

      setCategories(normalized);
    };

    fetchCategories();
  }, []);

  // sync with initialTab when it changes
  useEffect(() => setActiveTab(initialTab), [initialTab]);

  // handle open / edit / view mode
  useEffect(() => {
    if (!open) return;
    if ((mode === "edit" || mode === "view") && initialData) {
      if (
        (initialData.courseId &&
          String(initialData.courseId).startsWith("U-")) ||
        initialData.course_type === "uae"
      ) {
        setUaeForm({ ...emptyUae, ...initialData });
        setActiveTab("uae");
      } else {
        setOverseasForm({ ...emptyOverseas, ...initialData });
        setActiveTab("overseas");
      }
    } else {
      setUaeForm(emptyUae);
      setOverseasForm(emptyOverseas);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, mode, initialData]);

  // auto-fill endDate from startDate for both forms
  useEffect(() => {
    if (activeTab === "uae") {
      if (uaeForm.startDate && !uaeForm.endDate)
        setUaeForm((prev) => ({ ...prev, endDate: prev.startDate }));
    } else {
      if (overseasForm.startDate && !overseasForm.endDate)
        setOverseasForm((prev) => ({ ...prev, endDate: prev.startDate }));
    }
  }, [
    uaeForm.startDate,
    uaeForm.endDate,
    overseasForm.startDate,
    overseasForm.endDate,
    activeTab,
  ]);

  // utility: get types array from categories by id or name
  const getTypesForCategory = (categoryIdOrName) => {
    if (!categoryIdOrName) return [];
    const found = categories.find(
      (c) =>
        String(c.id) === String(categoryIdOrName) ||
        String(c.name) === String(categoryIdOrName)
    );
    if (!found) return [];
    return Array.isArray(found.categoryTypes) ? found.categoryTypes : [];
  };

  // when a category is selected for uae, default the courseType to first available type (if not already set)
  useEffect(() => {
    const types = getTypesForCategory(uaeForm.courseCategory);
    if (types.length && !types.includes(uaeForm.courseType)) {
      setUaeForm((p) => ({ ...p, courseType: types[0] }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uaeForm.courseCategory, categories]);

  // same for overseas
  useEffect(() => {
    const types = getTypesForCategory(overseasForm.courseCategory);
    if (types.length && !types.includes(overseasForm.courseType)) {
      setOverseasForm((p) => ({ ...p, courseType: types[0] }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [overseasForm.courseCategory, categories]);

  if (!open) return null;
  const readOnly = mode === "view";

  const handleUaeChange = (k, v) => {
    if (k === "startDate") {
      const start = new Date(v);
      const end = new Date(start);
      end.setDate(start.getDate() + 5); // add 5 days
      setUaeForm((prev) => ({
        ...prev,
        startDate: v,
        endDate: end.toISOString().split("T")[0], // format YYYY-MM-DD
      }));
    } else {
      setUaeForm((prev) => ({ ...prev, [k]: v }));
    }
  };

  const handleOverseasChange = (k, v) =>
    setOverseasForm((prev) => ({ ...prev, [k]: v }));

  const submit = (e) => {
    e.preventDefault();
    const payload = activeTab === "uae" ? { ...uaeForm } : { ...overseasForm };
    if (mode === "create" && !payload.courseId) {
      const prefix = activeTab === "uae" ? "U-" : "OS-";
      payload.courseId = `${prefix}${Math.floor(Math.random() * 9000) + 100}`;
    }
    if (onSave) onSave({ tab: activeTab, data: payload, mode });
    onClose();
  };

  const Input = ({
    value,
    onChange,
    placeholder,
    type = "text",
    required = false,
  }) =>
    readOnly ? (
      <div className="p-2 border rounded bg-gray-50 text-sm">
        {value ?? "-"}
      </div>
    ) : (
      <input
        type={type}
        value={value ?? ""}
        onChange={(e) => {
          const val =
            type === "number"
              ? e.target.value === ""
                ? ""
                : Number(e.target.value)
              : e.target.value;
          onChange(val);
        }}
        placeholder={placeholder}
        required={required}
        className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500"
      />
    );

  Input.propTypes = {
    value: PropTypes.any,
    onChange: PropTypes.func,
    placeholder: PropTypes.string,
    type: PropTypes.string,
    required: PropTypes.bool,
  };

  const navigate = useNavigate();
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50">
      <div className="bg-white rounded-lg shadow-lg w-[980px] max-h-[90vh] overflow-y-auto relative">
        <div className="sticky top-0 bg-white z-10 border-b p-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold text-gray-900">
              {mode === "create"
                ? "Create Course"
                : mode === "edit"
                ? "Edit Course"
                : "View Course"}{" "}
              — {activeTab === "uae" ? "UAE" : "Overseas"}
            </h2>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 p-1 rounded-full"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="flex gap-6 mt-4 border-b">
            <button
              onClick={() => setActiveTab("uae")}
              className={`pb-2 px-1 font-medium ${
                activeTab === "uae"
                  ? "text-blue-600 border-b-2 border-blue-600"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              UAE COURSE
            </button>
            <button
              onClick={() => setActiveTab("overseas")}
              className={`pb-2 px-1 font-medium ${
                activeTab === "overseas"
                  ? "text-blue-600 border-b-2 border-blue-600"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              OVERSEAS COURSE
            </button>
          </div>
        </div>

        <form onSubmit={submit} className="p-6">
          {activeTab === "uae" ? (
            <div>
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Course Category
                    </label>
                    {readOnly ? (
                      <Input value={uaeForm.courseCategory} />
                    ) : (
                      <select
                        value={uaeForm.courseCategory}
                        onChange={(e) =>
                          handleUaeChange("courseCategory", e.target.value)
                        }
                        className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
                      >
                        <option value="">Choose Course Category</option>
                        {categories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Start Date
                    </label>
                    <Input
                      type="date"
                      value={uaeForm.startDate}
                      onChange={(v) => handleUaeChange("startDate", v)}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Actual Instructor
                    </label>

                    {readOnly ? (
                      <Input value={uaeForm.actualInstructor} readOnly />
                    ) : (
                      <select
                        value={uaeForm.actualInstructor}
                        onChange={(e) =>
                          handleUaeChange("actualInstructor", e.target.value)
                        }
                        className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
                      >
                        <option value="">Select</option>
                        {instructors.map((inst) => (
                          <option key={inst.id} value={inst.id}>
                            {inst.first_name} {inst.last_name}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Training Type
                    </label>
                    {readOnly ? (
                      <Input value={uaeForm.trainingType} />
                    ) : (
                      <select
                        value={uaeForm.trainingType}
                        onChange={(e) =>
                          handleUaeChange("trainingType", e.target.value)
                        }
                        className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
                      >
                        <option value="">Off Site</option>
                        <option value="online">On Site</option>
                      </select>
                    )}
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Course Type
                    </label>
                    {readOnly ? (
                      <Input value={uaeForm.courseType} />
                    ) : (
                      <select
                        value={uaeForm.courseType}
                        onChange={(e) =>
                          handleUaeChange("courseType", e.target.value)
                        }
                        className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
                      >
                        <option value="">Select Course Type</option>
                        {getTypesForCategory(uaeForm.courseCategory).map(
                          (t, idx) => (
                            <option key={idx} value={t}>
                              {t}
                            </option>
                          )
                        )}
                      </select>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      End Date
                    </label>
                    <Input
                      type="date"
                      value={uaeForm.endDate}
                      onChange={(v) => handleUaeChange("endDate", v)}
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      This can be autofilled from start date.
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Document Instructor
                    </label>

                    {readOnly ? (
                      <Input value={uaeForm.documentInstructor} readOnly />
                    ) : (
                      <select
                        value={uaeForm.documentInstructor}
                        onChange={(e) =>
                          handleUaeChange("documentInstructor", e.target.value)
                        }
                        className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
                      >
                        <option value="">Select</option>
                        {instructors.map((inst) => (
                          <option key={inst.id} value={inst.id}>
                            {inst.first_name} {inst.last_name}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Center
                    </label>

                    {readOnly ? (
                      <Input value={uaeForm.center} readOnly />
                    ) : (
                      <select
                        value={uaeForm.center}
                        onChange={(e) =>
                          handleUaeChange("center", e.target.value)
                        }
                        className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
                      >
                        <option value="">Select</option>
                        {centers.map((center) => (
                          <option key={center.id} value={center.center_name}>
                            {center.center_name}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t">
                <h4 className="text-lg font-semibold text-gray-900 mb-4">
                  LPO Details
                </h4>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Select LPO Number
                    </label>

                    {readOnly ? (
                      <Input value={uaeForm.lpoNumber} readOnly />
                    ) : (
                      <select
                        value={uaeForm.lpoNumber}
                        onChange={(e) =>
                          handleUaeChange("lpoNumber", e.target.value)
                        }
                        className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
                      >
                        <option value="">Select LPO Number</option>
                        <option value="#LPO-UAE1">#LPO-UAE1</option>
                        <option value="#00112233">#00112233</option>
                      </select>
                    )}
                  </div>
                </div>

                {!uaeForm.lpoNumber ? (
                  <div className="bg-blue-50 p-4 rounded-md border border-blue-200 mt-4">
                    <div className="flex items-start gap-3">
                      <div className="text-blue-400">i</div>
                      <div>
                        <div className="text-sm font-medium text-blue-800">
                          No LPO Selected Yet.
                        </div>
                        <div className="mt-1 text-sm text-blue-700">
                          Select an LPO to view its details.
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="min-h-screen bg-gray-50 p-4 lg:p-6">
                    <div className="max-w-7xl mx-auto">
                      <div className="bg-white rounded-lg shadow-sm">
                        <div className="p-6 border-b">
                          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                            <div>
                              <h1 className="text-2xl font-bold text-gray-900">
                                Target International LLC
                              </h1>
                              <div className="flex flex-wrap items-center gap-4 mt-2">
                                <div className="flex items-center space-x-2">
                                  <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm font-medium">
                                    LPO #123456789652
                                  </span>
                                </div>
                                <div className="flex items-center space-x-2 text-gray-600">
                                  <FileText className="w-4 h-4" />
                                  <span className="text-sm">
                                    ID: 32a2fe28...
                                  </span>
                                </div>
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="text-3xl font-bold text-green-600">
                                £6,000
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 p-6">
                          <div className="bg-gray-50 rounded-lg p-6">
                            <div className="flex items-center space-x-2 mb-4">
                              <Info className="w-5 h-5 text-blue-600" />
                              <h2 className="text-lg font-semibold text-gray-900">
                                Client Information
                              </h2>
                            </div>

                            <div className="space-y-4">
                              <div>
                                <label className="block text-sm font-medium text-gray-500 mb-1">
                                  Email
                                </label>
                                <p className="text-gray-900">
                                  target@gmail.com
                                </p>
                              </div>

                              <div>
                                <label className="block text-sm font-medium text-gray-500 mb-1">
                                  Phone
                                </label>
                                <p className="text-gray-900">+971 564 78945</p>
                              </div>

                              <div>
                                <label className="block text-sm font-medium text-gray-500 mb-1">
                                  Website
                                </label>
                                <p className="text-gray-900">
                                  https://target.com
                                </p>
                              </div>

                              <div>
                                <label className="block text-sm font-medium text-gray-500 mb-1">
                                  Address
                                </label>
                                <p className="text-gray-900">
                                  burj towers 100th foor 258, doha qatar, doha,
                                  doha, qatar
                                </p>
                              </div>
                            </div>
                          </div>

                          <div className="bg-gray-50 rounded-lg p-6">
                            <div className="flex items-center space-x-2 mb-4">
                              <Calendar className="w-5 h-5 text-blue-600" />
                              <h2 className="text-lg font-semibold text-gray-900">
                                Order Details
                              </h2>
                            </div>

                            <div className="space-y-4">
                              <div>
                                <label className="block text-sm font-medium text-gray-500 mb-1">
                                  Order Type
                                </label>
                                <p className="text-gray-900">Corporate</p>
                              </div>

                              <div>
                                <label className="block text-sm font-medium text-gray-500 mb-1">
                                  Total Quantity
                                </label>
                                <p className="text-gray-900">10</p>
                              </div>

                              <div>
                                <label className="block text-sm font-medium text-gray-500 mb-1">
                                  Order Date
                                </label>
                                <p className="text-gray-900">16 Sep 2025</p>
                              </div>

                              <div>
                                <label className="block text-sm font-medium text-gray-500 mb-1">
                                  Expiry Date
                                </label>
                                <p className="text-gray-900">30 Sep 2025</p>
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="p-6">
                          <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center space-x-2">
                              <FileText className="w-5 h-5 text-blue-600" />
                              <h2 className="text-lg font-semibold text-gray-900">
                                Course Items
                              </h2>
                            </div>
                            <div className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm font-medium">
                              1 Items
                            </div>
                          </div>

                          <div className="bg-gray-50 rounded-lg p-4">
                            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                              <div className="flex-1">
                                <div className="flex items-center justify-between mb-2">
                                  <div>
                                    <h3 className="font-semibold text-gray-900">
                                      CISRS
                                    </h3>
                                    <p className="text-gray-600">Level One</p>
                                  </div>
                                  <div className="flex items-center space-x-2 lg:hidden">
                                    <span className="text-2xl font-bold">
                                      0
                                    </span>
                                    <ChevronDown className="w-4 h-4 text-gray-400" />
                                  </div>
                                </div>

                                <div className="flex flex-wrap gap-2">
                                  <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm">
                                    Days: 5
                                  </span>
                                  <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm">
                                    600 AED per unit
                                  </span>
                                  <span className="bg-orange-100 text-orange-700 px-3 py-1 rounded-full text-sm">
                                    Available: 0/10
                                  </span>
                                </div>
                              </div>

                              <div className="hidden lg:flex items-center space-x-2">
                                <span className="text-2xl font-bold">0</span>
                                <ChevronDown className="w-4 h-4 text-gray-400" />
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div>
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Course Category
                    </label>
                    {readOnly ? (
                      <Input value={overseasForm.courseCategory} />
                    ) : (
                      <select
                        value={overseasForm.courseCategory}
                        onChange={(e) =>
                          handleOverseasChange("courseCategory", e.target.value)
                        }
                        className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
                      >
                        <option value="">Choose Course Category</option>
                        {categories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Start Date
                    </label>
                    <Input
                      type="date"
                      value={overseasForm.startDate}
                      onChange={(v) => handleOverseasChange("startDate", v)}
                    />
                  </div>

                  {/* Actual Instructor */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Actual Instructor
                    </label>

                    {readOnly ? (
                      <Input value={uaeForm.actualInstructor} readOnly />
                    ) : (
                      <select
                        value={uaeForm.actualInstructor}
                        onChange={(e) =>
                          handleUaeChange("actualInstructor", e.target.value)
                        }
                        className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
                      >
                        <option value="">Select</option>
                        {instructors.map((inst) => (
                          <option key={inst.id} value={inst.id}>
                            {inst.first_name} {inst.last_name}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>

                  {/* Document Instructor */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Document Instructor
                    </label>

                    {readOnly ? (
                      <Input value={uaeForm.documentInstructor} readOnly />
                    ) : (
                      <select
                        value={uaeForm.documentInstructor}
                        onChange={(e) =>
                          handleUaeChange("documentInstructor", e.target.value)
                        }
                        className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
                      >
                        <option value="">Select</option>
                        {instructors.map((inst) => (
                          <option key={inst.id} value={inst.id}>
                            {inst.first_name} {inst.last_name}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Center
                    </label>

                    {readOnly ? (
                      <Input value={uaeForm.center} readOnly />
                    ) : (
                      <select
                        value={uaeForm.center}
                        onChange={(e) =>
                          handleUaeChange("center", e.target.value)
                        }
                        className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
                      >
                        <option value="">Select</option>
                        {centers.map((center) => (
                          <option key={center.id} value={center.center_name}>
                            {center.center_name}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Course Type
                    </label>
                    {readOnly ? (
                      <Input value={overseasForm.courseType} />
                    ) : (
                      <select
                        value={overseasForm.courseType}
                        onChange={(e) =>
                          handleOverseasChange("courseType", e.target.value)
                        }
                        className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
                      >
                        <option value="">Choose Course Type</option>
                        {getTypesForCategory(overseasForm.courseCategory).map(
                          (t, idx) => (
                            <option key={idx} value={t}>
                              {t}
                            </option>
                          )
                        )}
                      </select>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      End Date
                    </label>
                    <Input
                      type="date"
                      value={overseasForm.endDate}
                      onChange={(v) => handleOverseasChange("endDate", v)}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Document Instructor
                    </label>

                    {readOnly ? (
                      <Input value={uaeForm.documentInstructor} readOnly />
                    ) : (
                      <select
                        value={uaeForm.documentInstructor}
                        onChange={(e) =>
                          handleUaeChange("documentInstructor", e.target.value)
                        }
                        className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
                      >
                        <option value="">Select</option>
                        {instructors.map((inst) => (
                          <option key={inst.id} value={inst.id}>
                            {inst.first_name} {inst.last_name}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Client / Company Name
                    </label>
                    <Input
                      value={overseasForm.clientName || overseasForm.client}
                      onChange={(v) => handleOverseasChange("clientName", v)}
                      placeholder="Client Name"
                    />
                  </div>
                </div>
              </div>

              <div className="mt-6">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Number of Attendees
                </label>
                <Input
                  type="number"
                  value={overseasForm.numberOfAttendees}
                  onChange={(v) =>
                    handleOverseasChange("numberOfAttendees", Number(v))
                  }
                />
              </div>
            </div>
          )}

          <div className="mt-8 flex justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md"
            >
              Close
            </button>
            {mode !== "view" && (
              <button
                type="submit"
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md"
              >
                {mode === "create" ? "Save" : "Update"}
              </button>
            )}
          </div>
        </form>

        <div className="border-t px-6 py-4 text-center text-xs text-gray-500">
          <p>© 2024 Interscaff. All Rights Reserved.</p>
          <p>Made by WhizFortune</p>
        </div>
      </div>
    </div>
  );
}

CourseModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  initialTab: PropTypes.string,
  mode: PropTypes.oneOf(["create", "edit", "view"]),
  onSave: PropTypes.func,
  initialData: PropTypes.object,
};

/* ---------------- Parent component & API integration ---------------- */

/* (rest of Booking component retained; only API calls normalized) */

const initialUae = [
  {
    sl: 1,
    courseId: "U-002",
    courseCategory: "CISRS",
    courseType: "Level Four",
    centerLocation: "Simian Abu Dhabi",
    lpo: "#LPO-UAE1",
    client: "Descoin",
    instructor: "syed vasiq",
  },
];
const initialOverseas = [
  {
    sl: 1,
    courseId: "OS-101",
    courseCategory: "OPITO",
    courseType: "Offshore Safety",
    centerLocation: "Singapore Training Hub",
    lpo: "#SG-778899",
    client: "Shell Intl",
    instructor: "Michael Chen",
  },
];

const ActionButtons = ({ onView, onEdit, onDelete, setView, view }) => (
  <div className="flex items-center gap-2">
    <button className="text-blue-500 hover:text-blue-700 p-1" title="View">
      <NavLink to="/view">
        {" "}
        <Eye className="w-4 h-4" />{" "}
      </NavLink>
    </button>
    <button
      onClick={onEdit}
      className="text-green-500 hover:text-green-700 p-1"
      title="Edit"
    >
      <Edit className="w-4 h-4" />
    </button>
    <button
      onClick={onDelete}
      className="text-red-500 hover:text-red-700 p-1"
      title="Delete"
    >
      <Trash2 className="w-4 h-4" />
    </button>
  </div>
);

ActionButtons.propTypes = {
  onView: PropTypes.func,
  onEdit: PropTypes.func,
  onDelete: PropTypes.func,
};

function Booking() {
  const [searchQuery, setSearchQuery] = useState("");
  const [entriesPerPage, setEntriesPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  const [showModal, setShowModal] = useState(false);
  const [modalProps, setModalProps] = useState({});
  const [activeTab, setActiveTab] = useState("uae");
  const [showExportMenu, setShowExportMenu] = useState(false);

  const [uaeCourses, setUaeCourses] = useState(initialUae);
  const [overseasCourses, setOverseasCourses] = useState(initialOverseas);

  const [view, setView] = useState(false);

  useEffect(() => {
    fetchCourses("uae");
    fetchCourses("overseas");
    // eslint-disable-next-line
  }, []);

  const normalizeServerRow = (row) => {
    const type =
      row.course_type ||
      row.type ||
      (row.courseId && String(row.courseId).startsWith("U-")
        ? "uae"
        : "overseas");
    const id = row.id ?? row._id ?? null;
    const courseId =
      row.courseId ?? row.course_id ?? (id ? `${type === "uae" ? "U-" : "OS-"}${String(id).padStart(3, "0")}` : "");
    return {
      id,
      courseId,
      courseCategory: row.course_category ?? row.courseCategory ?? "",
      courseType: row.course_subtype ?? row.courseType ?? "",
      lpo: row.lpo_no ?? row.lpo ?? row.lpoNumber ?? "",
      centerLocation: row.center_location ?? row.center ?? "",
      center: row.center ?? row.centerLocation ?? "",
      client: row.company_name ?? row.client ?? row.clientName ?? "",
      clientName: row.company_name ?? row.clientName ?? "",
      instructor:
        row.actual_instructor ?? row.instructor ?? row.actualInstructor ?? "",
      actualInstructor: row.actual_instructor ?? row.actualInstructor ?? "",
      raw: row,
    };
  };

  const fetchCourses = async (type) => {
    try {
      const res = await axios.get(`${API_ROOT}/bookings?type=${type}`);
      const arr = Array.isArray(res.data) ? res.data : res.data.items || [];
      const normalized = arr.map(normalizeServerRow);
      if (type === "uae") setUaeCourses(normalized);
      else setOverseasCourses(normalized);
    } catch (err) {
      console.error("fetchCourses error:", err);
      // keep local samples if server fails
    }
  };

  const currentCourses = activeTab === "uae" ? uaeCourses : overseasCourses;

  const filteredCourses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return currentCourses;
    return currentCourses.filter((course) => {
      const searchable = Object.values(course)
        .map((v) => {
          if (v === null || v === undefined) return "";
          if (typeof v === "object") {
            try {
              return JSON.stringify(v);
            } catch (e) {
              return "";
            }
          }
          return String(v);
        })
        .join(" ")
        .toLowerCase();
      return searchable.includes(q);
    });
  }, [currentCourses, searchQuery]);

  useEffect(() => {
    setCurrentPage(1);
  }, [filteredCourses.length, entriesPerPage, activeTab]);

  const totalPages = Math.max(1, Math.ceil((filteredCourses.length || 0) / entriesPerPage));
  const pageStart = (currentPage - 1) * entriesPerPage;
  const pageEnd = Math.min(filteredCourses.length, currentPage * entriesPerPage);
  const pageSlice = filteredCourses.slice(pageStart, pageStart + entriesPerPage);

  const buildApiPayload = (tab, data) => {
    const payload = {
      course_type: tab,
      course_category: data.courseCategory || "",
      course_subtype: data.courseType || "",
      start_date: data.startDate || null,
      end_date: data.endDate || data.startDate || null,
      center_location: data.centerLocation || data.center || "",
      center_name: data.centerName || data.center || "",
      document_instructor: data.documentInstructor || data.document_instructor || "",
      actual_instructor: data.actualInstructor || data.actual_instructor || data.instructor || "",
      lpo_no: data.lpo || data.lpoNumber || "",
      lpo_type: data.lpoType || null,
      company_name: data.client || data.clientName || "",
      qty: data.numberOfAttendees ?? data.qty ?? null,
      price: data.price ?? null,
      currency: data.currency ?? null,
      branch: data.branch ?? null,
      send_email: data.sendEmail ? 1 : 0,
      courseType: data.courseType,
      courseCategory: data.courseCategory,
      startDate: data.startDate,
      endDate: data.endDate,
      center: data.center || data.centerName,
      centerLocation: data.centerLocation || data.center,
      documentInstructor: data.documentInstructor,
      actualInstructor: data.actualInstructor,
      lpoNumber: data.lpoNumber || data.lpo,
      clientName: data.clientName || data.client,
      numberOfAttendees: data.numberOfAttendees,
      courseId: data.courseId ?? undefined,
      sendEmail: data.sendEmail ? 1 : 0,
    };
    return payload;
  };

  const validatePayloadRequired = (payload) => {
    const missing = [];
    if (!payload.course_type && !payload.courseType) missing.push("course_type / courseType");
    if (!payload.course_category && !payload.courseCategory) missing.push("course_category / courseCategory");
    if (!payload.course_subtype && !payload.courseType && !payload.course_subtype) missing.push("course_subtype / courseType");
    if (!payload.start_date && !payload.startDate) missing.push("start_date / startDate");
    if (!payload.end_date && !payload.endDate) missing.push("end_date / endDate");
    return missing;
  };

  const handleSaveFromModal = async ({ tab, data, mode }) => {
    try {
      const payload = buildApiPayload(tab, data);
      const missing = validatePayloadRequired(payload);
      if (missing.length > 0) {
        alert(`Missing required fields:\n- ${missing.join("\n- ")}\n\nPlease fill them before saving.`);
        return;
      }
      console.info("Sending booking payload:", payload);
      if (mode === "create") {
        await axios.post(`${API_ROOT}/bookings`, payload);
        await fetchCourses(tab);
        alert("Created successfully.");
      } else if (mode === "edit") {
        let id = data.id ?? data._id ?? null;
        if (!id && data.courseId) {
          const list = tab === "uae" ? uaeCourses : overseasCourses;
          const found = list.find((r) => r.courseId === data.courseId);
          id = found?.id ?? null;
        }
        if (!id) {
          if (!window.confirm("No ID found for update. Do you want to create a new record instead?")) return;
          await axios.post(`${API_ROOT}/bookings`, payload);
          await fetchCourses(tab);
          alert("Created as new record (no id provided).");
          return;
        }
        await axios.put(`${API_ROOT}/bookings/${id}`, payload);
        await fetchCourses(tab);
        alert("Updated successfully.");
      }
    } catch (err) {
      console.error("Save error:", err);
      const srvMsg = err?.response?.data || err?.response?.statusText || err?.message;
      alert(`Save failed. Server response: ${JSON.stringify(srvMsg)}`);
    }
  };

  const handleDelete = async (course) => {
    if (!window.confirm(`Are you sure you want to delete ${course.courseId || course.id}?`)) return;
    try {
      let id = course.id ?? course._id ?? null;
      if (!id && course.courseId) {
        const all = [...uaeCourses, ...overseasCourses];
        const found = all.find((r) => r.courseId === course.courseId);
        id = found?.id ?? null;
      }
      if (!id) {
        if (course.courseId && course.courseId.startsWith("U-"))
          setUaeCourses((prev) => prev.filter((r) => r.courseId !== course.courseId));
        else
          setOverseasCourses((prev) => prev.filter((r) => r.courseId !== course.courseId));
        alert("Removed locally (no server id).");
        return;
      }
      await axios.delete(`${API_ROOT}/bookings/${id}`);
      await fetchCourses("uae");
      await fetchCourses("overseas");
      alert("Deleted successfully.");
    } catch (err) {
      console.error("Delete error:", err);
      alert("Delete failed. See console.");
    }
  };

  // UI and pagination omitted for brevity — same as your existing implementation
  return (
    <>
      {!view && (
        <div className="p-6">
          <h1 className="text-xl font-bold mb-4">All Courses</h1>

          <div className="bg-white border border-gray-200 rounded-md shadow-sm">
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
              <h2 className="font-semibold">Courses</h2>
              <div className="flex gap-2 items-center relative">
                <div className="relative">
                  <button
                    onClick={() => setShowExportMenu((prev) => !prev)}
                    className="bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded-md text-sm flex items-center gap-2"
                  >
                    <Plus className="w-4 h-4" /> Export
                  </button>
                </div>

                <button
                  onClick={() => {
                    setModalProps({
                      initialTab: activeTab,
                      mode: "create",
                      initialData: null,
                    });
                    setShowModal(true);
                  }}
                  className="border border-gray-200 px-4 py-2 rounded-md text-sm bg-white hover:bg-gray-50"
                >
                  Create Course
                </button>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row justify-between items-center gap-3 px-4 py-3 border-b border-gray-200">
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <input
                  type="text"
                  placeholder="Search Course Number / Client / Instructor"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="border border-gray-200 rounded-md px-3 py-1 text-sm w-full sm:w-64"
                />
                <select
                  value={activeTab}
                  onChange={(e) => setActiveTab(e.target.value)}
                  className="border border-gray-200 rounded-md px-2 py-1 text-sm"
                >
                  <option value="uae">UAE</option>
                  <option value="overseas">Overseas</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-3 py-2 w-6">
                      <input type="checkbox" aria-label="select all" />
                    </th>
                    {[
                      "Course Number",
                      "Course Category",
                      "Course Type",
                      "LPO Number",
                      "Center / Location",
                      "Client",
                      "Instructor",
                      "Actions",
                    ].map((head) => (
                      <th
                        key={head}
                        className="px-3 py-2 text-left font-medium text-gray-600"
                      >
                        {head}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredCourses.length === 0 && (
                    <tr>
                      <td colSpan={9} className="text-center px-6 py-8 text-gray-500">
                        No courses found.
                      </td>
                    </tr>
                  )}
                  {pageSlice.map((course) => (
                    <tr
                      key={course.id ?? course.courseId}
                      className="border-b border-gray-200 hover:bg-gray-50"
                    >
                      <td className="px-3 py-2">
                        <input type="checkbox" />
                      </td>
                      <td className="px-3 py-2 font-medium">
                        {course.courseId}
                      </td>
                      <td className="px-3 py-2">{course.courseCategory}</td>
                      <td className="px-3 py-2">{course.courseType}</td>
                      <td className="px-3 py-2 text-yellow-600 font-medium">
                        {course.lpo}
                      </td>
                      <td className="px-3 py-2">{course.centerLocation}</td>
                      <td className="px-3 py-2">{course.client}</td>
                      <td className="px-3 py-2">{course.instructor}</td>
                      <td className="px-3 py-2">
                        <ActionButtons
                          onView={() => {
                            setModalProps({
                              initialTab:
                                course.raw?.course_type ||
                                (course.courseId?.startsWith("U-")
                                  ? "uae"
                                  : "overseas"),
                              mode: "view",
                              initialData: course.raw || course,
                            });
                            setShowModal(true);
                          }}
                          onEdit={() => {
                            setModalProps({
                              initialTab:
                                course.raw?.course_type ||
                                (course.courseId?.startsWith("U-")
                                  ? "uae"
                                  : "overseas"),
                              mode: "edit",
                              initialData: course.raw || course,
                            });
                            setShowModal(true);
                          }}
                          onDelete={() => handleDelete(course)}
                          view={view}
                          setView={setView}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col sm:flex-row justify-between items-center px-4 py-3 text-sm text-gray-600 border-t border-gray-200 gap-3">
              <div>
                Showing {filteredCourses.length === 0 ? 0 : pageStart + 1} to {pageEnd} of {filteredCourses.length} entries
              </div>
              <div className="flex items-center gap-3">
                <select
                  value={entriesPerPage}
                  onChange={(e) => {
                    setEntriesPerPage(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                  className="border border-gray-200 rounded-md px-2 py-1 text-sm"
                >
                  {[10, 25, 50].map((n) => (
                    <option key={n} value={n}>
                      {n} / page
                    </option>
                  ))}
                </select>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    className="px-3 py-1 border border-gray-200 rounded-md text-sm"
                    disabled={currentPage <= 1}
                  >
                    Prev
                  </button>
                  <div className="px-3 py-1 border border-gray-200 rounded-md text-sm">
                    {currentPage} / {totalPages}
                  </div>
                  <button
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    className="px-3 py-1 border border-gray-200 rounded-md text-sm"
                    disabled={currentPage >= totalPages}
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          </div>

          {showModal && (
            <CourseModal
              open={showModal}
              onClose={() => setShowModal(false)}
              initialTab={modalProps.initialTab || activeTab}
              mode={modalProps.mode || "create"}
              initialData={modalProps.initialData || null}
              onSave={handleSaveFromModal}
            />
          )}
        </div>
      )}
    </>
  );
}

export default Booking;
