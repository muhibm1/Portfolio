// The site's route table. Every page renders inside SiteLayout, the pathless layout route
// that supplies the name at the top and the tab bar at the bottom on every address.
import { Route, Routes } from 'react-router';
import CaseStudyPage from './components/CaseStudyPage';
import SiteLayout from './components/SiteLayout';
import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import ExperiencePage from './pages/ExperiencePage';
import PrivacyPage from './pages/PrivacyPage';
import NotFoundPage from './pages/NotFoundPage';
import WorkIndexPage from './pages/WorkIndexPage';

export default function App() {
  return (
    <Routes>
      <Route element={<SiteLayout />}>
        <Route index element={<HomePage />} />
        <Route path="work" element={<WorkIndexPage />} />
        <Route path="work/:slug" element={<CaseStudyPage />} />
        <Route path="experience" element={<ExperiencePage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="privacy" element={<PrivacyPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
