import { useState } from "react";
import "./App.css";
import Layout from "./layouts/Layout";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import EligibilityForms from "./pages/EligibilityForms";
import Orders from "./pages/Orders";
import Booking from "./pages/Booking";
import Center from "./pages/Center";
import Customers from "./pages/Customers";
import Delegates from "./pages/Delegates";
import Inventory from "./pages/Inventory";
import Certificates from "./pages/Certificates";
import DuplicateCards from "./pages/DuplicateCards";
import Reports from "./pages/Reports";
import CompanySettings from "./pages/settings/CompanySettings";
import CertificatesSettings from "./pages/settings/CertificatesSettings";
import ChatSettings from "./pages/settings/ChatSettings";
import CurrencySettings from "./pages/settings/CurrencySettings";
import EmailSettings from "./pages/settings/EmailSettings";
import ImportExport from "./pages/settings/ImportExport";
import SystemBackup from "./pages/settings/SystemBackup";
import UsersRoles from "./pages/settings/UsersRoles";
import Dashboard from "./pages/Dashboard";
import Login from "./auth/Login";
import ForgotPasswordForm from "./auth/ForgotPasswordForm";
import ResetPasswordForm from "./auth/ResetPasswordForm";
import CourseSettings from "./pages/settings/CourseSettings";
import Chat from "./pages/Chat";
import Email from "./pages/Email";
import ProfileTabs from "./pages/profile/ProfileTabs";
import Deliveries from "./pages/Deliveries";
import AddNewCandidate from "./components/AddNewCandidate";
import FilesDashboard from "./pages/FilesDashboard";
import Instructor from "./pages/Instructor";
import InstructorProfile from "./pages/InstructorProfile";
import CompanyForm from "./components/CompanyForm";
import CompanyFormWrapper from "./components/CompanyFormWrapper";
import CustomerForm from "./components/CustomerForm";
import OnViewBooking from "./components/OnViewBooking";
function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/forget-password" element={<ForgotPasswordForm />} />
        <Route path="/reset-password" element={<ResetPasswordForm />} />
        <Route path="/" element={<Layout />}>
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="profile" element={<ProfileTabs />} />
          <Route path="eligibility-form" element={<EligibilityForms />} />
          <Route path="orders" element={<Orders />} />
          <Route path="deliveries" element={<Deliveries />} />
          <Route path="bookings" element={<Booking />} />
          <Route path="view" element={<OnViewBooking />} />
          <Route path="addcompany" element={<CompanyForm />} />
          <Route path="company/:id" element={<CompanyFormWrapper />} /> 
          <Route path="centers" element={<Center />} />
          <Route path="customers" element={<Customers />} />
          <Route path="customers/create" element={<CustomerForm />} />
          <Route path="customers/edit/:id" element={<CustomerForm />} />
          <Route path="chat" element={<Chat />} />
          <Route path="instructor" element={<Instructor />} />
          <Route path="/instructor/:id" element={<InstructorProfile />} />
          <Route path="email" element={<Email />} />
          <Route path="delegates" element={<Delegates />} />
          <Route path="inventory" element={<Inventory />} />
          <Route path="certificates" element={<Certificates />} />
          <Route path="ducuments" element={<FilesDashboard/>} />
          <Route path="duplicates-cards" element={<DuplicateCards />} />
          <Route path="reports" element={<Reports />} />
          <Route path="addcandidate/:ecid" element={<AddNewCandidate />} />
          <Route
            path="settings/company-settings"
            element={<CompanySettings />}
          />
          <Route path="settings/usersrole-settings" element={<UsersRoles />} />
          <Route
            path="settings/course-settings"
            element={<CourseSettings />}
          />
          <Route
            path="settings/currency-settings"
            element={<CurrencySettings />}
          />
          <Route path="settings/email-settings" element={<EmailSettings />} />
          <Route
            path="settings/certificates-settings"
            element={<CertificatesSettings />}
          />
          <Route path="settings/chat-settings" element={<ChatSettings />} />
          <Route
            path="settings/importexport-settings"
            element={<ImportExport />}
          />
          <Route path="settings/system-settings" element={<SystemBackup />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
