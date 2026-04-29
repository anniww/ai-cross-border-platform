import { useState, useEffect } from 'react';
import { I18nProvider } from './i18n';
import Sidebar from './components/layout/Sidebar';
import Header from './components/layout/Header';
import ChatWindow from './components/chat/ChatWindow';
import ImageGen from './modules/image-gen/ImageGen';
import SeoModule from './modules/seo/SeoModule';
import AdCopyModule from './modules/ad-copy/AdCopyModule';
import ComplianceModule from './modules/compliance/ComplianceModule';
import LandingPageModule from './modules/landing-page/LandingPageModule';
import ApiManagement from './modules/api-management/ApiManagement';

function AppContent() {
  const [activeModule, setActiveModule] = useState(() => localStorage.getItem('active_module') || 'imageGen');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      const mobile = window.innerWidth < 1024;
      setIsMobile(mobile);
      if (mobile) setSidebarCollapsed(true);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    localStorage.setItem('active_module', activeModule);
  }, [activeModule]);

  const handleModuleChange = (module) => {
    setActiveModule(module);
    if (isMobile) setSidebarCollapsed(true);
  };

  const renderModule = () => {
    switch (activeModule) {
      case 'imageGen': return <ImageGen />;
      case 'seo': return <SeoModule />;
      case 'adCopy': return <AdCopyModule />;
      case 'compliance': return <ComplianceModule />;
      case 'landingPage': return <LandingPageModule />;
      case 'apiManagement': return <ApiManagement />;
      default: return <ImageGen />;
    }
  };

  return (
    <div className="h-screen flex overflow-hidden bg-slate-50">
      {isMobile && !sidebarCollapsed && (
        <div className="fixed inset-0 bg-black/40 z-30" onClick={() => setSidebarCollapsed(true)} />
      )}
      <Sidebar
        activeModule={activeModule}
        onModuleChange={handleModuleChange}
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
      />
      <div className={`flex-1 flex flex-col transition-all duration-300 ${sidebarCollapsed ? 'ml-16' : 'ml-56'}`}>
        <Header onChatToggle={() => setChatOpen(!chatOpen)} />
        <main className="flex-1 overflow-hidden">
          {renderModule()}
        </main>
      </div>
      <ChatWindow isOpen={chatOpen} onClose={() => setChatOpen(false)} />
    </div>
  );
}

export default function App() {
  return (
    <I18nProvider>
      <AppContent />
    </I18nProvider>
  );
}
