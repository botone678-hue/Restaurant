import React, { useState } from 'react';
import { X, ShieldCheck, Lock, Mail, AlertCircle } from 'lucide-react';
import { AdminUser } from '../../types';
import { loginAdminApi } from '../../lib/api';

interface AdminLoginModalProps {
  onSuccessLogin: (user: AdminUser) => void;
  onClose: () => void;
}

export const AdminLoginModal: React.FC<AdminLoginModalProps> = ({ onSuccessLogin, onClose }) => {
  const [email, setEmail] = useState<string>('wekesavictor465@gmail.com');
  const [password, setPassword] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    try {
      const admin = await loginAdminApi(email, password);
      onSuccessLogin(admin);
    } catch (err: any) {
      setErrorMsg(err.message || 'Invalid credentials. Please verify your email and password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="relative w-full max-w-md bg-[#0D1B14] rounded-lg border-2 border-[#6B1E2B] shadow-2xl overflow-hidden my-8">
        
        {/* Header */}
        <div className="bg-[#142A1F] px-6 py-4 border-b border-[#B8923D]/30 flex items-center justify-between">
          <div className="flex items-center gap-2.5 font-mono-ledger text-sm text-[#D4AF5E] font-bold">
            <ShieldCheck className="w-5 h-5 text-[#6B1E2B]" />
            <span>SUPREME ADMIN AUTHENTICATION</span>
          </div>
          <button
            onClick={onClose}
            className="text-[#F3EFE4]/60 hover:text-[#F3EFE4] p-1 rounded hover:bg-[#0D1B14] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <div className="p-6 sm:p-8 font-mono-ledger text-xs space-y-6">
          
          <div className="text-center space-y-1">
            <div className="w-12 h-12 rounded-full bg-[#6B1E2B]/40 border border-[#B8923D] flex items-center justify-center mx-auto text-[#D4AF5E]">
              <Lock className="w-6 h-6" />
            </div>
            <h3 className="font-serif-display text-xl font-bold text-[#F3EFE4] pt-2">
              Management Portal
            </h3>
            <p className="text-[11px] text-[#F3EFE4]/70 font-sans">
              Strictly restricted to Supreme Restaurant & Accommodation administrators.
            </p>
          </div>

          {errorMsg && (
            <div className="p-3 bg-[#6B1E2B] border border-[#B8923D] rounded text-xs text-[#F3EFE4] flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[11px] text-[#B8923D] uppercase mb-1">
                Admin Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3 top-3 text-[#B8923D]" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="wekesavictor465@gmail.com"
                  className="w-full bg-[#142A1F] border border-[#B8923D]/40 rounded pl-9 pr-3 py-2.5 text-xs text-[#F3EFE4] focus:outline-none focus:border-[#D4AF5E]"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] text-[#B8923D] uppercase mb-1">
                Admin Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3 top-3 text-[#B8923D]" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password (e.g. supreme2026!)"
                  className="w-full bg-[#142A1F] border border-[#B8923D]/40 rounded pl-9 pr-3 py-2.5 text-xs text-[#F3EFE4] focus:outline-none focus:border-[#D4AF5E]"
                  required
                />
              </div>
              <span className="text-[10px] text-[#F3EFE4]/50 mt-1 block">
                Demo default password: <code className="text-[#D4AF5E]">supreme2026!</code>
              </span>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#6B1E2B] hover:bg-[#6B1E2B]/90 text-[#F3EFE4] font-bold text-xs uppercase py-3 rounded border border-[#B8923D] shadow-lg transition-all flex items-center justify-center gap-2"
            >
              <ShieldCheck className="w-4 h-4 text-[#D4AF5E]" />
              <span>{loading ? 'Authenticating...' : 'Sign In to Dashboard'}</span>
            </button>
          </form>

        </div>

      </div>
    </div>
  );
};
