import axios from "axios";
import { createContext, useContext, useEffect, useState } from "react";

const EmailContext = createContext();

export const EmailProvider = ({ children }) => {
  const [FromEmail, setFromEmail] = useState(null);

  useEffect(() => {

    const fetchEmail = async () => {
      
    };
    fetchEmail();
  }, []);

  return (
    <EmailContext.Provider value={{ FromEmail, setFromEmail}}>
      {children}
    </EmailContext.Provider>
  );
};

export const useEmail = () => useContext(EmailContext);
