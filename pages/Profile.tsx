
/**
 * PURPOSE: User Profile Management.
 * RESPONSIBILITY: Allows Super Admins to manage their credentials and authority settings.
 */
import React, { useState } from 'react';
import { Icons, COLORS } from '../constants';

const Profile: React.FC = () => {
  const [isEditing, setIsEditing] = useState(false);
  const [profile, setProfile] = useState({
    name: 'Director Prime',
    email: 'prime@suncube.ai',
    role: 'System Authority - Super Admin',
    sector: 'Global Operations',
    node: 'Zeta-9'
  });

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in slide-in-from-bottom duration-700">
      <div className="flex justify-between items-end">
        <div>
          <h3 className="text-3xl font-bold tracking-tight">Authority Profile</h3>
          <p className="text-slate-500 font-mono text-xs uppercase tracking-widest mt-1">ID: S-ADMIN-001 // SECURE SESSION ACTIVE</p>
        </div>
        <button 
          onClick={() => setIsEditing(!isEditing)}
          className="px-6 py-3 border border-orange-500/30 text-orange-500 rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-orange-500/10 transition-all"
        >
          {isEditing ? 'Save Changes' : 'Modify Credentials'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Profile Card */}
        <div className="md:col-span-1 glass-panel rounded-3xl p-8 border border-slate-800 text-center flex flex-col items-center">
           <div className="relative group mb-6">
              <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-slate-800 group-hover:border-orange-500 transition-all">
                 <img src="https://picsum.photos/seed/director/128" alt="Profile" className="w-full h-full object-cover" />
              </div>
              <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/40 rounded-full cursor-pointer">
                 <span className="text-[10px] font-bold uppercase text-white">Upload</span>
              </div>
           </div>
           <h4 className="text-xl font-bold text-white mb-1">{profile.name}</h4>
           <p className="text-xs text-orange-500 font-bold uppercase tracking-widest mb-6">{profile.role}</p>
           
           <div className="w-full space-y-3 pt-6 border-t border-slate-800">
              <div className="p-4 bg-slate-900/50 rounded-2xl border border-slate-800">
                 <p className="text-[9px] text-slate-600 font-bold uppercase mb-1">Clearance Level</p>
                 <p className="text-sm font-bold text-slate-200">Level 5 (Absolute)</p>
              </div>
              <div className="p-4 bg-slate-900/50 rounded-2xl border border-slate-800">
                 <p className="text-[9px] text-slate-600 font-bold uppercase mb-1">Active Nodes</p>
                 <p className="text-sm font-bold text-slate-200">4,200 Connected</p>
              </div>
           </div>
        </div>

        {/* Info Grid */}
        <div className="md:col-span-2 space-y-6">
           <div className="glass-panel rounded-3xl p-8 border border-slate-800 space-y-8">
              <h5 className="text-sm font-bold text-white uppercase tracking-widest border-b border-slate-800 pb-4">Personal Identifiers</h5>
              <div className="grid grid-cols-2 gap-8">
                 <div className="space-y-1">
                    <label className="text-[10px] text-slate-500 uppercase font-bold">Full Identity</label>
                    {isEditing ? (
                      <input className="w-full bg-slate-900 border border-slate-800 rounded-lg p-3 text-sm text-white focus:ring-1 ring-orange-500 outline-none" defaultValue={profile.name} />
                    ) : (
                      <p className="text-sm font-medium text-slate-200">{profile.name}</p>
                    )}
                 </div>
                 <div className="space-y-1">
                    <label className="text-[10px] text-slate-500 uppercase font-bold">Communication Endpoint</label>
                    {isEditing ? (
                      <input className="w-full bg-slate-900 border border-slate-800 rounded-lg p-3 text-sm text-white focus:ring-1 ring-orange-500 outline-none" defaultValue={profile.email} />
                    ) : (
                      <p className="text-sm font-medium text-slate-200">{profile.email}</p>
                    )}
                 </div>
                 <div className="space-y-1">
                    <label className="text-[10px] text-slate-500 uppercase font-bold">Operational Sector</label>
                    <p className="text-sm font-medium text-slate-200">{profile.sector}</p>
                 </div>
                 <div className="space-y-1">
                    <label className="text-[10px] text-slate-500 uppercase font-bold">Infrastructure Node</label>
                    <p className="text-sm font-medium text-slate-200">{profile.node}</p>
                 </div>
              </div>
           </div>

           <div className="glass-panel rounded-3xl p-8 border border-slate-800">
              <h5 className="text-sm font-bold text-white uppercase tracking-widest border-b border-slate-800 pb-4 mb-6">Governance Settings</h5>
              <div className="space-y-4">
                 {[
                   { label: 'Two-Factor Bio-Metric Authentication', active: true },
                   { label: 'Auto-Lock Inactive Sessions (15m)', active: true },
                   { label: 'Force Encrypted Log Export', active: false },
                 ].map((setting, i) => (
                   <div key={i} className="flex justify-between items-center p-4 bg-slate-900/50 rounded-2xl border border-slate-800">
                      <span className="text-xs font-medium text-slate-300">{setting.label}</span>
                      <div className={`w-10 h-5 rounded-full relative cursor-pointer transition-all ${setting.active ? 'bg-orange-600' : 'bg-slate-700'}`}>
                         <div className={`absolute top-1 w-3 h-3 rounded-full bg-white transition-all ${setting.active ? 'right-1' : 'left-1'}`}></div>
                      </div>
                   </div>
                 ))}
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
