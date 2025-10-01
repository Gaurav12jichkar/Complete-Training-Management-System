import React, { useState, useEffect } from 'react';
import { Search, ChevronDown, Download, FileText, FileSpreadsheet, Printer, Eye, Edit } from 'lucide-react';
import ExportDropdown from './ExportDropdown';

const Delegates = () => {
  const [delegates, setDelegates] = useState([]);
  const [filteredDelegates, setFilteredDelegates] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDelegates, setSelectedDelegates] = useState([]); // ✅ new state
  const [filters, setFilters] = useState({
    certNo: '',
    firstName: '',
    secondName: '',
    employer: '',
    dateOfBirth: '',
    instructorCertNo: '',
    lastTrained: '',
    status: 'All'
  });

  // Sample data
  const sampleData = [
    {
      certNo: '503506',
      firstName: 'Abid',
      secondName: 'Gul',
      employer: 'Interscaff For Security Training LLC',
      dateOfBirth: '10/03/74',
      level: 'U',
      category: 'T',
      instructor: '586129',
      lastTrained: '20/02/24',
      dateAdded: '07/04/14',
      status: 'active'
    },
    {
      certNo: '546756',
      firstName: 'Anowar',
      secondName: 'Hossen',
      employer: 'MISTER SHADE IND CO LLC',
      dateOfBirth: '01/10/82',
      level: 'U',
      category: 'T',
      instructor: '586129',
      lastTrained: '20/01/20',
      dateAdded: '04/01/15',
      status: 'active'
    },
    {
      certNo: '546758',
      firstName: 'Nur Bahadur',
      secondName: 'Rana',
      employer: 'MISTER SHADE IND CO LLC',
      dateOfBirth: '28/07/71',
      level: 'U',
      category: 'T',
      instructor: '586129',
      lastTrained: '20/01/20',
      dateAdded: '04/01/15',
      status: 'active'
    },
    {
      certNo: '548376',
      firstName: 'Muhammad',
      secondName: 'Altaf',
      employer: 'ACCESS MADE SAFE',
      dateOfBirth: '01/01/77',
      level: 'U',
      category: 'T',
      instructor: '165261',
      lastTrained: '14/01/15',
      dateAdded: '15/01/15',
      status: 'active'
    },
    {
      certNo: '548379',
      firstName: 'Muhammad',
      secondName: 'Sharif',
      employer: 'ACCESS MADE SAFE',
      dateOfBirth: '01/01/61',
      level: 'U',
      category: 'T',
      instructor: '165261',
      lastTrained: '14/01/15',
      dateAdded: '15/01/15',
      status: 'active'
    },
    {
      certNo: '548381',
      firstName: 'Fazal',
      secondName: 'Alahe',
      employer: 'ACCESS MADE SAFE',
      dateOfBirth: '20/09/69',
      level: 'U',
      category: 'T',
      instructor: '165261',
      lastTrained: '14/01/15',
      dateAdded: '15/01/15',
      status: 'active'
    }
  ];

  useEffect(() => {
    setDelegates(sampleData);
    setFilteredDelegates(sampleData);
  }, []);

  const handleFilterChange = (field, value) => {
    const newFilters = { ...filters, [field]: value };
    setFilters(newFilters);
    applyFilters(newFilters, searchTerm);
  };

  const handleSearchChange = (value) => {
    setSearchTerm(value);
    applyFilters(filters, value);
  };

  const applyFilters = (currentFilters, searchValue) => {
    let filtered = delegates.filter(delegate => {
      const matchesSearch = searchValue === '' ||
        Object.values(delegate).some(val =>
          val.toString().toLowerCase().includes(searchValue.toLowerCase())
        );

      const matchesCertNo = currentFilters.certNo === '' ||
        delegate.certNo.includes(currentFilters.certNo);

      const matchesFirstName = currentFilters.firstName === '' ||
        delegate.firstName.toLowerCase().includes(currentFilters.firstName.toLowerCase());

      const matchesSecondName = currentFilters.secondName === '' ||
        delegate.secondName.toLowerCase().includes(currentFilters.secondName.toLowerCase());

      const matchesEmployer = currentFilters.employer === '' ||
        delegate.employer.toLowerCase().includes(currentFilters.employer.toLowerCase());

      const matchesStatus = currentFilters.status === 'All' ||
        delegate.status === currentFilters.status;

      return matchesSearch && matchesCertNo && matchesFirstName &&
        matchesSecondName && matchesEmployer && matchesStatus;
    });

    setFilteredDelegates(filtered);
  };

  const [showExportMenu, setShowExportMenu] = useState(false);

  const handleRowAction = (action, delegate) => {
    console.log(`${action} action for delegate:`, delegate);
    alert(`${action} clicked for ${delegate.firstName} ${delegate.secondName}`);
  };

  const handleExport = (format) => {
    console.log(`Exporting as ${format}`);
    alert(`Export as ${format} clicked`);
    setShowExportMenu(false);
  };

  // ✅ Checkbox logic
  const toggleSelectAll = () => {
    if (selectedDelegates.length === filteredDelegates.length) {
      setSelectedDelegates([]); // unselect all
    } else {
      setSelectedDelegates(filteredDelegates.map(d => d.certNo)); // select all
    }
  };

  const toggleSelectRow = (certNo) => {
    setSelectedDelegates(prev =>
      prev.includes(certNo)
        ? prev.filter(id => id !== certNo)
        : [...prev, certNo]
    );
  };

  return (
    <div>
      <p className="font-semibold text-[20px] pb-2">Delegates</p>
      <div className="p-6 bg-white border border-gray-200 rounded">
        {/* Header */}
        <div className="flex justify-end items-center mb-6">

          {/* Export Button */}
          <ExportDropdown/>


        </div>

        {/* Table Headers with Integrated Filters */}
        <div className="bg-gray-100 border-b border-gray-200 text-sm">
          {/* Column Headers */}
          <div className="grid grid-cols-13 gap-2 p-2 text-sm font-medium text-gray-700">
            <div>
              <input type="checkbox"
                checked={selectedDelegates.length === filteredDelegates.length && filteredDelegates.length > 0}
                onChange={toggleSelectAll}
              />
            </div>
            <div className="cursor-pointer hover:text-[#D5B138]">Cert No</div>
            <div className="cursor-pointer hover:text-[#D5B138]">First Name</div>
            <div className="cursor-pointer hover:text-[#D5B138]">Second Name</div>
            <div className="cursor-pointer hover:text-[#D5B138]">Employer</div>
            <div className="cursor-pointer hover:text-[#D5B138]">D.O.B.</div>
            <div className="cursor-pointer hover:text-[#D5B138]">Level</div>
            <div className="cursor-pointer hover:text-[#D5B138]">Category</div>
            <div className="cursor-pointer hover:text-[#D5B138]">Instructor</div>
            <div className="cursor-pointer hover:text-[#D5B138]">Last Trained</div>
            <div className="cursor-pointer hover:text-[#D5B138]">Date Added</div>
            <div>Status</div>
            <div>Actions</div>
          </div>

          {/* Filter Inputs Row */}
          <div className="grid grid-cols-13 gap-2 p-2 bg-white border-t border-gray-200">
            <input
              type="text"
              placeholder="Cert No."
              className="border opacity-0 border-gray-300 rounded px-2 py-1 text-xs focus:outline-none focus:ring-[#D5B138] focus:border-[#D5B138] sm:text-sm bg-white"
              value={filters.certNo}
              onChange={(e) => handleFilterChange('certNo', e.target.value)}
            />
            <input
              type="text"
              placeholder="Cert No."
              className="border border-gray-300 rounded px-2 py-1 text-xs focus:outline-none focus:ring-[#D5B138] focus:border-[#D5B138] sm:text-sm bg-white"
              value={filters.certNo}
              onChange={(e) => handleFilterChange('certNo', e.target.value)}
            />
            <input
              type="text"
              placeholder="First name"
              className="border border-gray-300 rounded px-2 py-1 text-xs focus:outline-none focus:ring-[#D5B138] focus:border-[#D5B138] sm:text-sm bg-white"
              value={filters.firstName}
              onChange={(e) => handleFilterChange('firstName', e.target.value)}
            />
            <input
              type="text"
              placeholder="Second name"
              className="border border-gray-300 rounded px-2 py-1 text-xs focus:outline-none focus:ring-[#D5B138] focus:border-[#D5B138] sm:text-sm bg-white"
              value={filters.secondName}
              onChange={(e) => handleFilterChange('secondName', e.target.value)}
            />
            <input
              type="text"
              placeholder="Employer"
              className="border border-gray-300 rounded px-2 py-1 text-xs focus:outline-none focus:ring-[#D5B138] focus:border-[#D5B138] sm:text-sm bg-white"
              value={filters.employer}
              onChange={(e) => handleFilterChange('employer', e.target.value)}
            />
            <input
              type="text"
              placeholder="Date of birth"
              className="border border-gray-300 rounded px-2 py-1 text-xs focus:outline-none focus:ring-[#D5B138] focus:border-[#D5B138] sm:text-sm bg-white"
            />
            <input
              type="text"
              placeholder="Level"
              className="border border-gray-300 rounded px-2 py-1 text-xs focus:outline-none focus:ring-[#D5B138] focus:border-[#D5B138] sm:text-sm bg-white"
            />
            <input
              type="text"
              placeholder="Category"
              className="border border-gray-300 rounded px-2 py-1 text-xs focus:outline-none focus:ring-[#D5B138] focus:border-[#D5B138] sm:text-sm bg-white"
            />
            <input
              type="text"
              placeholder="Instructor Cert no"
              className="border border-gray-300 rounded px-2 py-1 text-xs focus:outline-none focus:ring-[#D5B138] focus:border-[#D5B138] sm:text-sm bg-white"
              value={filters.instructorCertNo}
              onChange={(e) => handleFilterChange('instructorCertNo', e.target.value)}
            />
            <input
              type="text"
              placeholder="Last trained"
              className="border border-gray-300 rounded px-2 py-1 text-xs focus:outline-none focus:ring-[#D5B138] focus:border-[#D5B138] sm:text-sm bg-white"
            />
            <input
              type="text"
              placeholder="Date Added"
              className="border border-gray-300 rounded px-2 py-1 text-xs focus:outline-none focus:ring-[#D5B138] focus:border-[#D5B138] sm:text-sm bg-white"
            />
            <div className="relative">
              <select
                className="border border-gray-300 rounded px-2 py-1 text-xs w-full appearance-none bg-white focus:outline-none focus:ring-[#D5B138] focus:border-[#D5B138] sm:text-sm"
                value={filters.status}
                onChange={(e) => handleFilterChange('status', e.target.value)}
              >
                <option>All</option>
                <option>active</option>
                <option>inactive</option>
              </select>
              <ChevronDown className="absolute right-1 top-1 h-3 w-3 text-gray-400 pointer-events-none" />
            </div>
            <div className="">
              <button
                className="bg-[#D5B138] text-white px-2 py-1 rounded text-xs"
                onClick={() => applyFilters(filters, searchTerm)}
              >
                <Search className="h-3 w-3" />
              </button>
              <p className='text-[12px] ml-1'>Reset</p>
            </div>
          </div>
        </div>

        {/* Table Rows */}
        <div className="divide-y divide-gray-200 text-gray-700 ">
          {filteredDelegates.map((delegate, index) => (

            <div key={delegate.certNo} className={`grid grid-cols-13 gap-2 p-3 text-sm hover:bg-gray-50`}>
              <div> <input type="checkbox" checked={selectedDelegates.includes(delegate.certNo)} onChange={() => toggleSelectRow(delegate.certNo)} />
              </div>
              <div>{delegate.certNo}</div>
              <div>{delegate.firstName}</div>
              <div>{delegate.secondName}</div>
              <div className="truncate" title={delegate.employer}>{delegate.employer}</div>
              <div>{delegate.dateOfBirth}</div>
              <div className="text-center">{delegate.level}</div>
              <div className="text-center">{delegate.category}</div>
              <div>{delegate.instructor}</div>
              <div>{delegate.lastTrained}</div>
              <div>{delegate.dateAdded}</div>
              <div>
                <span className="text-green-600 font-medium">{delegate.status}</span>
              </div>
              <div>
                <button
                  className="text-blue-600 hover:text-blue-800 p-1"
                  onClick={() => handleRowAction('View/Edit', delegate)}
                  title="View/Edit delegate"
                >
                  <Search className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {filteredDelegates.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            No delegates found matching your criteria.
          </div>
        )}
      </div>
    </div>
  );
};

export default Delegates;