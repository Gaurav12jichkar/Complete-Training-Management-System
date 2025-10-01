import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import CompanyForm from "./CompanyForm";

const CompanyFormWrapper = () => {
  const navigate = useNavigate();
  const { id } = useParams(); // company ID if editing
  const [initialData, setInitialData] = useState(null);
  const [loading, setLoading] = useState(false);

  // Fetch company data if editing
  useEffect(() => {
    if (!id) return;

    const fetchCompany = async () => {
      setLoading(true);
      try {
        const res = await axios.get(`http://localhost:5000/api/company/${id}`);
        setInitialData(res.data);
      } catch (err) {
        console.error("Error fetching company:", err);
        alert("Failed to load company data");
      } finally {
        setLoading(false);
      }
    };

    fetchCompany();
  }, [id]);

  // Handle submit (create or update)
  const handleSubmitSuccess = async (data) => {
    try {
      if (id) {
        await axios.put(`http://localhost:5000/api/company/${id}`, data);
        alert("✅ Company updated successfully!");
        navigate("/customers", { state: { refresh: true } });
      } else {
        await axios.post("http://localhost:5000/api/company", data);
        alert("✅ Company added successfully!");
        navigate("/customers", { state: { refresh: true } });
      }

      // ✅ After saving, go back toCustomers  page and refresh list
      navigate("/Customers", { state: { refresh: true } });
    } catch (err) {
      console.error("Error saving company:", err.response?.data || err);
      alert("❌ Failed to save company. Please try again.");
    }
  };

  if (loading) return <p>Loading company data...</p>;

  return (
    <CompanyForm
      companyId={id}
      initialData={initialData} // Pass data to form
      onSubmitSuccess={handleSubmitSuccess}
    />
  );
};

export default CompanyFormWrapper;