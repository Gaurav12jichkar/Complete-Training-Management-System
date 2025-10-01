import React, { useState } from 'react';
import { MdDelete, MdEdit } from 'react-icons/md';
import { HiDotsHorizontal } from 'react-icons/hi';

const initialCertificatesData = [
  { id: '#4910', certificateType: 'CISRS', candidates: 'Jordan Stevenson', quantity: 1, courseNumber: 'OS-01', printStatus: 'Printed', avatar: 'https://i.pravatar.cc/30?u=JordanStevenson' },
  { id: '#4909', certificateType: 'CISRS', candidates: 'Richard Payne', quantity: 1, courseNumber: 'OS-02', printStatus: 'Printed', avatar: 'https://i.pravatar.cc/30?u=RichardPayne' },
  { id: '#4908', certificateType: 'CISRS', candidates: 'Jennifer Summers', quantity: 1, courseNumber: 'OS-03', printStatus: 'Printed', avatar: 'https://i.pravatar.cc/30?u=JenniferSummers' },
  { id: '#4907', certificateType: 'CISRS', candidates: 'Mr. Justin Richardson', quantity: 1, courseNumber: 'OS-04', printStatus: 'Printed', avatar: 'https://i.pravatar.cc/30?u=Mr.JustinRichardson' },
  { id: '#4906', certificateType: 'CISRS', candidates: 'Nicholas Tanner', quantity: 1, courseNumber: 'OS-03', printStatus: 'Printed', avatar: 'https://i.pravatar.cc/30?u=NicholasTanner' },
  { id: '#4905', certificateType: 'CISRS', candidates: 'Crystal Mays', quantity: 1, courseNumber: 'OS-04', printStatus: 'Printed', avatar: 'https://i.pravatar.cc/30?u=CrystalMays' },
  { id: '#4904', certificateType: 'CISRS', candidates: 'Mary Garcia', quantity: 1, courseNumber: 'OS-04', printStatus: 'Printed', avatar: 'https://i.pravatar.cc/30?u=MaryGarcia' },
  { id: '#4903', certificateType: 'CISRS', candidates: 'Megan Roberts', quantity: 1, courseNumber: 'OS-04', printStatus: 'Printed', avatar: 'https://i.pravatar.cc/30?u=MeganRoberts' },
  { id: '#4902', certificateType: 'CISRS', candidates: 'Joseph Oliver', quantity: 1, courseNumber: 'OS-04', printStatus: 'Printed', avatar: 'https://i.pravatar.cc/30?u=JosephOliver' },
];

const tableHeaders = [
  'Certificate Number',
  'Certificate Type',
  'Candidates',
  'Quantity',
  'Course Number',
  'Print Status',
  'Action'
];

const certificateTypes = ['CISRS'];
const printStatuses = ['Printed'];

