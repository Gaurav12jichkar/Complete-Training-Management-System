// src/pages/Inventory.jsx
import React, { useState, useEffect } from "react";
import toast from "react-hot-toast";
import api from "../api"; // centralized axios instance (baseURL should point to /api)

const normalizeApiError = (err) => {
  if (!err) return "Unknown error";
  // Zod/controller style
  if (err.response?.data?.message) return err.response.data.message;
  if (err.response?.data?.error) return err.response.data.error;
  // sometimes validation errors exist as errors array
  if (Array.isArray(err.response?.data?.errors) && err.response.data.errors.length > 0) {
    return err.response.data.errors.map(e => e.message || JSON.stringify(e)).join("; ");
  }
  if (err.response) {
    // include response body if available for debugging
    const body = err.response.data && typeof err.response.data === "object"
      ? JSON.stringify(err.response.data)
      : err.response.data;
    return `HTTP ${err.response.status} ${err.response.statusText}${body ? ` — ${body}` : ""}`;
  }
  if (err.request) return `No response from server`;
  return err.message || "Unknown error";
};

/**
 * Helper to unwrap common response shapes:
 * - { success: true, data: ... }
 * - raw array/object in res.data
 */
const unwrap = (res) => {
  if (!res) return null;
  // axios responses usually put payload on res.data
  const d = res.data;
  if (d === undefined || d === null) return null;
  // If controller uses wrapper { success, data }
  if (typeof d === "object" && Object.prototype.hasOwnProperty.call(d, "success") && Object.prototype.hasOwnProperty.call(d, "data")) {
    return d.data;
  }
  // Otherwise assume res.data itself is the payload (array or object)
  return d;
};

