// The part of the app that only approved users can download (served from /assets/p/, see middleware.js).
import { useEffect } from 'react';
import { Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { warmOfflineCache } from './lib/offline';
import { Admin } from './pages/Admin';
import { AdminSuggestions } from './pages/AdminSuggestions';
import { AdminRefs } from './pages/AdminRefs';
import { Camera } from './pages/Camera';
import { Detail } from './pages/Detail';
import { Finder } from './pages/Finder';
import { Handwriting } from './pages/Handwriting';
import { Home } from './pages/Home';
import { NotFound } from './pages/NotFound';
import { PartPage } from './pages/PartPage';
import { Settings } from './pages/Settings';
import { Suggestions } from './pages/Suggestions';
import { ContrastPage } from './tdm/ContrastPage';
import { DosePage } from './tdm/DosePage';
import { ProtocolList } from './tdm/ProtocolList';
import { ProtocolPage } from './tdm/ProtocolPage';
import { TimingPage } from './tdm/TimingPage';

export default function Protected() {
  useEffect(() => {
    const id = setTimeout(() => void warmOfflineCache(), 4000);
    return () => clearTimeout(id);
  }, []);
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/incidences" element={<Finder />} />
        <Route path="/incidences/:part" element={<PartPage />} />
        <Route path="/incidences/:part/:id" element={<Detail />} />
        <Route path="/camera" element={<Camera />} />
        <Route path="/handwriting" element={<Handwriting />} />
        <Route path="/tdm" element={<ProtocolList />} />
        <Route path="/tdm/protocols/:id" element={<ProtocolPage />} />
        <Route path="/tdm/contrast" element={<ContrastPage />} />
        <Route path="/tdm/timing" element={<TimingPage />} />
        <Route path="/tdm/dose" element={<DosePage />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/admin/suggestions" element={<AdminSuggestions />} />
        <Route path="/admin/refs" element={<AdminRefs />} />
        <Route path="/suggestions" element={<Suggestions />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Layout>
  );
}
