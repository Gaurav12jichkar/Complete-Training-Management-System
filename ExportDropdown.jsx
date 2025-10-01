import { useState } from "react";
import { Download, ChevronDown, FileText, FileSpreadsheet, Printer } from "lucide-react";

const ExportDropdown = ({ handleExport }) => {
  const [showExportMenu, setShowExportMenu] = useState(false);

  return (
    <div className="relative ">
                <button
                  className="cursor-pointer flex items-center space-x-2 bg-white border-2 border-[#D5B138] text-[#D5B138] px-4 py-2 rounded"
                  onClick={() => setShowExportMenu(!showExportMenu)}
                >
                  <Download className="h-4 w-4" />
                  <span className="font-medium">Export as</span>
                  <ChevronDown className="h-4 w-4" />
                </button>
    
                {/* Export Dropdown Menu */}
                {showExportMenu && (
                  <div className="absolute top-full right-0 mt-2 bg-white border border-gray-200 rounded shadow-lg z-50 min-w-[120px]">
                    <button
                      className="w-full text-left px-4 py-2 hover:bg-gray-100 flex items-center space-x-2"
                      onClick={() => handleExport('CSV')}
                    >
                      <FileText className="h-4 w-4" />
                      <span>CSV</span>
                    </button>
                    <button
                      className="w-full text-left px-4 py-2 hover:bg-gray-100 flex items-center space-x-2"
                      onClick={() => handleExport('Excel')}
                    >
                      <FileSpreadsheet className="h-4 w-4" />
                      <span>Excel</span>
                    </button>
                    <button
                      className="w-full text-left px-4 py-2 hover:bg-gray-100 flex items-center space-x-2"
                      onClick={() => handleExport('PDF')}
                    >
                      <FileText className="h-4 w-4" />
                      <span>PDF</span>
                    </button>
                    <button
                      className="w-full text-left px-4 py-2 hover:bg-gray-100 flex items-center space-x-2"
                      onClick={() => handleExport('Print')}
                    >
                      <Printer className="h-4 w-4" />
                      <span>Print</span>
                    </button>
                  </div>
                )}
     </div>
  );
};

export default ExportDropdown;
