import React, { useState, useEffect } from 'react';
import { Article } from '../types';
import { useAuth } from '../contexts/AuthContext';
import AddIcon from './icons/AddIcon';
import DeleteIcon from './icons/DeleteIcon';

const ARTICLES_STORAGE_KEY = 'beni_ansar_articles';

const AdminArticleForm: React.FC<{ onAddArticle: (article: Article) => void }> = ({ onAddArticle }) => {
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!title.trim() || !content.trim()) {
            alert('الرجاء ملء كل من العنوان والمحتوى.');
            return;
        }
        onAddArticle({
            id: Date.now(),
            title,
            content,
        });
        setTitle('');
        setContent('');
    };

    return (
        <form onSubmit={handleSubmit} className="w-full max-w-3xl bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700/50 flex flex-col gap-4">
             <h3 className="text-xl font-bold mb-2 text-cyan-600 dark:text-cyan-300">إضافة مقال جديد</h3>
             <input 
                type="text"
                placeholder="عنوان المقال"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-4 py-3 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500"
             />
             <textarea
                placeholder="محتوى المقال..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={5}
                className="w-full px-4 py-3 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500"
            />
            <button
                type="submit"
                className="flex items-center justify-center gap-2 self-start px-6 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold rounded-full hover:opacity-90 transition-opacity duration-300"
            >
                <AddIcon />
                إضافة المقال
            </button>
        </form>
    )
}


const ArticlesSection: React.FC = () => {
  const { isAdmin } = useAuth();
  const [articles, setArticles] = useState<Article[]>([]);

  useEffect(() => {
    try {
        const storedArticles = localStorage.getItem(ARTICLES_STORAGE_KEY);
        if (storedArticles) {
            setArticles(JSON.parse(storedArticles));
        }
    } catch (error) {
        console.error("Failed to load articles from local storage", error);
    }
  }, []);

  const handleAddArticle = (newArticle: Article) => {
    const updatedArticles = [newArticle, ...articles];
    setArticles(updatedArticles);
    localStorage.setItem(ARTICLES_STORAGE_KEY, JSON.stringify(updatedArticles));
  };

  const handleDeleteArticle = (idToDelete: number) => {
    if (window.confirm('هل أنت متأكد من رغبتك في حذف هذا المقال؟')) {
        const updatedArticles = articles.filter(article => article.id !== idToDelete);
        setArticles(updatedArticles);
        localStorage.setItem(ARTICLES_STORAGE_KEY, JSON.stringify(updatedArticles));
    }
  };


  return (
    <div className="flex flex-col gap-8 items-center">
      <h2 className="text-3xl font-bold text-center">
        <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-500 to-blue-600">
            مقالات عن المدينة
        </span>
      </h2>
      
      {isAdmin && <AdminArticleForm onAddArticle={handleAddArticle} />}
      
      {articles.length > 0 ? (
        <div className="w-full max-w-3xl flex flex-col gap-6 mt-4">
          {articles.map((article) => (
            <div key={article.id} className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700/50">
              <div className="flex justify-between items-center mb-3">
                <h3 className="text-xl font-bold text-cyan-600 dark:text-cyan-300">{article.title}</h3>
                {isAdmin && (
                  <button 
                    onClick={() => handleDeleteArticle(article.id)} 
                    className="p-2 rounded-full text-slate-500 dark:text-slate-400 hover:bg-red-500/20 hover:text-red-400 transition-colors duration-200"
                    aria-label="حذف المقال"
                  >
                    <DeleteIcon />
                  </button>
                )}
              </div>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">{article.content}</p>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center text-slate-500 dark:text-slate-400 mt-4 bg-white dark:bg-slate-800/50 py-10 px-6 rounded-xl border border-slate-200 dark:border-slate-700/50">
             <h3 className="text-xl font-semibold text-slate-800 dark:text-white">لا توجد مقالات بعد</h3>
             <p className="mt-2">
                {isAdmin ? 'قم بإضافة أول مقال باستخدام النموذج أعلاه!' : 'سيتم إضافة مقالات شيقة قريباً. ترقبوا!'}
             </p>
        </div>
      )}
    </div>
  );
};

export default ArticlesSection;