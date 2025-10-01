import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";

export default function FileManager() {
  const [folders, setFolders] = useState([]);
  const [recentFiles, setRecentFiles] = useState([]);
  const [folderFiles, setFolderFiles] = useState([]);
  const [activeFolder, setActiveFolder] = useState("");
  const [selectedFolder, setSelectedFolder] = useState("");
  const [newFolder, setNewFolder] = useState("");
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [modalOpen, setModalOpen] = useState(false);

  // Fetch all folders
  const fetchFolders = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/documents/folders");
      setFolders(res.data);
    } catch (err) {
      console.error("❌ Failed to fetch folders:", err);
    }
  };

  // Fetch recent files across all folders
  const fetchRecentFiles = useCallback(async () => {
    if (folders.length === 0) return;

    try {
      const filesPerFolder = await Promise.all(
        folders.map(folder => axios.get(`http://localhost:5000/api/documents/folder/${folder}`))
      );
      const allFiles = filesPerFolder.flatMap(res => res.data);
      allFiles.sort((a, b) => new Date(b.uploaded_at) - new Date(a.uploaded_at));
      setRecentFiles(allFiles);
    } catch (err) {
      console.error("❌ Failed to fetch recent files:", err);
    }
  }, [folders]);

  useEffect(() => {
    fetchFolders();
  }, []);

  useEffect(() => {
    fetchRecentFiles();
  }, [folders, fetchRecentFiles]);

  // Fetch files in selected folder
  const fetchFilesByFolder = async (folderName) => {
    try {
      const res = await axios.get(`http://localhost:5000/api/documents/folder/${folderName}`);
      setFolderFiles(res.data);
      setActiveFolder(folderName);
    } catch (err) {
      console.error("❌ Failed to fetch files by folder:", err);
    }
  };

  const handleFileUpload = (e) => setFile(e.target.files[0]);

  const handleSubmit = async () => {
    if (!selectedFolder && !newFolder) return alert("Please select or create a folder");
    if (!file) return alert("Please select a file");

    const folderName = selectedFolder || newFolder;
    try {
      setLoading(true);
      const formData = new FormData();
      formData.append("folder", folderName);
      formData.append("file", file);

      const res = await axios.post(
        "http://localhost:5000/api/documents/upload",
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      alert(res.data.message || "File uploaded successfully!");
      setModalOpen(false);
      setNewFolder("");
      setSelectedFolder("");
      fetchFolders();
      fetchRecentFiles();
    } catch (err) {
      console.error(err);
      alert("❌ File upload failed");
    } finally {
      setLoading(false);
    }
  };

  const formatSize = (size) => {
    if (!size) return "—";
    const kb = size / 1024;
    if (kb < 1024) return `${kb.toFixed(1)} KB`;
    const mb = kb / 1024;
    if (mb < 1024) return `${mb.toFixed(1)} MB`;
    return `${(mb / 1024).toFixed(2)} GB`;
  };

  const filteredFolders = folders.filter(f => f.toLowerCase().includes(searchQuery.toLowerCase()));
  const filteredFiles = (activeFolder ? folderFiles : recentFiles).filter(file =>
    file.file_name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <div className="w-64 bg-white shadow-lg p-4 flex flex-col justify-between">
        <div>
          <button
            onClick={() => setModalOpen(true)}
            className="w-full bg-yellow-500 text-white py-2 rounded-lg mb-4 hover:bg-yellow-600"
          >
            + Create New
          </button>

          <h3 className="font-bold mb-2">Folders</h3>
          {filteredFolders.length === 0 ? (
            <p className="text-gray-500">No folders found</p>
          ) : (
            <ul className="space-y-1">
              {filteredFolders.map((folder, idx) => (
                <li
                  key={folder + idx}
                  onClick={() => fetchFilesByFolder(folder)}
                  className={`cursor-pointer ${
                    activeFolder === folder ? "text-yellow-600 font-bold" : "text-gray-600 hover:text-yellow-500"
                  }`}
                >
                  📁 {folder}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-6 overflow-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">
            {activeFolder ? Files in "${activeFolder}" : "My Files"}
          </h2>
          <input
            type="text"
            placeholder="Search..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="border rounded-lg px-3 py-1"
          />
        </div>

        {filteredFiles.length === 0 ? (
          <p className="text-gray-500">No files found</p>
        ) : (
          <table className="w-full bg-white rounded-lg shadow overflow-hidden">
            <thead className="bg-gray-200 text-gray-600">
              <tr>
                <th className="p-3 text-left">Name</th>
                <th className="p-3 text-left">Folder</th>
                <th className="p-3 text-left">Date</th>
                <th className="p-3 text-left">Size</th>
              </tr>
            </thead>
            <tbody>
              {filteredFiles.map((file, idx) => (
                <tr key={file.id || idx} className="hover:bg-gray-50">
                  <td className="p-3">{file.file_name}</td>
                  <td className="p-3">{file.folder_name}</td>
                  <td className="p-3">{file.uploaded_at ? new Date(file.uploaded_at).toLocaleString() : "—"}</td>
                  <td className="p-3">{formatSize(file.size)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center">
          <div className="bg-white p-6 rounded-lg shadow-lg w-96">
            <h2 className="text-xl font-bold mb-4">Upload File</h2>

            <label className="block font-medium">Select Folder</label>
            <select
              value={selectedFolder}
              onChange={(e) => setSelectedFolder(e.target.value)}
              className="w-full border rounded-lg p-2 mb-3"
            >
              <option value="">-- Select a folder --</option>
              {folders.map((folder, idx) => (
                <option key={folder + idx} value={folder}>{folder}</option>
              ))}
            </select>

            <label className="block font-medium">Or Create New Folder</label>
            <input
              type="text"
              value={newFolder}
              onChange={(e) => setNewFolder(e.target.value)}
              placeholder="Enter folder name"
              className="w-full border rounded-lg p-2 mb-3"
            />

            <label className="block font-medium">Select File</label>
            <input
              type="file"
              onChange={handleFileUpload}
              className="w-full border rounded-lg p-2 mb-4"
            />

            <div className="flex justify-end gap-2">
              <button onClick={() => setModalOpen(false)} className="bg-gray-400 text-white px-4 py-2 rounded-lg">
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="bg-yellow-500 text-white px-4 py-2 rounded-lg hover:bg-yellow-600 disabled:opacity-50"
              >
                {loading ? "Uploading..." : "Upload"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}