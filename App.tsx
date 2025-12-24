
import React, { useState, useEffect } from 'react';
import { UI_STRINGS, SAMPLE_PROMPTS } from './constants';
import { PromptCategory, PromptResult, HistoryItem } from './types';
import { generateEngineeredPrompt } from './services/geminiService';

const GlassCard: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = "" }) => (
  <div className={`bg-slate-900/40 backdrop-blur-xl border border-white/10 rounded-[2rem] shadow-2xl ${className}`}>
    {children}
  </div>
);

const Header: React.FC = () => (
  <header className="pt-20 pb-16 px-4 text-center relative">
    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[500px] bg-indigo-600/10 blur-[120px] -z-10 pointer-events-none"></div>
    <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/5 border border-white/10 rounded-full mb-8 backdrop-blur-md">
      <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_10px_#10b981]"></span>
      <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">Professional Engineering Engine v5.3</span>
    </div>
    <h1 className="text-7xl md:text-8xl font-black mb-6 tracking-tighter">
      <span className="bg-clip-text text-transparent bg-gradient-to-b from-white to-slate-500">Prompt</span>
      <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-emerald-400 ml-4">Engineer</span>
    </h1>
    <p className="text-slate-400 text-lg md:text-2xl max-w-3xl mx-auto leading-relaxed font-light">{UI_STRINGS.subtitle}</p>
  </header>
);