const Inventory = () => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [showDamageModal, setShowDamageModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dashboardData, setDashboardData] = useState(null);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [globalTotals, setGlobalTotals] = useState([]);

  const safeNumber = (v, fallback = 0) => {
    const n = Number(v);
    return Number.isFinite(n) ? n : fallback;
  };

  // ------------------ Data fetchers (resilient) ------------------

  const fetchCategories = async () => {
    try {
      const res = await api.get("/inventory/categories");
      const payload = unwrap(res);

      // payload might be an array; sometimes backend returns an object like { rows: [...] }
      let rows = [];
      if (Array.isArray(payload)) rows = payload;
      else if (payload && Array.isArray(payload.rows)) rows = payload.rows;
      else if (payload && typeof payload === "object") {
        // if backend returned single object (unexpected), try to coerce into array
        // e.g. { id: 1, name: "X" } -> [payload]
        rows = Object.keys(payload).length ? [payload] : [];
      }

      if (!Array.isArray(rows) || rows.length === 0) {
        // return empty array to caller — init() will handle the "no categories" case
        console.warn("fetchCategories: expected array but got:", payload);
        setCategories([]);
        return [];
      }

      const mapped = rows.map(cat => ({
        id: cat.id,
        name: cat.name,
        available: safeNumber(cat.available, 0),
        totalInventory: safeNumber(cat.total_inventory, 0)
      }));

      setCategories(mapped);
      return mapped;
    } catch (err) {
      console.error("fetchCategories error:", err);
      // surface a clearer message to user on init
      throw new Error(normalizeApiError(err));
    }
  };

  const fetchGlobalTotals = async () => {
    try {
      const res = await api.get("/inventory/global-totals");
      const payload = unwrap(res);

      // Don't reassign const; produce a 'rows' variable to work with
      let rows = null;
      if (Array.isArray(payload)) {
        rows = payload;
      } else if (payload && Array.isArray(payload.rows)) {
        rows = payload.rows;
      } else if (payload && typeof payload === "object") {
        // If backend returned a single object representing a media, wrap it
        rows = Object.keys(payload).length ? [payload] : [];
      } else {
        rows = [];
      }

      if (!Array.isArray(rows) || rows.length === 0) {
        console.warn("fetchGlobalTotals: unexpected payload or empty rows:", payload);
        setGlobalTotals([]);
        return [];
      }

      const normalized = rows.map(m => ({
        media_id: m.media_id ?? m.mediaId,
        media_label: m.media_label ?? m.mediaLabel,
        total: safeNumber(m.total, 0),
        available: safeNumber(m.available, 0),
        printed: safeNumber(m.printed, 0),
        damaged: safeNumber(m.damaged, 0),
        total_value: safeNumber(m.total_value ?? m.totalValue ?? m.total_value_all, 0)
      }));
      setGlobalTotals(normalized);
      return normalized;
    } catch (err) {
      console.error("fetchGlobalTotals error:", err);
      // don't throw — global totals are supplementary
      setGlobalTotals([]);
      return [];
    }
  };

  const fetchDashboardData = async (categoryId) => {
    setError(null);
    setLoading(true);
    try {
      const res = await api.get(`/inventory/category/${categoryId}`);
      const payload = unwrap(res);

      if (!payload || typeof payload !== "object") {
        console.warn("fetchDashboardData: unexpected payload:", payload);
        throw new Error("Invalid dashboard response");
      }

      const data = payload;
      const normalized = {
        categoryName: data.categoryName || data.category_name || "Unknown Category",
        categoryTotals: {
          cat_total_inventory: safeNumber(data.categoryTotals?.cat_total_inventory ?? data.cat_total_inventory, 0),
          cat_value_all: safeNumber(data.categoryTotals?.cat_value_all ?? data.cat_value_all, 0),
          cat_total_printed: safeNumber(data.categoryTotals?.cat_total_printed ?? data.cat_total_printed, 0),
          cat_value_printed: safeNumber(data.categoryTotals?.cat_value_printed ?? data.cat_value_printed, 0),
          cat_available: safeNumber(data.categoryTotals?.cat_available ?? data.cat_available, 0),
          cat_value_available: safeNumber(data.categoryTotals?.cat_value_available ?? data.cat_value_available, 0),
          cat_total_damaged: safeNumber(data.categoryTotals?.cat_total_damaged ?? data.cat_total_damaged, 0),
          cat_value_damaged: safeNumber(data.categoryTotals?.cat_value_damaged ?? data.cat_value_damaged, 0)
        },
        media: (data.media || []).map(media => ({
          media_id: media.media_id ?? media.mediaId,
          media_label: media.media_label ?? media.mediaLabel,
          total_inventory: safeNumber(media.total_inventory, 0),
          total_printed: safeNumber(media.total_printed, 0),
          total_available: safeNumber(media.total_available, 0),
          total_damaged: safeNumber(media.total_damaged, 0),
          total_value_all: safeNumber(media.total_value_all ?? media.totalValue ?? media.total_value ?? 0, 0),
          total_value_printed: safeNumber(media.total_value_printed, 0),
          total_value_available: safeNumber(media.total_value_available, 0),
          total_value_damaged: safeNumber(media.total_value_damaged, 0)
        }))
      };

      setDashboardData(normalized);
      return normalized;
    } catch (err) {
      console.error("fetchDashboardData error:", err);
      // show normalized message to user
      setError(normalizeApiError(err));
      // ensure safe fallback state
      setDashboardData({
        categoryName: "Unknown Category",
        categoryTotals: {
          cat_total_inventory: 0,
          cat_value_all: 0,
          cat_total_printed: 0,
          cat_value_printed: 0,
          cat_available: 0,
          cat_value_available: 0,
          cat_total_damaged: 0,
          cat_value_damaged: 0
        },
        media: []
      });
      return null;
    } finally {
      setLoading(false);
    }
  };

  // ------------------ Initial load ------------------

  useEffect(() => {
    let mounted = true;
    const init = async () => {
      setLoading(true);
      try {
        const [cats, globals] = await Promise.allSettled([fetchCategories(), fetchGlobalTotals()]);

        // handle categories result
        let catsVal = [];
        if (cats.status === "fulfilled") catsVal = cats.value;
        else {
          // error already logged in fetchCategories; show message
          setError(cats.reason?.message || String(cats.reason) || "Failed to fetch categories");
          setCategories([]);
          setGlobalTotals([]);
          return;
        }

        if (!mounted) return;

        if (!catsVal || catsVal.length === 0) {
          setError("No categories found. Please check your API endpoints.");
          setCategories([]);
          setGlobalTotals(globals.status === "fulfilled" ? globals.value : []);
          return;
        }

        setCategories(catsVal);
        if (globals.status === "fulfilled") setGlobalTotals(globals.value || []);
        else setGlobalTotals([]);

        // choose first category by default
        const first = catsVal[0];
        setSelectedCategory(first.id);
        await fetchDashboardData(first.id);
      } catch (err) {
        console.error("init error:", err);
        setError(normalizeApiError(err));
      } finally {
        if (mounted) setLoading(false);
      }
    };
    init();
    return () => { mounted = false; };
  }, []);

  // refresh when category changes
  useEffect(() => {
    if (selectedCategory == null) return;
    const t = setTimeout(() => fetchDashboardData(selectedCategory), 100);
    return () => clearTimeout(t);
  }, [selectedCategory]);

  // ------------------ Actions (resilient) ------------------

  const checkAvailability = async (categoryId, mediaId, qty) => {
    try {
      const res = await api.get("/inventory/available", { params: { categoryId, mediaId: String(mediaId), qty } });
      const payload = unwrap(res);
      // controller returns { available, required, sufficient }
      if (payload && typeof payload === "object") return payload;
      // fallback
      return { available: 0, required: qty, sufficient: false };
    } catch (err) {
      console.error("checkAvailability error:", err);
      return { available: 0, required: qty, sufficient: false };
    }
  };

  const handlePatchedAllocation = ({ mediaId, qty = 0, total = 0 }) => {
    setDashboardData(prev => {
      if (!prev) return prev;
      const newMedia = prev.media.map(m => {
        if (String(m.media_id) === String(mediaId) || String(m.media_label).toLowerCase() === String(mediaId).toLowerCase()) {
          return {
            ...m,
            total_inventory: (Number(m.total_inventory) || 0) + Number(qty),
            total_available: (Number(m.total_available) || 0) + Number(qty),
            total_value_all: (Number(m.total_value_all) || 0) + Number(total)
          };
        }
        return m;
      });
      const newTotals = {
        ...prev.categoryTotals,
        cat_total_inventory: (Number(prev.categoryTotals?.cat_total_inventory) || 0) + Number(qty),
        cat_value_all: (Number(prev.categoryTotals?.cat_value_all) || 0) + Number(total),
        cat_available: (Number(prev.categoryTotals?.cat_available) || 0) + Number(qty)
      };
      return { ...prev, media: newMedia, categoryTotals: newTotals };
    });
  };

  const handleAddInventory = async (newInventory) => {
    try {
      const body = {
        categoryId: Number(newInventory.categoryId),
        mediaId: String(newInventory.mediaId),
        serialFrom: Number(newInventory.serialFrom),
        serialTo: Number(newInventory.serialTo),
        unitPrice: Number(newInventory.unitPrice)
      };

      const res = await api.post("/inventory/allocations", body);
      // backend may return wrapper — unwrap for data
      const payload = unwrap(res);

      // treat success if either wrapper had success flag or we received meaningful payload
      if (res.data?.success || (payload && (payload.qty !== undefined || payload.total !== undefined))) {
        toast.success(res.data?.message || "Inventory allocation created successfully");
        const resultData = payload || res.data?.data || {};
        handlePatchedAllocation({ mediaId: body.mediaId, qty: resultData.qty ?? 0, total: resultData.total ?? 0 });
        await Promise.all([fetchDashboardData(body.categoryId), fetchCategories()]);
        return resultData;
      }
      throw new Error(res.data?.message || "Failed to create allocation");
    } catch (err) {
      console.error("handleAddInventory error:", err);
      const msg = normalizeApiError(err);
      toast.error(`Failed to add inventory: ${msg}`);
      throw err;
    }
  };

  const handleReportDamage = async (damageData) => {
    try {
      const body = {
        categoryId: Number(damageData.categoryId),
        mediaId: String(damageData.mediaId),
        serialNo: Number(damageData.serialNo),
        reason: String(damageData.reason),
        candidateId: damageData.candidateId ? Number(damageData.candidateId) : undefined
      };

      const res = await api.post("/inventory/damaged", body);
      const payload = unwrap(res);

      if (res.data?.success || payload) {
        toast.success(res.data?.message || "Damage reported successfully");
        await Promise.all([fetchDashboardData(body.categoryId), fetchCategories()]);
        return payload || res.data?.data || {};
      }
      throw new Error(res.data?.message || "Failed to report damage");
    } catch (err) {
      console.error("handleReportDamage error:", err);
      const msg = normalizeApiError(err);
      toast.error(`Failed to report damage: ${msg}`);
      throw err;
    }
  };

  // helper to refresh categories (used after allocations/damage)
  const refreshCategories = async () => {
    try {
      await fetchCategories();
    } catch (_) {}
  };

  // ------------------ UI rendering (unchanged) ------------------

  const filteredMedia = dashboardData?.media?.filter(media =>
    String(media.media_label ?? "").toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  if (loading) {
    return (
      <div className="p-8 bg-gray-50 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading inventory data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 bg-gray-50 min-h-screen flex items-center justify-center">
        <div className="text-center text-red-600 max-w-2xl">
          <div className="bg-white p-6 rounded-lg shadow-lg">
            <h2 className="text-xl font-semibold mb-4">API Connection Error</h2>
            <p className="mb-4">{error}</p>
            <div className="text-left text-sm text-gray-600 mb-4">
              <p className="font-semibold mb-2">Expected API endpoints:</p>
              <ul className="list-disc ml-6 space-y-1">
                <li>GET /api/inventory/categories</li>
                <li>GET /api/inventory/global-totals</li>
                <li>GET /api/inventory/category/:categoryId</li>
                <li>POST /api/inventory/allocations</li>
                <li>POST /api/inventory/damaged</li>
                <li>GET /api/inventory/available</li>
              </ul>
            </div>
            <button onClick={() => window.location.reload()} className="bg-yellow-600 text-white px-4 py-2 rounded hover:bg-yellow-700">Retry</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Inventory Management</h1>
          <div className="mt-2">
            <select
              value={selectedCategory || ''}
              onChange={(e) => setSelectedCategory(Number(e.target.value))}
              className="px-4 py-2 border rounded-lg bg-white shadow-sm focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
            >
              {categories.map(category => (
                <option key={category.id} value={category.id}>
                  {category.name} ({category.available} available)
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2 w-full md:w-auto">
          <div className="relative">
            <input
              type="text"
              placeholder="Search media..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="px-4 py-2 border rounded-lg w-full shadow-sm focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
            />
            <svg className="absolute right-3 top-2.5 h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>

          <button onClick={() => setShowAddModal(true)} className="bg-[#d5b038] text-white px-4 py-2 rounded-lg hover:bg-yellow-700 transition flex items-center justify-center gap-1">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
            Add Inventory
          </button>

          <button onClick={() => setShowDamageModal(true)} className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition flex items-center justify-center gap-1">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
            Report Damage
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      {dashboardData?.categoryTotals && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-blue-500">
            <h2 className="font-semibold text-lg text-gray-700">Total Inventory</h2>
            <p className="text-3xl font-bold text-gray-900">{dashboardData.categoryTotals.cat_total_inventory.toLocaleString()}</p>
            <p className="mt-2 text-sm text-gray-600">Value: AED {dashboardData.categoryTotals.cat_value_all?.toLocaleString() || "0"}</p>
          </div>

          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-green-500">
            <h2 className="font-semibold text-lg text-gray-700">Total Printed</h2>
            <p className="text-3xl font-bold text-gray-900">{dashboardData.categoryTotals.cat_total_printed.toLocaleString()}</p>
            <p className="mt-2 text-sm text-gray-600">Value: AED {dashboardData.categoryTotals.cat_value_printed?.toLocaleString() || "0"}</p>
          </div>

          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-yellow-500">
            <h2 className="font-semibold text-lg text-gray-700">Available Inventory</h2>
            <p className="text-3xl font-bold text-gray-900">{dashboardData.categoryTotals.cat_available.toLocaleString()}</p>
            <p className="mt-2 text-sm text-gray-600">Value: AED {dashboardData.categoryTotals.cat_value_available?.toLocaleString() || "0"}</p>
          </div>

          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-red-500">
            <h2 className="font-semibold text-lg text-gray-700">Damaged Inventory</h2>
            <p className="text-3xl font-bold text-gray-900">{dashboardData.categoryTotals.cat_total_damaged.toLocaleString()}</p>
            <p className="mt-2 text-sm text-gray-600">Value: AED {dashboardData.categoryTotals.cat_value_damaged?.toLocaleString() || "0"}</p>
          </div>
        </div>
      )}

      {/* Media Breakdown */}
      {filteredMedia.length > 0 && (
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-gray-800">Media Breakdown</h2>
            <span className="text-sm text-gray-500">{filteredMedia.length} items</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredMedia.map((media) => (
              <div key={media.media_id} className="bg-gray-50 rounded-lg p-4 border border-gray-200 hover:shadow-md transition">
                <h3 className="font-semibold text-gray-800 mb-3">{media.media_label}</h3>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div className="text-gray-600">Total:</div>
                  <div className="font-medium">{media.total_inventory.toLocaleString()}</div>

                  <div className="text-gray-600">Printed:</div>
                  <div className="font-medium text-green-600">{media.total_printed.toLocaleString()}</div>

                  <div className="text-gray-600">Available:</div>
                  <div className="font-medium text-blue-600">{media.total_available.toLocaleString()}</div>

                  <div className="text-gray-600">Damaged:</div>
                  <div className="font-medium text-red-600">{media.total_damaged.toLocaleString()}</div>

                  <div className="text-gray-600">Total Value:</div>
                  <div className="font-medium">AED {media.total_value_all?.toLocaleString() || "0"}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modals */}
      {showAddModal && (
        <AddInventoryModal
          onClose={() => setShowAddModal(false)}
          onAdd={handleAddInventory}
          categories={categories}
          refresh={fetchDashboardData}
          onPatched={handlePatchedAllocation}
          currentCategory={selectedCategory}
        />
      )}

      {showDamageModal && (
        <ReportDamageModal
          onClose={() => setShowDamageModal(false)}
          onReport={handleReportDamage}
          categories={categories}
        />
      )}
    </div>
  );
};

// ---------------------- AddInventoryModal ----------------------
const AddInventoryModal = ({ onClose, onAdd, categories, refresh, onPatched, currentCategory }) => {
  const [formData, setFormData] = useState({
    categoryId: currentCategory ?? '',
    mediaId: '1', // default to CRIS (controller expects '1'|'2')
    serialFrom: '',
    serialTo: '',
    unitPrice: ''
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setFormData(prev => ({ ...prev, categoryId: currentCategory ?? '' }));
  }, [currentCategory]);

  const mediaTypes = [
    { id: '1', label: 'CRIS Cards' },
    { id: '2', label: 'PASMA Certificates' }
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.categoryId || !formData.mediaId || !formData.serialFrom || !formData.serialTo || formData.serialTo < formData.serialFrom) {
      toast.error("Please fill valid allocation details");
      return;
    }
    setSubmitting(true);
    try {
      await onAdd(formData);
      onClose();
    } catch (err) {
      // handled in parent
    } finally {
      setSubmitting(false);
    }
  };

  const qty = formData.serialFrom && formData.serialTo ? Math.max(0, Number(formData.serialTo) - Number(formData.serialFrom) + 1) : 0;
  const totalValue = qty * Number(formData.unitPrice || 0);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md shadow-lg">
        <h2 className="text-xl font-bold mb-4">Add Inventory</h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Category</label>
            <select value={formData.categoryId} onChange={e => setFormData({...formData, categoryId: e.target.value})} className="w-full border rounded px-3 py-2" required>
              <option value="">Select Category</option>
              {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Media</label>
            <select value={formData.mediaId} onChange={e => setFormData({...formData, mediaId: e.target.value})} className="w-full border rounded px-3 py-2" required>
              {mediaTypes.map(m => <option key={m.id} value={m.id}>{m.label}</option>)}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium mb-1">Serial From</label>
              <input type="number" min="1" value={formData.serialFrom} onChange={e => setFormData({...formData, serialFrom: e.target.value})} className="w-full border rounded px-3 py-2" required />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Serial To</label>
              <input type="number" min="1" value={formData.serialTo} onChange={e => setFormData({...formData, serialTo: e.target.value})} className="w-full border rounded px-3 py-2" required />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Unit Price (AED)</label>
            <input type="number" min="0" step="0.01" value={formData.unitPrice} onChange={e => setFormData({...formData, unitPrice: e.target.value})} className="w-full border rounded px-3 py-2" required />
          </div>

          {qty > 0 && (
            <div className="bg-gray-50 p-3 rounded-lg">
              <div className="flex justify-between"><span>Quantity:</span><span className="font-medium">{qty} units</span></div>
              <div className="flex justify-between"><span>Unit Price:</span><span className="font-medium">AED {formData.unitPrice}</span></div>
              <div className="flex justify-between border-t pt-1"><span>Total Value:</span><span className="font-semibold">AED {totalValue.toLocaleString()}</span></div>
            </div>
          )}

          <div className="flex justify-end gap-3 mt-4">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded border">Cancel</button>
            <button type="submit" disabled={submitting} className="px-4 py-2 rounded bg-yellow-500 text-white hover:bg-yellow-600">{submitting ? "Adding..." : "Save"}</button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ---------------------- ReportDamageModal ----------------------
const ReportDamageModal = ({ onClose, onReport, categories }) => {
  const [formData, setFormData] = useState({
    categoryId: '',
    mediaId: '1',
    serialNo: '',
    reason: '',
    candidateId: ''
  });
  const [submitting, setSubmitting] = useState(false);

  const mediaTypes = [
    { id: '1', label: 'CRIS Cards' },
    { id: '2', label: 'PASMA Certificates' }
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.categoryId || !formData.mediaId || !formData.serialNo || !formData.reason) {
      toast.error("Please fill required fields");
      return;
    }
    setSubmitting(true);
    try {
      await onReport({
        categoryId: formData.categoryId,
        mediaId: formData.mediaId,
        serialNo: formData.serialNo,
        reason: formData.reason,
        candidateId: formData.candidateId || undefined
      });
      onClose();
    } catch (err) {
      // handled in parent
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <h2 className="text-xl font-bold mb-4 text-gray-800">Report Damaged Inventory</h2>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-sm font-medium mb-1 text-gray-700">Category</label>
            <select name="categoryId" value={formData.categoryId} onChange={e => setFormData(prev => ({ ...prev, categoryId: e.target.value }))} className="w-full px-3 py-2 border rounded-lg" required>
              <option value="">Select Category</option>
              {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium mb-1 text-gray-700">Media Type</label>
            <select name="mediaId" value={formData.mediaId} onChange={e => setFormData(prev => ({ ...prev, mediaId: e.target.value }))} className="w-full px-3 py-2 border rounded-lg" required>
              {mediaTypes.map(m => <option key={m.id} value={m.id}>{m.label}</option>)}
            </select>
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium mb-1 text-gray-700">Serial Number</label>
            <input type="number" name="serialNo" min="1" value={formData.serialNo} onChange={e => setFormData(prev => ({ ...prev, serialNo: e.target.value }))} className="w-full px-3 py-2 border rounded-lg" required />
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium mb-1 text-gray-700">Reason for Damage</label>
            <textarea name="reason" value={formData.reason} onChange={e => setFormData(prev => ({ ...prev, reason: e.target.value }))} className="w-full px-3 py-2 border rounded-lg" rows="3" required />
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium mb-1 text-gray-700">Candidate ID (Optional)</label>
            <input type="number" name="candidateId" min="1" value={formData.candidateId} onChange={e => setFormData(prev => ({ ...prev, candidateId: e.target.value }))} className="w-full px-3 py-2 border rounded-lg" />
          </div>

          <div className="flex justify-end space-x-3">
            <button type="button" onClick={onClose} className="px-4 py-2 border rounded-lg">Cancel</button>
            <button type="submit" disabled={submitting} className="px-4 py-2 bg-[#d5b038] text-white rounded-lg hover:bg-yellow-700">{submitting ? "Reporting..." : "Report Damage"}</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Inventory;
