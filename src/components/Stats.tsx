import React from 'react';
import { motion } from 'motion/react';
import { Briefcase, CheckCircle, Clock, XCircle } from 'lucide-react';

const Stats = ({ stats }: { stats: any }) => {
  const cards = [
    { label: 'Jobs Discovered', value: stats.discovered, icon: Clock, color: 'text-blue-400', bg: 'bg-blue-400/10' },
    { label: 'Applications Sent', value: stats.applied, icon: Briefcase, color: 'text-emerald-400', bg: 'bg-emerald-400/10' },
    { label: 'Interviews', value: stats.interviews, icon: CheckCircle, color: 'text-purple-400', bg: 'bg-purple-400/10' },
    { label: 'Rejections', value: stats.rejected, icon: XCircle, color: 'text-red-400', bg: 'bg-red-400/10' },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {cards.map((card, index) => (
        <motion.div
          key={card.label}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
          className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl"
        >
          <div className="flex items-center justify-between mb-4">
            <div className={`p-2 rounded-lg ${card.bg}`}>
              <card.icon className={card.color} size={20} />
            </div>
          </div>
          <div className="text-3xl font-bold text-white mb-1">{card.value}</div>
          <div className="text-sm text-zinc-500 font-medium">{card.label}</div>
        </motion.div>
      ))}
    </div>
  );
};

export default Stats;
