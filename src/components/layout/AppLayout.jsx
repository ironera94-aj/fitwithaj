import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';
import { CommandPalette } from '../ui/CommandPalette';

export function AppLayout() {
  const { pathname } = useLocation();
  const [commandOpen, setCommandOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(() => {
    try {
      const saved = localStorage.getItem('fitwithaj_sidebar_open');
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });
  const [sidebarAutoHide, setSidebarAutoHide] = useState(() => {
    try {
      return localStorage.getItem('fitwithaj_sidebar_mode') === 'auto-hide';
    } catch {
      return false;
    }
  });

  const toggleSidebar = () => {
    setSidebarOpen((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('fitwithaj_sidebar_open', String(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const toggleSidebarMode = () => {
    setSidebarAutoHide((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(
          'fitwithaj_sidebar_mode',
          next ? 'auto-hide' : 'manual'
        );
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((o) => !o);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="app-canvas-bg flex min-h-screen flex-col text-[var(--text)]">
      <TopBar
        onOpenSearch={() => setCommandOpen(true)}
        sidebarOpen={sidebarOpen}
        onToggleSidebar={toggleSidebar}
        sidebarAutoHide={sidebarAutoHide}
        onToggleSidebarMode={toggleSidebarMode}
      />

      <div className="flex min-w-0 flex-1">
        <Sidebar isOpen={sidebarOpen} autoHide={sidebarAutoHide} />

        <main className="min-w-0 flex-1 px-4 pt-6 pb-24 sm:px-6 lg:px-8 lg:pb-10">
          <div className="mx-auto max-w-[1400px]">
            <AnimatePresence mode="wait">
              <motion.div
                key={pathname}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
              >
                <Outlet />
              </motion.div>
            </AnimatePresence>
          </div>
        </main>
      </div>

      <CommandPalette
        isOpen={commandOpen}
        onClose={() => setCommandOpen(false)}
      />
    </div>
  );
}
