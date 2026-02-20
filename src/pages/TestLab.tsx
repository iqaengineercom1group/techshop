import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Send, AlertCircle, CheckCircle2, Download, Upload, RefreshCw, FlaskConical } from 'lucide-react';

export default function TestLab() {
  const [results, setResults] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [customHeader, setCustomHeader] = useState({ key: 'X-Test-Header', value: 'Fiddler-Test' });

  const runTest = async (name: string, fetcher: () => Promise<any>) => {
    setLoading(true);
    setResults({ name, status: 'Running...' });
    try {
      const data = await fetcher();
      setResults({ name, status: 'Success', data });
    } catch (err: any) {
      setResults({ name, status: 'Error', error: err.message });
    } finally {
      setLoading(false);
    }
  };

  const testHeaders = () => runTest('Echo Headers', async () => {
    const res = await fetch('/api/test/headers', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        [customHeader.key]: customHeader.value
      },
      body: JSON.stringify({ test: 'data', timestamp: Date.now() })
    });
    return res.json();
  });

  const testCookies = (action: 'set' | 'get') => runTest('Cookie Manipulation', async () => {
    const url = action === 'set' 
      ? `/api/test/cookies?action=set&name=TestCookie&value=Value_${Date.now()}`
      : '/api/test/cookies';
    const res = await fetch(url);
    return res.json();
  });

  const testError = (code: number) => runTest(`Error Simulation (${code})`, async () => {
    const res = await fetch(`/api/test/error?code=${code}`);
    if (!res.ok) {
      const errorData = await res.json();
      throw new Error(`Server returned ${res.status}: ${JSON.stringify(errorData)}`);
    }
    return res.json();
  });

  const testRedirect = () => {
    window.location.href = '/api/test/redirect?to=/test-lab?redirected=true';
  };

  const testUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    runTest('File Upload', async () => {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/test/upload', {
        method: 'POST',
        body: formData
      });
      return res.json();
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-12">
        <div className="flex items-center gap-3 mb-2">
          <div className="bg-zinc-900 text-white p-2 rounded-lg">
            <FlaskConical size={24} />
          </div>
          <h1 className="text-4xl font-bold text-zinc-900 tracking-tight">Fiddler Test Lab</h1>
        </div>
        <p className="text-zinc-500 text-lg max-w-2xl">
          A specialized environment for generating controlled HTTP traffic. 
          Monitor these requests in Fiddler to analyze headers, payloads, and server responses.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Controls Sidebar */}
        <div className="lg:col-span-4 space-y-6">
          <section className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-zinc-100 bg-zinc-50/50 flex items-center justify-between">
              <h2 className="text-sm font-bold text-zinc-900 uppercase tracking-wider flex items-center gap-2">
                <Send size={16} className="text-zinc-400" /> Headers
              </h2>
              <span className="text-[10px] font-mono bg-zinc-200 px-1.5 py-0.5 rounded text-zinc-600">POST</span>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-zinc-400 uppercase mb-1 tracking-widest">Header Key</label>
                  <input 
                    type="text" 
                    className="w-full px-3 py-2 border border-zinc-200 rounded-lg text-sm font-mono focus:ring-2 focus:ring-zinc-900 outline-none transition-all"
                    value={customHeader.key}
                    onChange={e => setCustomHeader(prev => ({ ...prev, key: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-zinc-400 uppercase mb-1 tracking-widest">Header Value</label>
                  <input 
                    type="text" 
                    className="w-full px-3 py-2 border border-zinc-200 rounded-lg text-sm font-mono focus:ring-2 focus:ring-zinc-900 outline-none transition-all"
                    value={customHeader.value}
                    onChange={e => setCustomHeader(prev => ({ ...prev, value: e.target.value }))}
                  />
                </div>
              </div>
              <button 
                onClick={testHeaders}
                disabled={loading}
                className="w-full bg-zinc-900 text-white py-2.5 rounded-xl font-bold hover:bg-zinc-800 transition-all active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {loading ? <RefreshCw className="animate-spin" size={18} /> : 'Execute Request'}
              </button>
            </div>
          </section>

          <section className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-zinc-100 bg-zinc-50/50">
              <h2 className="text-sm font-bold text-zinc-900 uppercase tracking-wider flex items-center gap-2">
                <RefreshCw size={16} className="text-zinc-400" /> State & Flow
              </h2>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-2 gap-3">
                <button 
                  onClick={() => testCookies('set')} 
                  className="flex flex-col items-center justify-center p-4 border border-zinc-100 rounded-xl hover:bg-zinc-50 transition-colors group"
                >
                  <span className="text-xs font-bold text-zinc-900 mb-1">Set Cookie</span>
                  <span className="text-[10px] text-zinc-400 group-hover:text-zinc-600">Set-Cookie Header</span>
                </button>
                <button 
                  onClick={() => testCookies('get')} 
                  className="flex flex-col items-center justify-center p-4 border border-zinc-100 rounded-xl hover:bg-zinc-50 transition-colors group"
                >
                  <span className="text-xs font-bold text-zinc-900 mb-1">Get Cookies</span>
                  <span className="text-[10px] text-zinc-400 group-hover:text-zinc-600">Cookie Header</span>
                </button>
                <button 
                  onClick={testRedirect} 
                  className="col-span-2 flex items-center justify-between p-4 border border-zinc-100 rounded-xl hover:bg-zinc-50 transition-colors group"
                >
                  <span className="text-xs font-bold text-zinc-900">Test 302 Redirect</span>
                  <span className="text-[10px] font-mono bg-amber-100 text-amber-700 px-2 py-0.5 rounded">FOUND</span>
                </button>
              </div>
            </div>
          </section>

          <section className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-zinc-100 bg-zinc-50/50">
              <h2 className="text-sm font-bold text-zinc-900 uppercase tracking-wider flex items-center gap-2">
                <AlertCircle size={16} className="text-zinc-400" /> Status Codes
              </h2>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-3 gap-2">
                {[400, 401, 404].map(code => (
                  <button 
                    key={code}
                    onClick={() => testError(code)} 
                    className="py-3 rounded-xl text-sm font-mono font-bold border border-zinc-100 hover:bg-zinc-50 transition-all active:scale-95"
                  >
                    {code}
                  </button>
                ))}
                <button 
                  onClick={() => testError(500)} 
                  className="col-span-3 py-3 rounded-xl bg-red-50 text-red-600 border border-red-100 text-sm font-bold hover:bg-red-100 transition-all"
                >
                  500 Internal Server Error
                </button>
              </div>
            </div>
          </section>

          <section className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-zinc-100 bg-zinc-50/50">
              <h2 className="text-sm font-bold text-zinc-900 uppercase tracking-wider flex items-center gap-2">
                <Upload size={16} className="text-zinc-400" /> File System
              </h2>
            </div>
            <div className="p-6 space-y-3">
              <label className="group block w-full text-center border-2 border-dashed border-zinc-100 p-6 rounded-2xl cursor-pointer hover:border-zinc-300 hover:bg-zinc-50 transition-all">
                <input type="file" className="hidden" onChange={testUpload} />
                <div className="bg-zinc-100 w-10 h-10 rounded-full flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
                  <Upload size={20} className="text-zinc-500" />
                </div>
                <span className="text-xs font-bold text-zinc-900 block">Upload Multipart</span>
                <span className="text-[10px] text-zinc-400">Test binary data transfer</span>
              </label>
              <a 
                href="/api/test/download" 
                className="w-full bg-zinc-50 text-zinc-900 py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-zinc-100 transition-all border border-zinc-100"
              >
                <Download size={18} /> Download Test File
              </a>
            </div>
          </section>
        </div>

        {/* Results Display */}
        <div className="lg:col-span-8 h-full min-h-[600px]">
          <div className="bg-zinc-950 rounded-3xl border border-zinc-800 shadow-2xl h-full flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-zinc-800 flex justify-between items-center bg-zinc-900/40 backdrop-blur-md sticky top-0 z-10">
              <div className="flex items-center gap-3">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-[#FF5F56] shadow-[0_0_8px_rgba(255,95,86,0.4)]" />
                  <div className="w-3 h-3 rounded-full bg-[#FFBD2E] shadow-[0_0_8px_rgba(255,189,46,0.4)]" />
                  <div className="w-3 h-3 rounded-full bg-[#27C93F] shadow-[0_0_8px_rgba(39,201,63,0.4)]" />
                </div>
                <div className="h-4 w-[1px] bg-zinc-800 mx-1" />
                <span className="text-[10px] font-mono font-bold text-zinc-500 uppercase tracking-widest">Inspector v1.0</span>
              </div>
              {results && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className={`text-[10px] font-mono font-bold px-3 py-1 rounded-full border ${
                    results.status === 'Success' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 
                    results.status === 'Error' ? 'bg-red-500/10 text-red-400 border-red-500/20' : 
                    'bg-zinc-500/10 text-zinc-400 border-zinc-500/20'
                  }`}
                >
                  {results.status.toUpperCase()}
                </motion.div>
              )}
            </div>
            
            <div className="flex-1 p-8 font-mono text-sm overflow-auto custom-scrollbar">
              {results ? (
                <motion.div 
                  key={results.name + results.status}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-6"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-zinc-600 block text-[10px] uppercase tracking-widest mb-1">Current Session</span>
                      <h3 className="text-zinc-100 text-xl font-bold tracking-tight">{results.name}</h3>
                    </div>
                    <div className="text-right">
                      <span className="text-zinc-600 block text-[10px] uppercase tracking-widest mb-1">Timestamp</span>
                      <span className="text-zinc-400 text-xs">{new Date().toLocaleTimeString()}</span>
                    </div>
                  </div>

                  <div className="h-[1px] bg-zinc-800/50 w-full" />

                  {results.data && (
                    <div className="space-y-4">
                      <div className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        <span className="text-zinc-400 text-xs font-bold uppercase tracking-widest">Response Body</span>
                      </div>
                      <pre className="text-emerald-400/90 bg-zinc-900/50 p-6 rounded-2xl border border-zinc-800/50 leading-relaxed overflow-x-auto">
                        {JSON.stringify(results.data, null, 2)}
                      </pre>
                    </div>
                  )}

                  {results.error && (
                    <div className="space-y-4">
                      <div className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-red-500" />
                        <span className="text-zinc-400 text-xs font-bold uppercase tracking-widest">Exception Caught</span>
                      </div>
                      <div className="text-red-400 bg-red-950/20 p-6 rounded-2xl border border-red-900/30 leading-relaxed">
                        <p className="font-bold mb-2 text-red-300">Runtime Error:</p>
                        <code className="text-xs opacity-80">{results.error}</code>
                      </div>
                    </div>
                  )}

                  <div className="pt-8">
                    <p className="text-[10px] text-zinc-700 italic">
                      // End of response stream. Check Fiddler for raw packet data.
                    </p>
                  </div>
                </motion.div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-zinc-700 text-center max-w-xs mx-auto">
                  <div className="relative mb-6">
                    <FlaskConical size={64} className="opacity-10" />
                    <motion.div 
                      animate={{ 
                        scale: [1, 1.2, 1],
                        opacity: [0.1, 0.3, 0.1]
                      }}
                      transition={{ duration: 4, repeat: Infinity }}
                      className="absolute inset-0 bg-zinc-400 blur-3xl -z-10"
                    />
                  </div>
                  <h3 className="text-zinc-400 font-bold mb-2">Awaiting Input</h3>
                  <p className="text-xs leading-relaxed opacity-60">
                    Select a diagnostic test from the sidebar to begin traffic generation.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
