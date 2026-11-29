import { Routes, Route, Navigate } from "react-router-dom";
import { useApp } from "./context/AppContext";
import ProtectedRoute from "./components/ProtectedRoute";
import ToastContainer from "./components/ToastContainer";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import ProfessorDashboard from "./pages/ProfessorDashboard";
import ProfessorCoursePage from "./pages/ProfessorCoursePage";
import StudentDashboard from "./pages/StudentDashboard";
import StudentCoursePage from "./pages/StudentCoursePage";

function RootRedirect() {
  const { isAuthenticated, currentUser } = useApp();
  if (!isAuthenticated || !currentUser) {
    return <Navigate to="/login" replace />;
  }
  return (
    <Navigate
      to={currentUser.role === "professor" ? "/professor" : "/student"}
      replace
    />
  );
}

export default function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<RootRedirect />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route element={<ProtectedRoute allowedRole="professor" />}>
          <Route path="/professor" element={<ProfessorDashboard />} />
          <Route
            path="/professor/courses/:courseId"
            element={<ProfessorCoursePage />}
          />
        </Route>

        <Route element={<ProtectedRoute allowedRole="student" />}>
          <Route path="/student" element={<StudentDashboard />} />
          <Route
            path="/student/courses/:courseId"
            element={<StudentCoursePage />}
          />
        </Route>

        <Route path="*" element={<RootRedirect />} />
      </Routes>
      <ToastContainer />
    </>
  );
}