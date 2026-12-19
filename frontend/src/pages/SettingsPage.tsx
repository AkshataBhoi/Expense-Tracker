import React, { useState } from 'react';
import type { FC, FormEvent } from 'react';
import { User as UserIcon, Shield, Bell, Save, Check } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const SettingsPage: FC = () => {
  const { user } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [currency, setCurrency] = useState('INR');
  const [saved, setSaved] = useState(false);

  const handleSave = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="space-y-6 pb-12 max-w-4xl">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-text tracking-tight">
          Settings & Preferences
        </h1>
        <p className="text-xs sm:text-sm text-muted mt-1">
          Manage your personal profile, security configuration, and application preferences
        </p>
      </div>

      {saved && (
        <div className="p-4 rounded-xl bg-success-light text-success-dark font-semibold text-xs flex items-center gap-2">
          <Check size={16} /> Preferences updated successfully!
        </div>
      )}

      {/* Account Profile Card */}
      <div className="card p-6">
        <div className="flex items-center gap-3 pb-4 border-b border-border mb-6">
          <UserIcon size={20} className="text-primary" />
          <h3 className="font-extrabold text-base text-text">User Profile</h3>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-text block mb-1.5">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-border text-sm outline-none focus:border-primary"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-text block mb-1.5">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-border text-sm outline-none focus:border-primary"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-text block mb-1.5">Base Currency</label>
            <select
              value={currency}
              onChange={e => setCurrency(e.target.value)}
              className="w-full sm:w-1/2 px-3.5 py-2.5 rounded-xl border border-border text-sm outline-none bg-white"
            >
              <option value="INR">INR (₹) - Indian Rupee</option>
              <option value="USD">USD ($) - US Dollar</option>
              <option value="EUR">EUR (€) - Euro</option>
              <option value="GBP">GBP (£) - British Pound</option>
            </select>
          </div>

          <div className="pt-4 border-t border-border flex justify-end">
            <button type="submit" className="btn-primary py-2.5 px-5 text-xs sm:text-sm">
              <Save size={16} />
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