function Certificates() {
  const [certificates, setCertificates] = useState(initialCertificatesData);
  const [searchTerm, setSearchTerm] = useState('');
  const [certificateTypeFilter, setCertificateTypeFilter] = useState('');
  const [certificateStatusFilter, setCertificateStatusFilter] = useState('');
  const [showEntries, setShowEntries] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  const filteredCertificates = certificates.filter(cert => {
    const search = searchTerm.toLowerCase();
    return (
      (cert.candidates.toLowerCase().includes(search) ||
        cert.certificateType.toLowerCase().includes(search) ||
        cert.id.toLowerCase().includes(search)) &&
      (certificateTypeFilter === '' || cert.certificateType === certificateTypeFilter) &&
      (certificateStatusFilter === '' || cert.printStatus === certificateStatusFilter)
    );
  });

  const totalPages = Math.ceil(filteredCertificates.length / showEntries);
  const paginatedCertificates = filteredCertificates.slice(
    (currentPage - 1) * showEntries,
    currentPage * showEntries
  );

  const handleDelete = (certificateId) => {
    if (window.confirm(`Are you sure you want to delete certificate ${certificateId}?`)) {
      setCertificates(prev => prev.filter(cert => cert.id !== certificateId));
      window.alert(`Certificate ${certificateId} deleted successfully!`);
    }
  };

  const handleEdit = (certificateId) => {
    window.alert(`Edit action for certificate ${certificateId} initiated.`);
  };

  const handleMoreOptions = (certificateId) => {
    window.alert(`More options for certificate ${certificateId}.`);
  };

  const renderPaginationButtons = () =>
    Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
      <button
        key={page}
        onClick={() => setCurrentPage(page)}
        className={`px-3 py-1 rounded-lg transition-colors ${
          currentPage === page
            ? 'bg-blue-600 text-white'
            : 'border border-gray-300 text-gray-500 hover:bg-gray-100'
        }`}
      >
        {page}
      </button>
    ));

  return (
    <div className="bg-white p-6 rounded-lg shadow-md max-w-7xl mx-auto my-8 font-inter">
      {/* Filters */}
      <div className="flex flex-col md:flex-row justify-between gap-4 mb-6">
        <div className="flex items-center gap-2">
          <label htmlFor="entries" className="text-gray-600">Show</label>
          <select
            id="entries"
            value={showEntries}
            onChange={(e) => {
              setShowEntries(Number(e.target.value));
              setCurrentPage(1);
            }}
            className="border border-gray-300 rounded-lg p-2"
          >
            {[10, 20, 50].map(n => (
              <option key={n} value={n}>{n}</option>
            ))}
          </select>
        </div>

        <div className="flex flex-col md:flex-row gap-4 w-full md:w-auto">
          <input
            type="text"
            placeholder="Search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="border border-gray-300 rounded-lg p-2 w-full"
          />
          <select
            value={certificateTypeFilter}
            onChange={(e) => setCertificateTypeFilter(e.target.value)}
            className="border border-gray-300 rounded-lg p-2"
          >
            <option value="">Certificate Type</option>
            {certificateTypes.map(type => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
          <select
            value={certificateStatusFilter}
            onChange={(e) => setCertificateStatusFilter(e.target.value)}
            className="border border-gray-300 rounded-lg p-2"
          >
            <option value="">Certificate Status</option>
            {printStatuses.map(status => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto border border-gray-200 rounded-lg">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left">
                <input type="checkbox" className="rounded text-blue-600" />
              </th>
              {tableHeaders.map(header => (
                <th
                  key={header}
                  className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {paginatedCertificates.length > 0 ? (
              paginatedCertificates.map(cert => (
                <tr key={cert.id} className="hover:bg-gray-50">
                  <td className="px-4 py-4">
                    <input type="checkbox" className="rounded text-blue-600" />
                  </td>
                  <td className="px-4 py-4 text-sm font-medium text-blue-600">{cert.id}</td>
                  <td className="px-4 py-4 text-sm text-gray-500">{cert.certificateType}</td>
                  <td className="px-4 py-4 text-sm text-gray-900 flex items-center">
                    <img src={cert.avatar} alt="avatar" className="h-8 w-8 rounded-full mr-2" />
                    {cert.candidates}
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-500">{cert.quantity}</td>
                  <td className="px-4 py-4 text-sm text-gray-500">{cert.courseNumber}</td>
                  <td className="px-4 py-4">
                    <span className="px-2 inline-flex text-xs font-semibold rounded-full bg-green-100 text-green-800">
                      {cert.printStatus}
                    </span>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-gray-500 flex items-center gap-4">
          <MdDelete
            className="cursor-pointer hover:text-red-600"
            onClick={() => handleDelete(cert.id)}
          />
          <MdEdit
            className="cursor-pointer hover:text-blue-600"
            onClick={() => handleEdit(cert.id)}
          />
          <HiDotsHorizontal
            className="cursor-pointer hover:text-gray-600"
            onClick={() => handleMoreOptions(cert.id)}
          />
        </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="8" className="text-center py-4 text-sm text-gray-500">No certificates found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex flex-col md:flex-row items-center justify-between mt-6 gap-4">
        <p className="text-sm text-gray-600">
          Showing {(currentPage - 1) * showEntries + 1} to {Math.min(currentPage * showEntries, filteredCertificates.length)} of {filteredCertificates.length} entries
        </p>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
            disabled={currentPage === 1}
            className="px-3 py-1 border border-gray-300 rounded-lg text-gray-500 disabled:opacity-50"
          >
            {'<'}
          </button>
          {renderPaginationButtons()}
          <button
            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
            disabled={currentPage === totalPages}
            className="px-3 py-1 border border-gray-300 rounded-lg text-gray-500 disabled:opacity-50"
          >
            {'>'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default Certificates;
