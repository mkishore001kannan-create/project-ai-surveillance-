import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Login from "./Detect/Login";
import SafetyMonitoringSystem from "./Detect/SafetyMonitoring";
import History from "./Detect/History";
import ThemeProvider from "./ThemeProvider";
import Dashboard from "./Detect/Dashboard";
import { RemoteCameraPublisher } from "./Detect/RemoteCamera";
import AegisDefenseMatrix from "./Detect/AegisDefenseMatrix";
import IncidentToastContainer from "./components/IncidentToastContainer";
import "./components/TacticalUI.css";

const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem("sentinel_token");
  if (!token) {
    return <Navigate to="/" replace />;
  }
  return children;
};

const PublisherRoute = () => {
  const cameraId = window.location.pathname.split('/').pop();
  return <RemoteCameraPublisher cameraId={cameraId} />;
};

const App = () => {
  return (
    <ThemeProvider>
      <Router>
        <IncidentToastContainer />
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/recording" element={<ProtectedRoute><SafetyMonitoringSystem /></ProtectedRoute>} />
          <Route path="/safety-monitoring-system" element={<Navigate to="/recording" replace />} />
          <Route path="/history" element={<ProtectedRoute><History /></ProtectedRoute>} />
          <Route path="/aegis" element={<ProtectedRoute><AegisDefenseMatrix /></ProtectedRoute>} />
          <Route path="/omni-vision" element={<Navigate to="/aegis" replace />} />
          <Route path="/camera-publisher/:cameraId" element={<ProtectedRoute><PublisherRoute /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </Router>
    </ThemeProvider>
  );
};

export default App;
