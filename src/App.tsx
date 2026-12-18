import { Route, Routes } from 'react-router-dom';
import { Gate } from './access/Gate';
import { Layout } from './components/Layout';
import { Admin } from './pages/Admin';
import { Camera } from './pages/Camera';
import { Detail } from './pages/Detail';
import { Finder } from './pages/Finder';
import { Handwriting } from './pages/Handwriting';
import { Home } from './pages/Home';
import { NotFound } from './pages/NotFound';
import { PartPage } from './pages/PartPage';
import { Settings } from './pages/Settings';

export function App() {
  return (
    <Gate>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/incidences" element={<Finder />} />
          <Route path="/incidences/:part" element={<PartPage />} />
          <Route path="/incidences/:part/:id" element={<Detail />} />
          <Route path="/camera" element={<Camera />} />
          <Route path="/handwriting" element={<Handwriting />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Layout>
    </Gate>
  );
}
