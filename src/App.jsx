import { useCallback, useEffect, useState } from 'react';
import Header from './components/Header.jsx';
import Modal from './components/Modal.jsx';
import Methodology from './components/Methodology.jsx';
import SubmitForm from './components/SubmitForm.jsx';
import SearchDialog from './components/SearchDialog.jsx';
import PageTransition from './components/PageTransition.jsx';
import HomePage from './pages/HomePage.jsx';
import BriefPage from './pages/BriefPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import { useHashRoute, useRouteDirection } from './lib/router.js';
import { LiveDataProvider } from './lib/LiveDataContext.jsx';

export default function App() {
  const route = useHashRoute();
  const direction = useRouteDirection(route.path);
  const [modal, setModal] = useState(null);
  const closeModal = useCallback(() => setModal(null), []);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (route.anchor) {
      const target = document.getElementById(route.anchor);
      if (target) {
        requestAnimationFrame(() => target.scrollIntoView({ behavior: 'smooth', block: 'start' }));
      }
    }
    return undefined;
  }, [route.path, route.anchor]);

  useEffect(() => {
    const handleShortcut = (event) => {
      const tag = event.target.tagName;
      const isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || event.target.isContentEditable;
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); setModal('search'); }
      if (event.key === '/' && !isTyping && !modal) { event.preventDefault(); setModal('search'); }
    };
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, [modal]);

  return (
    <LiveDataProvider>
      <Header currentPath={route.path} onSearch={() => setModal('search')} onSubmit={() => setModal('submit')} />
      <PageTransition path={route.path} direction={direction}>
        {route.path === '/dashboard' ? <DashboardPage /> : route.path === '/brief' ? <BriefPage /> : <HomePage onMethodology={() => setModal('method')} onSubmit={() => setModal('submit')} />}
      </PageTransition>
      {modal === 'method' && <Modal title="数据从哪来，如何被排序？" eyebrow="METHODOLOGY / TRANSPARENT BY DEFAULT" onClose={closeModal} wide><Methodology /></Modal>}
      {modal === 'submit' && <Modal title="提交一个值得关注的条目" eyebrow="COMMUNITY / SUBMISSION" onClose={closeModal}><SubmitForm /></Modal>}
      {modal === 'search' && <SearchDialog onClose={closeModal} />}
    </LiveDataProvider>
  );
}
