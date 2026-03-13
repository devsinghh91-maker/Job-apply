/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Stats from './components/Stats';
import JobCard from './components/JobCard';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Filter, Play, Pause, RefreshCw } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isAgentRunning, setIsAgentRunning] = useState(false);
  const [jobs, setJobs] = useState<any[]>([]);
  const [stats, setStats] = useState({
    applied: 0,
    discovered: 0,
    interviews: 0,
    rejected: 0
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [jobsRes, statsRes] = await Promise.all([
        fetch('/api/jobs'),
        fetch('/api/stats')
      ]);
      const jobsData = await jobsRes.json();
      const statsData = await statsRes.json();
      
      setJobs(jobsData);
      setStats(statsData);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleApply = async (id: number) => {
    try {
      const res = await fetch('/api/jobs/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobId: id })
      });
      if (res.ok) {
        setJobs(prev => prev.filter(j => j.id !== id));
        setStats(prev => ({ ...prev, applied: prev.applied + 1 }));
      }
    } catch (error) {
      console.error("Error applying:", error);
    }
  };

  const handleDiscover = async () => {
    setIsLoading(true);
    try {
      await fetch('/api/jobs/discover', { method: 'POST' });
      await fetchData();
    } catch (error) {
      console.error("Error discovering jobs:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleConnectLinkedIn = async () => {
    try {
      const res = await fetch('/api/auth/linkedin');
      const { url } = await res.json();
      const authWindow = window.open(url, 'linkedin_oauth', 'width=600,height=700');
      
      // Post-auth handling would go here
    } catch (error) {
      console.error("LinkedIn OAuth error:", error);
    }
  };

  const toggleAgent = () => {
    setIsAgentRunning(!isAgentRunning);
    if (!isAgentRunning) {
      // Start a discovery loop
      handleDiscover();
    }
  };

  return (
    <div className="min-h-screen bg-black text-zinc-200 font-sans">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <main className="ml-64 p-8 max-w-7xl mx-auto">
        <header className="flex justify-between items-center mb-10">
          <div>
            <h2 className="text-3xl font-bold text-white tracking-tight">
              {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}
            </h2>
            <p className="text-zinc-500 mt-1">Welcome back, Dev. Your AI agent is ready.</p>
          </div>
          
          <div className="flex items-center gap-4">
            <button 
              onClick={toggleAgent}
              className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-bold transition-all ${
                isAgentRunning 
                  ? 'bg-zinc-800 text-zinc-400 border border-zinc-700' 
                  : 'bg-emerald-500 text-black hover:bg-emerald-400 shadow-lg shadow-emerald-500/20'
              }`}
            >
              {isAgentRunning ? <Pause size={18} /> : <Play size={18} />}
              {isAgentRunning ? 'Stop Agent' : 'Start Autonomous Agent'}
            </button>
            <button 
              onClick={fetchData}
              className="p-3 bg-zinc-900 border border-zinc-800 rounded-2xl text-zinc-400 hover:text-white transition-colors"
            >
              <RefreshCw size={20} className={isLoading ? 'animate-spin' : ''} />
            </button>
          </div>
        </header>

        <Stats stats={stats} />

        {activeTab === 'dashboard' || activeTab === 'jobs' ? (
          <div className="flex gap-8">
            <div className="flex-1">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-white">Recommended Jobs</h3>
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" size={16} />
                    <input 
                      type="text" 
                      placeholder="Search jobs..." 
                      className="bg-zinc-900 border border-zinc-800 rounded-xl pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-emerald-500/50 w-64"
                    />
                  </div>
                  <button className="p-2 bg-zinc-900 border border-zinc-800 rounded-xl text-zinc-400 hover:text-white">
                    <Filter size={18} />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4">
                <AnimatePresence mode="popLayout">
                  {jobs.length > 0 ? (
                    jobs.map((job) => (
                      <JobCard key={job.id} job={job} onApply={handleApply} />
                    ))
                  ) : (
                    <div className="text-center py-20 bg-zinc-900/50 rounded-3xl border border-dashed border-zinc-800">
                      <p className="text-zinc-500">No jobs found. Start the agent to discover new opportunities.</p>
                    </div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            <div className="w-80 space-y-6">
              <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl">
                <h4 className="font-bold text-white mb-4">Agent Activity</h4>
                <div className="space-y-4">
                  {[
                    { time: '2m ago', action: 'Analyzed "Senior Dev" at Google', status: 'Match 92%' },
                    { time: '15m ago', action: 'Applied to "Full Stack" at Vercel', status: 'Success' },
                    { time: '45m ago', action: 'Scanned 124 new jobs', status: 'Complete' },
                  ].map((log, i) => (
                    <div key={i} className="flex gap-3 text-sm">
                      <div className="w-1 bg-emerald-500/50 rounded-full h-auto" />
                      <div>
                        <p className="text-zinc-300 font-medium">{log.action}</p>
                        <div className="flex justify-between mt-1">
                          <span className="text-zinc-500 text-xs">{log.time}</span>
                          <span className="text-emerald-400 text-xs font-bold">{log.status}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-emerald-500/5 border border-emerald-500/20 p-6 rounded-2xl">
                <h4 className="font-bold text-emerald-400 mb-2">AI Tip</h4>
                <p className="text-sm text-zinc-400 leading-relaxed">
                  Your match score for "Product Manager" roles has increased by 12% after updating your skills with "Generative AI".
                </p>
              </div>
            </div>
          </div>
        ) : activeTab === 'profile' ? (
          <div className="max-w-2xl bg-zinc-900 border border-zinc-800 rounded-3xl p-8">
            <div className="flex items-center gap-6 mb-8">
              <div className="w-24 h-24 bg-zinc-800 rounded-full flex items-center justify-center text-3xl font-bold text-zinc-600">
                DS
              </div>
              <div>
                <h3 className="text-2xl font-bold text-white">Dev Singh</h3>
                <p className="text-zinc-500">Senior Full Stack Engineer</p>
              </div>
            </div>

            <div className="space-y-6">
              <div>
                <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2">LinkedIn Integration</label>
                <button 
                  onClick={handleConnectLinkedIn}
                  className="w-full flex items-center justify-center gap-2 bg-[#0077b5] hover:bg-[#006396] text-white py-3 rounded-xl font-bold transition-colors"
                >
                  <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>
                  Connect LinkedIn Account
                </button>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2">Resume (PDF)</label>
                <div className="border-2 border-dashed border-zinc-800 rounded-2xl p-8 text-center hover:border-emerald-500/50 transition-colors cursor-pointer">
                  <p className="text-sm text-zinc-500">Drag and drop your resume or click to upload</p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2">Job Preferences</label>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-zinc-800/50 rounded-xl border border-zinc-700">
                    <p className="text-xs text-zinc-500 mb-1">Desired Salary</p>
                    <p className="font-bold text-white">$140k - $180k</p>
                  </div>
                  <div className="p-4 bg-zinc-800/50 rounded-xl border border-zinc-700">
                    <p className="text-xs text-zinc-500 mb-1">Work Mode</p>
                    <p className="font-bold text-white">Remote / Hybrid</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-20">
            <p className="text-zinc-500">This section is coming soon.</p>
          </div>
        )}
      </main>
    </div>
  );
}

