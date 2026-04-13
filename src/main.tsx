import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { ThemeProvider } from './components/ThemeProvider.tsx'
import './index.css'
import App from './App.tsx'
import SignIn from './app/SignIn.tsx'
import SignUp from './app/SignUp.tsx'
import ForgotPassword from './app/ForgotPassword.tsx'
import ResetPassword from './app/ResetPassword.tsx'
import CustomerProfile from './app/admin/Customer/CustomerProfile.tsx'
import Dashboard from './app/admin/Dashboard/Dashboard.tsx'
import ManageUsers from './app/admin/ManageUsers/ManageUsers.tsx'
import SLAandEscalation from './app/admin/SLAandEscalation/SLAandEscalation.tsx'
import AgentDashboard from './app/agent/DashboardAgent/DashboardAgent.tsx'
import EmployeeDashboard from './app/employee/DashboardEmployee/DashboardEmployee.tsx'
import EmployeeProfile from './app/employee/employeeProfile/employeeProfile.tsx'
import MyCases from './app/agent/MyCases/MyCases.tsx'
import AllCases from './app/agent/AllCases/AllCases.tsx'
import AgentProfile from './app/agent/AgentProfile/AgentProfile.tsx'
import AdminProfile from './app/admin/AdminProfile/AdminProfile.tsx'
import CostumerDetails from './app/admin/Customer/CustomerDetails.tsx'
import CaseDetails from './app/admin/Cases/CaseDetail/caseDetails.tsx'
import CaseDashboard from './app/admin/Cases/Cases.tsx'
import { AuthProvider } from './app/authContext.tsx'
import { AgentProvider } from './app/agent/AgentContext/AgentContext.tsx'
import { EmployeeProvider } from './app/employee/EmployeeContext/EmployeeContext.tsx'
import ProtectedRoute from './app/protectedRoute.tsx'
import MyCaseDetails from './app/agent/MyCases/MyCaseDetails.tsx'
import DepartmentSubCases from './app/employee/DepartmentSubCases/DepartmentSubCases.tsx'
import MySubCases from './app/employee/mySubCases/mySubCases.tsx'
import SubcaseDets from './app/agent/SubCases/subcaseDets.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <AuthProvider>
        <EmployeeProvider>
          <BrowserRouter>
            <Routes>
              {/* Public routes */}
              <Route path="/" element={<App />} />
              <Route path="/signin" element={<SignIn />} />
              <Route path="/signup" element={<SignUp />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password" element={<ResetPassword />} />

              {/* Admin routes */}
              <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
              <Route path="/customer" element={<ProtectedRoute><CustomerProfile /></ProtectedRoute>} />
              <Route path="/agents" element={<ProtectedRoute><ManageUsers /></ProtectedRoute>} />
              <Route path="/cases" element={<ProtectedRoute><CaseDashboard urlPath="cases" /></ProtectedRoute>} />
              <Route path="/cases/:case_id" element={<ProtectedRoute><CaseDetails urlPath="cases" /></ProtectedRoute>} />
              <Route path="/cases/:case_id/:subcase_id" element={<ProtectedRoute><SubcaseDets urlPath='cases'/></ProtectedRoute>} />
              <Route path="/sla-escalation" element={<ProtectedRoute><SLAandEscalation /></ProtectedRoute>} />
              <Route path="/admin-profile" element={<ProtectedRoute><AdminProfile /></ProtectedRoute>} />
              <Route path="/customer/profile" element={<ProtectedRoute><CostumerDetails /></ProtectedRoute>} />
              <Route path="/customer/profile/case/:case_id" element={<ProtectedRoute><CaseDetails urlPath="customer" /></ProtectedRoute>} />
              <Route path="/customer/profile/case/:case_id/:subcase_id" element={<ProtectedRoute><SubcaseDets urlPath='customer'/></ProtectedRoute>} />

              {/* Agent routes */}
              <Route path="/agent/*" element={
                <AgentProvider>
                  <Routes>
                    <Route path="dashboard" element={<ProtectedRoute><AgentDashboard /></ProtectedRoute>} />
                    <Route path="my-cases" element={<ProtectedRoute><MyCases /></ProtectedRoute>} />
                    <Route path="my-cases/:case_id" element={<ProtectedRoute><MyCaseDetails urlPath="my-cases" /></ProtectedRoute>} />
                    <Route path="my-cases/:case_id/:subcase_id" element={<ProtectedRoute><SubcaseDets urlPath='my-cases'/></ProtectedRoute>} />
                    <Route path="all-cases" element={<ProtectedRoute><AllCases /></ProtectedRoute>} />
                    <Route path="all-cases/:case_id" element={<ProtectedRoute><MyCaseDetails urlPath="all-cases" /></ProtectedRoute>} />
                    <Route path="all-cases/:case_id/:subcase_id" element={<ProtectedRoute><SubcaseDets urlPath='all-cases'/></ProtectedRoute>} />
                    <Route path="agent-profile" element={<ProtectedRoute><AgentProfile /></ProtectedRoute>} />
                  </Routes>
                </AgentProvider>
              } />

              {/* Employee routes */}
              <Route path="/employee/dashboard" element={<ProtectedRoute><EmployeeDashboard /></ProtectedRoute>} />
              <Route path="/employee/employee-profile" element={<ProtectedRoute><EmployeeProfile /></ProtectedRoute>} />
              <Route path="/employee/department-subcases" element={<ProtectedRoute><DepartmentSubCases /></ProtectedRoute>} />
              <Route path="/employee/department-subcases/:subcase_id" element={<ProtectedRoute><SubcaseDets urlPath='department-subcases'/></ProtectedRoute>} />
              <Route path="/employee/my-subcases" element={<ProtectedRoute><MySubCases /></ProtectedRoute>} />
              <Route path="/employee/my-subcases/:subcase_id" element={<ProtectedRoute><SubcaseDets urlPath='my-subcases'/></ProtectedRoute>} />
            </Routes>
          </BrowserRouter>
        </EmployeeProvider>
      </AuthProvider>
    </ThemeProvider>
  </StrictMode>,
)