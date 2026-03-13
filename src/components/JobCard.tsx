import React from 'react';
import { motion } from 'motion/react';
import { MapPin, Building2, ExternalLink, Zap } from 'lucide-react';

interface JobCardProps {
  job: any;
  onApply: (id: number) => void | Promise<void>;
}

const JobCard: React.FC<JobCardProps> = ({ job, onApply }) => {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl hover:border-emerald-500/50 transition-all group"
    >
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-lg font-bold text-white group-hover:text-emerald-400 transition-colors">{job.title}</h3>
          <div className="flex items-center gap-4 mt-2 text-sm text-zinc-400">
            <div className="flex items-center gap-1">
              <Building2 size={14} />
              <span>{job.company}</span>
            </div>
            <div className="flex items-center gap-1">
              <MapPin size={14} />
              <span>{job.location}</span>
            </div>
          </div>
        </div>
        <div className="flex flex-col items-end gap-2">
          <div className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 ${
            job.match_score > 80 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-zinc-800 text-zinc-400'
          }`}>
            <Zap size={12} />
            {job.match_score}% Match
          </div>
          <span className="text-[10px] text-zinc-600 uppercase tracking-widest font-bold">{job.source}</span>
        </div>
      </div>

      <p className="text-sm text-zinc-500 line-clamp-2 mb-6 leading-relaxed">
        {job.description}
      </p>

      <div className="flex items-center justify-between pt-4 border-t border-zinc-800/50">
        <a 
          href={job.url} 
          target="_blank" 
          rel="noopener noreferrer"
          className="text-xs text-zinc-400 hover:text-white flex items-center gap-1 transition-colors"
        >
          View Original <ExternalLink size={12} />
        </a>
        <button
          onClick={() => onApply(job.id)}
          className="bg-emerald-500 hover:bg-emerald-400 text-black px-4 py-2 rounded-xl text-sm font-bold transition-all transform active:scale-95"
        >
          Auto Apply
        </button>
      </div>
    </motion.div>
  );
};

export default JobCard;
