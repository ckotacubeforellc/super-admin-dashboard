
/**
 * PURPOSE: Application Entry & Routing.
 * RESPONSIBILITY: Sets up global provider Shells and maps URL paths to Page components.
 */ 
import React from 'react';
// Fixed: Using wildcard import to resolve 'no exported member' TypeScript error for HashRouter, Routes, and Route
import * as RouterDom from 'react-router-dom';
const { HashRouter, Routes, Route } = RouterDom;
const Router = HashRouter;
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import TicketCommandCenter from './pages/TicketCommandCenter';
import TechnicianOversight from './pages/TechnicianOversight';
import CustomerIntelligence from './pages/CustomerIntelligence';
import AIAlerts from './pages/AIAlerts';
import AuditLogs from './pages/AuditLogs';
import Profile from './pages/Profile';

const App: React.FC = () => {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/tickets" element={<TicketCommandCenter />} />
          <Route path="/technicians" element={<TechnicianOversight />} />
          <Route path="/customers" element={<CustomerIntelligence />} />
          <Route path="/ai-alerts" element={<AIAlerts />} />
          <Route path="/audit" element={<AuditLogs />} />
          <Route path="/profile" element={<Profile />} />
        </Routes>
      </Layout>
    </Router>
  );
};

export default App;