import { useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import DemoGuideModal from './components/DemoGuideModal';
import HomePage from './pages/HomePage';
import SubmitComplaintPage from './pages/SubmitComplaintPage';
import TrackComplaintPage from './pages/TrackComplaintPage';
import LiveMapPage from './pages/LiveMapPage';
import CitizenDashboardPage from './pages/CitizenDashboardPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import LoginPage from './pages/LoginPage';

export default function App() {
  const [demoOpen, setDemoOpen] = useState(false);

  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="flex min-h-screen flex-col bg-slate-50">
          <Navbar onOpenDemoGuide={() => setDemoOpen(true)} />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/submit" element={<SubmitComplaintPage />} />
              <Route path="/track" element={<TrackComplaintPage />} />
              <Route path="/track/:trackingId" element={<TrackComplaintPage />} />
              <Route path="/map" element={<LiveMapPage />} />
              <Route path="/citizen" element={<CitizenDashboardPage />} />
              <Route path="/admin" element={<AdminDashboardPage />} />
              <Route path="/login" element={<LoginPage />} />
            </Routes>
          </main>
          <Footer onOpenDemoGuide={() => setDemoOpen(true)} />
          <DemoGuideModal open={demoOpen} onClose={() => setDemoOpen(false)} />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
