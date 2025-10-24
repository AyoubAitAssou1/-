import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, MessageRole } from '../types';
import { streamChat } from '../services/geminiService';
import { useAuth } from '../contexts/AuthContext';

const ChatSection: React.FC = () => {
    const [history, setHistory] = useState<ChatMessage[]>([
        {
            role: MessageRole.MODEL,
            parts: [{ text: "أهلاً بك! أنا دليلك الذكي لمدينة بني انصار. كيف يمكنني مساعدتك اليوم؟" }],
        },
    ]);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const chatContainerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (chatContainerRef.current) {
            chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
        }
    }, [history]);

    const handleSendMessage = async () => {
        if (!newMessage.trim() || loading) return;

        const userMessage: ChatMessage = {
            role: MessageRole.USER,
            parts: [{ text: newMessage }],
        };

        setHistory(prev => [...prev, userMessage]);
        setNewMessage('');
        setLoading(true);
        setError(null);
        
        let currentModelResponse = '';
        
        try {
            const stream = await streamChat(history, newMessage);
            
            // Add a placeholder for the model's response
            setHistory(prev => [
              ...prev,
              { role: MessageRole.MODEL, parts: [{ text: '' }] },
            ]);

            for await (const chunk of stream) {
                currentModelResponse += chunk.text;
                setHistory(prev => {
                    const newHistory = [...prev];
                    newHistory[newHistory.length - 1] = {
                        role: MessageRole.MODEL,
                        parts: [{ text: currentModelResponse }],
                    };
                    return newHistory;
                });
            }
        } catch (err) {
            setError("عذراً، حدث خطأ أثناء التواصل مع الدليل الذكي. يرجى المحاولة مرة أخرى.");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col h-[70vh] max-w-3xl mx-auto bg-white dark:bg-slate-800/50 shadow-lg rounded-xl border border-slate-200 dark:border-slate-700/50">
            <div ref={chatContainerRef} className="flex-1 p-6 overflow-y-auto space-y-4">
                {history.map((msg, index) => (
                    <div key={index} className={`flex items-end gap-2 ${msg.role === MessageRole.USER ? 'justify-end' : 'justify-start'}`}>
                        {msg.role === MessageRole.MODEL && <span className="flex-shrink-0 h-8 w-8 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 text-white flex items-center justify-center text-sm font-bold">AI</span>}
                        <div className={`px-4 py-3 rounded-2xl max-w-sm md:max-w-md ${
                            msg.role === MessageRole.USER 
                                ? 'bg-cyan-500 text-white rounded-br-none' 
                                : 'bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-bl-none'
                        }`}>
                            <p className="whitespace-pre-wrap">{msg.parts[0].text || '...'}</p>
                        </div>
                    </div>
                ))}
                {loading && history[history.length -1].role === MessageRole.USER && (
                     <div className="flex items-end gap-2 justify-start">
                        <span className="flex-shrink-0 h-8 w-8 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 text-white flex items-center justify-center text-sm font-bold">AI</span>
                         <div className="px-4 py-3 rounded-2xl bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-bl-none">
                             <div className="flex items-center gap-1">
                                <span className="h-2 w-2 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                                <span className="h-2 w-2 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                                <span className="h-2 w-2 bg-slate-400 rounded-full animate-bounce"></span>
                             </div>
                         </div>
                     </div>
                )}
            </div>

            {error && <p className="text-center text-red-500 dark:text-red-400 text-sm pb-2">{error}</p>}
            
            <div className="p-4 border-t border-slate-200 dark:border-slate-700/50">
                <div className="flex items-center gap-2">
                    <input
                        type="text"
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                        placeholder="اسأل عن أي شيء في بني انصار..."
                        className="w-full px-4 py-3 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-full focus:outline-none focus:ring-2 focus:ring-cyan-500 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500"
                    />
                    <button
                        onClick={handleSendMessage}
                        disabled={loading || !newMessage.trim()}
                        className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold rounded-full hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-opacity duration-300 flex-shrink-0"
                    >
                        إرسال
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ChatSection;