import React from 'react';
import { Tab } from '../types';
import MapIcon from './icons/MapIcon';
import GalleryIcon from './icons/GalleryIcon';
import ArticleIcon from './icons/ArticleIcon';
import ChatIcon from './icons/ChatIcon';

interface TabsProps {
  activeTab: Tab;
  setActiveTab: (tab: Tab) => void;
}

const Tabs: React.FC<TabsProps> = ({ activeTab, setActiveTab }) => {
  const tabs = [
    { id: Tab.Map, label: 'الخريطة', icon: <MapIcon /> },
    { id: Tab.Gallery, label: 'المعرض', icon: <GalleryIcon /> },
    { id: Tab.Articles, label: 'مقالات', icon: <ArticleIcon /> },
    { id: Tab.Chat, label: 'دردشة الذكاء الاصطناعي', icon: <ChatIcon /> },
  ];

  return (
    <div className="flex justify-center border-b border-slate-300 dark:border-slate-700/50">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => setActiveTab(tab.id)}
          className={`
            relative w-full md:w-auto flex items-center justify-center gap-2 px-6 py-4 text-sm font-bold transition-colors duration-300 ease-in-out
            focus:outline-none focus:ring-2 focus:ring-inset focus:ring-cyan-500/50
            ${activeTab === tab.id
              ? 'text-cyan-500 dark:text-cyan-400'
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }
          `}
        >
          {tab.icon}
          <span>{tab.label}</span>
          {activeTab === tab.id && (
            <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-cyan-500 dark:bg-cyan-400 rounded-full"></span>
          )}
        </button>
      ))}
    </div>
  );
};

export default Tabs;