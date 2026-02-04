import { useState, useRef, useEffect } from "react";
import { Send, Bot, User, Calculator, AlertCircle } from 'lucide-react';
import Header from "./Header";


function MathBot() {
    const [input, setInput] = useState('');
    const [messages, setMessages] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);

    const messagesEndRef = useRef(null);
    const inputRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behaviour: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    useEffect(() => {
    if (!isLoading) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 10);
    }
  }, [isLoading]);

    const handleSend = async (e) => {
        e.preventDefault();
        if (!input.trim()) return;

        const currentQuerry = input;
        setInput('');
        setError(null);
        setIsLoading(true);

        const newHistory = [...messages, { role: 'user', text: currentQuerry }];
        setMessages(newHistory);

        try {
            const payload = {
                history: messages,
                query: currentQuerry
            };

            const response = await fetch ('http://127.0.0.1:8000/api/prompt', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(payload),
            });

            if (!response.ok) {
                throw new Error('Failed to connect to the Math Bot');
            }

            const data = await response.json();

            setMessages(prev => [...prev, { role: 'model', text: data.Response }]);

        } catch (err) {
            console.error(err);
            setError('Could not reach the server!');
        } finally {
            setIsLoading(false);
        }
    };

    const clearChat = () => {
        setMessages([]);
        setError(null);
    };

    return (
        <div className="flex flex-col h-[100dvh] bg-slate-50 text-slate-900 font-sans">

            <Header clearchat={clearChat} />
            
            <div className="flex-1 overflow-y-auto p-2 md:p-4 space-y-4 scroll-smooth">
                {messages.length === 0 && (
                    <div className="flex flex-col items-center justify-center h-full text-slate-400 opacity-60 px-4 text-center">
                        <Calculator className="w-12 h-12 md:w-16 md:h-16 mb-4" />
                        <p className="text-base md:text-lg">Ask me a math problem!</p>
                        <p className="text-sm mt-2">Try: "Solve 2x + 5 = 15"</p>
                    </div>
                )}

                {messages.map((msg, index) => (
                    <div 
                        key={index} 
                        className={`flex w-full ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                        <div className={`flex max-w-[85%] md:max-w-[70%] gap-2 md:gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                        
                        
                            <div className={`w-7 h-7 md:w-8 md:h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-1 shadow-sm
                                ${msg.role === 'user' ? 'bg-indigo-500 text-white' : 'bg-emerald-500 text-white'}`}>
                                {msg.role === 'user' ? <User size={14} className="md:w-4 md:h-4" /> : <Bot size={14} className="md:w-4 md:h-4" />}
                            </div>

                        
                            <div className={`p-2.5 md:p-3 rounded-2xl shadow-sm text-sm md:text-base whitespace-pre-wrap leading-relaxed break-words
                                ${msg.role === 'user' 
                                ? 'bg-indigo-600 text-white rounded-tr-none' 
                                : 'bg-white border border-slate-200 text-slate-800 rounded-tl-none'}`}>
                                {msg.text}
                            </div>
                        </div>
                    </div>
                ))}

                {isLoading && (
                    <div className="flex justify-start w-full animate-in fade-in duration-300">
                        <div className="flex max-w-[85%] gap-2 md:gap-3">
                            <div className="w-7 h-7 md:w-8 md:h-8 rounded-full bg-emerald-500 text-white flex items-center justify-center flex-shrink-0 mt-1">
                                <Bot size={14} className="md:w-4 md:h-4" />
                            </div>
                            <div className="bg-white border border-slate-200 p-3 rounded-2xl rounded-tl-none shadow-sm flex items-center gap-1">
                                <div className="w-1.5 h-1.5 md:w-2 md:h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                                <div className="w-1.5 h-1.5 md:w-2 md:h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                                <div className="w-1.5 h-1.5 md:w-2 md:h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                            </div>
                        </div>
                    </div>
                )}

                {error && (
                    <div className="flex justify-center my-4 animate-in slide-in-from-bottom-2">
                        <div className="bg-red-50 text-red-600 border border-red-200 px-4 py-2 rounded-full text-xs md:text-sm flex items-center gap-2 shadow-sm">
                            <AlertCircle size={14} />
                            {error}
                        </div>
                    </div>
                )}

                <div ref={messagesEndRef} />

            </div>

            <div className="bg-white border-t border-slate-200 p-3 md:p-4">
                <form onSubmit={handleSend} className="max-w-4xl mx-auto relative flex items-center gap-2">
                    <input
                        autoFocus
                        ref={inputRef}
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Math problem..."
                        className="flex-1 bg-slate-100 text-slate-900 placeholder:text-slate-400 border-0 rounded-full py-2.5 px-4 md:py-3 md:px-5 text-sm md:text-base focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all outline-none shadow-inner"
                        disabled={isLoading}
                    />
                    <button
                        type="submit"
                        disabled={isLoading || !input.trim()}
                        className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white p-2.5 md:p-3 rounded-full shadow-lg transition-transform active:scale-95 flex-shrink-0"
                    >
                        <Send size={18} className="md:w-5 md:h-5" />
                    </button>
                </form>
            </div>

        </div>
    )
}

export default MathBot;