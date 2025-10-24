import React, { useState } from 'react';
import { Tab, UserLocation } from './types';
import Header from './components/Header';
import Tabs from './components/Tabs';
import MapSection from './components/MapSection';
import GallerySection from './components/GallerySection';
import ArticlesSection from './components/ArticlesSection';
import ChatSection from './components/ChatSection';
import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import LoginModal from './components/LoginModal';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>(Tab.Map);
  const [userLocation, setUserLocation] = useState<UserLocation | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [isLoginModalOpen, setLoginModalOpen] = useState(false);


  React.useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });
          setLocationError(null);
        },
        (error) => {
          console.error("Geolocation error:", error);
          setLocationError("لم نتمكن من الوصول إلى موقعك. يرجى تفعيل خدمات الموقع في متصفحك للحصول على أفضل النتائج.");
        }
      );
    } else {
      setLocationError("المتصفح لا يدعم خدمة تحديد المواقع.");
    }
  }, []);

  const renderContent = () => {
    switch (activeTab) {
      case Tab.Map:
        return <MapSection userLocation={userLocation} locationError={locationError} />;
      case Tab.Gallery:
        return <GallerySection />;
      case Tab.Articles:
        return <ArticlesSection />;
       case Tab.Chat:
        return <ChatSection />;
      default:
        return null;
    }
  };

  return (
    <ThemeProvider>
        <AuthProvider>
        <div className="min-h-screen bg-slate-100 dark:bg-slate-900 text-slate-800 dark:text-slate-100 transition-colors duration-300">
            <Header onLoginClick={() => setLoginModalOpen(true)} />
            <main className="container mx-auto px-4 py-8">
            <Tabs activeTab={activeTab} setActiveTab={setActiveTab} />
            <div className="mt-8">
                {renderContent()}
            </div>
            </main>
            <footer className="bg-slate-200 dark:bg-gray-900 border-t border-slate-300 dark:border-slate-700/50 text-slate-600 dark:text-slate-400">
                <div className="container mx-auto px-4 py-8 grid grid-cols-1 md:grid-cols-3 gap-8 text-center md:text-right">
                    <div>
                        <h3 className="font-bold text-lg text-slate-800 dark:text-white mb-2">دليل مدينة بني انصار</h3>
                        <p className="text-sm">بوابتك لاستكشاف كنوز بني انصار وفرخانة. كل ما تحتاجه في مكان واحد.</p>
                    </div>
                    <div>
                        <h3 className="font-bold text-lg text-slate-800 dark:text-white mb-2">روابط سريعة</h3>
                        <ul className="space-y-1 text-sm">
                            <li><a href="#" onClick={() => setActiveTab(Tab.Map)} className="hover:text-cyan-500 transition-colors">الخريطة التفاعلية</a></li>
                            <li><a href="#" onClick={() => setActiveTab(Tab.Gallery)} className="hover:text-cyan-500 transition-colors">معرض الصور</a></li>
                            <li><a href="#" onClick={() => setActiveTab(Tab.Articles)} className="hover:text-cyan-500 transition-colors">مقالات</a></li>
                            <li><a href="#" onClick={() => setActiveTab(Tab.Chat)} className="hover:text-cyan-500 transition-colors">دردشة الذكاء الاصطناعي</a></li>
                        </ul>
                    </div>
                    <div>
                        <h3 className="font-bold text-lg text-slate-800 dark:text-white mb-2">حول المشروع</h3>
                         <p className="text-sm">
                            تم تطوير هذا الدليل باستخدام واجهة برمجة تطبيقات Gemini للذكاء الاصطناعي لتوفير معلومات دقيقة ومحدثة.
                        </p>
                    </div>
                </div>
                <div className="text-center py-4 border-t border-slate-300 dark:border-slate-800 text-xs">
                    <p>&copy; {new Date().getFullYear()} دليل مدينة بني انصار. تم التطوير بواسطة Gemini.</p>
                </div>
            </footer>
            <LoginModal 
            isOpen={isLoginModalOpen}
            onClose={() => setLoginModalOpen(false)}
            />
        </div>
        </AuthProvider>
    </ThemeProvider>
  );
};

export default App;