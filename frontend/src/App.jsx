import { Route, Routes } from 'react-router-dom';
import ShellLayout from './layouts/ShellLayout';
import OverviewPage from './pages/OverviewPage';
import BrowsePage from './pages/BrowsePage';
import CreatePage from './pages/CreatePage';
import OccasionDetailPage from './pages/OccasionDetailPage';
import EditPage from './pages/EditPage';
import CalendarPage from './pages/CalendarPage';
import PrioritiesPage from './pages/PrioritiesPage';
import DonePage from './pages/DonePage';
import PreferencesPage from './pages/PreferencesPage';
import NotFoundPage from './pages/NotFoundPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import { ProtectedRoute, PublicOnlyRoute } from './components/AuthGate';

// Route table. Each <Route> maps a URL to a page component.
// The URL changes, React swaps the page, the browser never reloads (SPA).
export default function App() {
  return (
    <Routes>
      <Route element={<PublicOnlyRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>
      <Route element={<ProtectedRoute />}>
        <Route element={<ShellLayout />}>
          <Route path="/" element={<OverviewPage />} />
          <Route path="/events" element={<BrowsePage />} />
          <Route path="/events/new" element={<CreatePage />} />
          <Route path="/events/edit/:id" element={<EditPage />} />
          <Route path="/events/:id" element={<OccasionDetailPage />} />
          <Route path="/calendar" element={<CalendarPage />} />
          <Route path="/priorities" element={<PrioritiesPage />} />
          <Route path="/completed" element={<DonePage />} />
          <Route path="/settings" element={<PreferencesPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Route>
    </Routes>
  );
}
