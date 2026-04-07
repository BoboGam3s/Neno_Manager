import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import MainLayout from './components/MainLayout';
import LoginPage from './pages/auth/LoginPage';
import EvenementsPage from './pages/parametrage/EvenementsPage';
import ValeursPage from './pages/parametrage/ValeursPage';
import JoursFeriesPage from './pages/parametrage/JoursFeriesPage';
import ReferencesPage from './pages/parametrage/ReferencesPage';
import ArticlesPage from './pages/parametrage/ArticlesPage';
import CodesISOPage from './pages/parametrage/CodesISOPage';
import CalendriersTypesPage from './pages/parametrage/CalendriersTypesPage';
import AvisListPage from './pages/avis/AvisListPage';
import AvisFormPage from './pages/avis/AvisFormPage';
import AnnonceListPage from './pages/annonces/AnnonceListPage';
import AnnonceFormPage from './pages/annonces/AnnonceFormPage';
import DestinatairesPage from './pages/diffusion/DestinatairesPage';
import ListesDiffusionPage from './pages/diffusion/ListesDiffusionPage';
import DashboardPage from './pages/dashboard/DashboardPage';
import EventDashboardPage from './pages/dashboard/EventDashboardPage';

const ProtectedRoute = ({ children }) => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;
  return children;
};

import { App as AntdApp } from 'antd';

function App() {
  return (
    <AntdApp>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/" element={
              <ProtectedRoute>
                <MainLayout />
              </ProtectedRoute>
            }>
              <Route index element={<DashboardPage />} />
              <Route path="evenements/:id" element={<EventDashboardPage />} />
              <Route path="parametrage/evenements" element={<EvenementsPage />} />
              <Route path="parametrage/valeurs" element={<ValeursPage />} />
              <Route path="parametrage/feries" element={<JoursFeriesPage />} />
              <Route path="parametrage/references" element={<ReferencesPage />} />
              <Route path="parametrage/articles" element={<ArticlesPage />} />
              <Route path="parametrage/codes-iso" element={<CodesISOPage />} />
              <Route path="parametrage/calendriers" element={<CalendriersTypesPage />} />
              
              {/* Avis Module */}
              <Route path="avis" element={<AvisListPage />} />
              <Route path="avis/new" element={<AvisFormPage />} />
              <Route path="avis/edit/:id" element={<AvisFormPage />} />

              {/* Annonces Module */}
              <Route path="annonces" element={<AnnonceListPage />} />
              <Route path="annonces/new" element={<AnnonceFormPage />} />
              <Route path="annonces/edit/:id" element={<AnnonceFormPage />} />
              <Route path="annonces/view/:id" element={<AnnonceFormPage />} />

              {/* Diffusion Module */}
              <Route path="diffusion/destinataires" element={<DestinatairesPage />} />
              <Route path="diffusion/listes" element={<ListesDiffusionPage />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </AntdApp>
  );
}

export default App;
