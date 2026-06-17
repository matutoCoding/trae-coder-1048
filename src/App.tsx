import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Layout from "@/components/Layout";
import Dashboard from "@/pages/Dashboard";
import BlockList from "@/pages/BlockList";
import VoyageList from "@/pages/VoyageList";
import SamplingList from "@/pages/SamplingList";
import SampleAnalysis from "@/pages/SampleAnalysis";
import TopographyData from "@/pages/TopographyData";
import CtdData from "@/pages/CtdData";
import EnvironmentData from "@/pages/EnvironmentData";
import RobotManagement from "@/pages/RobotManagement";
import EquipmentMaintenance from "@/pages/EquipmentMaintenance";
import ResourceAssessment from "@/pages/ResourceAssessment";
import ReportGenerator from "@/pages/ReportGenerator";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/blocks" element={<BlockList />} />
          <Route path="/voyages" element={<VoyageList />} />
          <Route path="/voyages/:id" element={<VoyageList />} />
          <Route path="/sampling" element={<SamplingList />} />
          <Route path="/sampling/analysis" element={<SampleAnalysis />} />
          <Route path="/data/topography" element={<TopographyData />} />
          <Route path="/data/ctd" element={<CtdData />} />
          <Route path="/data/environment" element={<EnvironmentData />} />
          <Route path="/equipment/robots" element={<RobotManagement />} />
          <Route path="/equipment/maintenance" element={<EquipmentMaintenance />} />
          <Route path="/assessment" element={<ResourceAssessment />} />
          <Route path="/reports" element={<ReportGenerator />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </Router>
  );
}
