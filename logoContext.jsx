import axios from "axios";
import { createContext, useContext, useEffect, useState } from "react";

const LogoContext = createContext();

export const LogoProvider = ({ children }) => {
  const [logo, setLogo] = useState(null);

  useEffect(() => {
    const fetchLogo = async () => {
      try {
        const response = await axios.get("http://localhost:5000/api/company/get-logo");

        // Axios already parses JSON
        const data = response.data;

        if (!data.file_path) {
          throw new Error("Logo path not found");
        }

        setLogo(data.file_path);

      } catch (error) {
      //  console.log("No company logo found in 'company_settings' table or in simian_backend/uploads folder. Showing default logo. Add a logo from Company Settings Page or check if the 'company_settings' table exists in database.");
        // console.error("Error fetching logo:", error.response?.data || error.message);
      }
    };

    fetchLogo();
   
  }, []);

  useEffect(() => {
    // console.log("Logo fetched:", logo);
    // console.log("If logo is fechted successfully, but not update at frontend means you have deleted the saved file from 'simian_backend/uploads' folder");
  },[logo]);

  return (
    <LogoContext.Provider value={{ logo, setLogo }}>
      {children}
    </LogoContext.Provider>
  );
};

export const useLogo = () => useContext(LogoContext);