const App: React.FC = () => {
  const [input, setInput] = useState('');
  const [category, setCategory] = useState<PromptCategory>(PromptCategory.TECHNICAL);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PromptResult | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('pe_history_v5');
    if (saved) setHistory(JSON.parse(saved));
  }, []);

  const handleGenerate = async (customInput?: string) => {
    const targetInput = customInput || input;
    if (!targetInput.trim() || loading) return;
    setLoading(true);
    setResult(null);
    try {
      const data = await generateEngineeredPrompt(targetInput, category);
      setResult(data);
      const newItem: HistoryItem = {
        id: Math.random().toString(36).substr(2, 9),
        timestamp: Date.now(),
        input: targetInput,
        output: data,
        category: category
      };
      const updatedHistory = [newItem, ...history].slice(0, 10);
      setHistory(updatedHistory);
      localStorage.setItem('pe_history_v5', JSON.stringify(updatedHistory));
    } catch (error) {
      alert("خطا در ارتباط با سرور هوش مصنوعی.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!result) return;
    const blob = new Blob([result.engineeredPrompt], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `prompt-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen pb-32">
      <Header />
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-3 space-y-8 order-2 lg:order-1">
          <section>
            <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] mb-6 px-2">{UI_STRINGS.samples}</h3>
            <div className="space-y-3">
              {SAMPLE_PROMPTS.map((sample, i) => (
                <button key={i} onClick={() => { setInput(sample.text); handleGenerate(sample.text); }} className="w-full text-right p-4 rounded-2xl bg-white/[0.03] border border-white/5 hover:border-blue-500/30 hover:bg-white/[0.06] transition-all group">
                  <div className="text-[9px] text-blue-400 font-bold mb-1">{sample.category}</div>
                  <div className="text-sm text-slate-300 font-medium group-hover:text-white line-clamp-2">{sample.title}</div>
                </button>
              ))}
            </div>
          </section>

          {history.length > 0 && (
            <section>
              <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] mb-6 px-2">{UI_STRINGS.history}</h3>
              <div className="space-y-2">
                {history.map((item) => (
                  <button key={item.id} onClick={() => { setInput(item.input); setResult(item.output); setCategory(item.category); }} className="w-full text-right p-3 rounded-xl bg-white/[0.01] border border-white/[0.03] hover:bg-white/[0.05] transition-all">
                    <div className="text-[10px] text-slate-500 truncate">{item.input}</div>
                  </button>
                ))}
              </div>
            </section>
          )}
        </div>

        <div className="lg:col-span-9 space-y-10 order-1 lg:order-2">
          <GlassCard className="p-8 md:p-12 relative overflow-hidden group">
            <div className="flex flex-wrap gap-2 mb-10">
              {Object.values(PromptCategory).map((cat) => (
                <button key={cat} onClick={() => setCategory(cat)} className={`px-6 py-2 text-[11px] font-black rounded-full border transition-all duration-500 uppercase tracking-widest ${category === cat ? 'bg-blue-600 text-white border-blue-400 shadow-[0_0_20px_rgba(37,99,235,0.4)]' : 'bg-white/5 border-white/10 text-slate-500 hover:text-slate-300'}`}>
                  {cat}
                </button>
              ))}
            </div>
            <textarea value={input} onChange={(e) => setInput(e.target.value)} placeholder={UI_STRINGS.placeholder} className="w-full h-64 bg-black/40 border border-white/10 rounded-3xl p-8 text-2xl text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 resize-none transition-all placeholder:text-slate-800 font-light leading-relaxed" />
            <button onClick={() => handleGenerate()} disabled={loading || !input.trim()} className={`w-full mt-10 py-8 rounded-[2rem] font-black text-2xl flex items-center justify-center gap-4 transition-all duration-700 relative overflow-hidden group/btn ${loading ? 'bg-slate-800 text-slate-600 cursor-not-allowed' : 'bg-white text-black hover:scale-[1.02] active:scale-[0.98]'}`}>
              <span className="relative z-10">{loading ? UI_STRINGS.analyzing : UI_STRINGS.generate}</span>
              {loading && <div className="w-8 h-8 border-[4px] border-slate-700 border-t-white rounded-full animate-spin relative z-10" />}
            </button>
          </GlassCard>

          {result && (
            <div className="space-y-10 animate-in fade-in slide-in-from-bottom-10 duration-1000">
              <div className="relative">
                <div className="absolute -inset-1 bg-gradient-to-r from-blue-500 via-emerald-500 to-indigo-500 rounded-[2.5rem] blur opacity-20 transition duration-1000"></div>
                <GlassCard className="relative overflow-hidden">
                  <div className="px-10 py-6 bg-white/[0.03] border-b border-white/5 flex flex-wrap justify-between items-center gap-4">
                    <h3 className="text-white font-black flex items-center gap-4">
                      <div className="w-1.5 h-8 bg-blue-500 rounded-full"></div>
                      <span className="uppercase tracking-[0.2em] text-sm">{UI_STRINGS.engineeredOutput}</span>
                    </h3>
                    <div className="flex gap-3">
                      <button onClick={handleDownload} className="px-6 py-3 rounded-2xl text-xs font-black bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 transition-all flex items-center gap-2">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
                        {UI_STRINGS.download}
                      </button>
                      <button onClick={() => handleCopy(result.engineeredPrompt)} className={`px-8 py-3 rounded-2xl text-xs font-black transition-all duration-300 ${copied ? 'bg-emerald-500 text-white' : 'bg-white/10 hover:bg-white/20 text-white'}`}>
                        {copied ? UI_STRINGS.copied : UI_STRINGS.copy}
                      </button>
                    </div>
                  </div>
                  <div className="p-10 font-mono text-xl text-blue-100/90 leading-relaxed whitespace-pre-wrap bg-black/20 selection:bg-blue-500/40 min-h-[400px]">
                    {result.engineeredPrompt}
                  </div>
                </GlassCard>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <GlassCard className="p-10 bg-gradient-to-br from-blue-500/5 to-transparent border-blue-500/10">
                  <h4 className="text-blue-400 font-black text-xs uppercase tracking-[0.3em] mb-8 flex items-center gap-4">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a2 2 0 00-1.96 1.414l-.731 2.39a2 2 0 01-1.31 1.31l-2.39.731a2 2 0 01-1.414-1.96l.477-2.387a2 2 0 00-.547-1.022l-1.428-1.428z"/></svg>
                    {UI_STRINGS.logicOutput}
                  </h4>
                  <p className="text-slate-400 text-lg leading-9 text-justify font-light">{result.analysis}</p>
                </GlassCard>

                <GlassCard className="p-10 bg-gradient-to-br from-emerald-500/5 to-transparent border-emerald-500/10">
                  <h4 className="text-emerald-500 font-black text-xs uppercase tracking-[0.3em] mb-8 flex items-center gap-4">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>
                    {UI_STRINGS.proTips}
                  </h4>
                  <ul className="space-y-6">
                    {result.tips.map((tip, i) => (
                      <li key={i} className="text-slate-400 text-base flex gap-5 leading-relaxed">
                        <span className="flex-none w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center font-black text-xs">{i+1}</span>
                        <span className="pt-1">{tip}</span>
                      </li>
                    ))}
                  </ul>
                </GlassCard>
              </div>
            </div>
          )}
        </div>
      </div>
      <footer className="mt-40 text-center">
        <div className="w-12 h-1 bg-gradient-to-r from-blue-500 to-emerald-500 mx-auto mb-10 rounded-full opacity-30"></div>
        <div className="text-slate-700 text-[10px] font-black tracking-[0.8em] uppercase px-6">Professional Engineering Framework &copy; 2024</div>
      </footer>
    </div>
  );
};

export default App;
