import { useState } from 'react';
import BottomNav from './components/BottomNav';
import FeedPage from './pages/FeedPage';
import RoutesPage from './pages/RoutesPage';
import ReaderPage from './pages/ReaderPage';
import SharePage from './pages/SharePage';
import LoginPage from './pages/LoginPage';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [importedFile, setImportedFile] = useState(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [activeTab, setActiveTab] = useState('feed');
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [renderedTab, setRenderedTab] = useState('feed');

  // When a file is imported, switch to the reader tab automatically
  const handleFileImport = (file) => {
    setImportedFile(file);
    setCurrentPage(0);
    handleTabChange('reader');
  };

  // Close the book and go back to feed
  const handleCloseBook = () => {
    setImportedFile(null);
    setCurrentPage(0);
    handleTabChange('feed');
  };

  const handleTabChange = (tabId) => {
    if (tabId === activeTab || isTransitioning) return;
    
    setIsTransitioning(true);
    setActiveTab(tabId);
    
    // Allow out-animation to play (using CSS classes in actual implementation)
    setTimeout(() => {
      setRenderedTab(tabId);
      setIsTransitioning(false);
    }, 300); // Matches var(--duration-normal)
  };

  if (!isAuthenticated) {
    return (
      <div className="app-shell">
        <LoginPage onLogin={() => setIsAuthenticated(true)} />
      </div>
    );
  }



  return (
    <div className="app-shell">
      <main className="page-wrapper" style={{ height: 'calc(100dvh - 72px)', overflowY: 'auto' }}>
        <div style={{
           opacity: isTransitioning ? 0 : 1,
           transform: isTransitioning ? 'scale(0.98)' : 'scale(1)',
           transition: 'all 300ms var(--ease-smooth)',
           height: '100%',
           display: 'flex',
           flexDirection: 'column'
        }}>
          {renderedTab === 'feed' && <FeedPage onFileSelect={handleFileImport} />}
          {renderedTab === 'routes' && <RoutesPage />}
          {renderedTab === 'reader' && (
            <ReaderPage 
              importedFile={importedFile} 
              onFileSelect={handleFileImport}
              onCloseBook={handleCloseBook}
              currentPage={currentPage}
              onPageChange={setCurrentPage}
            />
          )}
          {renderedTab === 'share' && <SharePage />}
        </div>
      </main>
      
      <BottomNav activeTab={activeTab} onTabChange={handleTabChange} />
    </div>
  );
}

export default App;
