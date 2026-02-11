import { useState } from 'react';
import { RotateCcw, Check, AlertCircle } from 'lucide-react';
import { resetDemoState } from '../lib/supabase';

export function AdminPage() {
  const [isResetting, setIsResetting] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const handleReset = async () => {
    setIsResetting(true);
    setStatus('idle');
    setMessage('');

    try {
      const result = await resetDemoState();
      setStatus('success');
      setMessage(result?.message || 'Demo state reset successfully. Refresh the page to see changes.');
    } catch (error) {
      setStatus('error');
      setMessage(error instanceof Error ? error.message : 'Failed to reset demo state. Is Supabase running?');
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-50">
      <div className="max-w-2xl mx-auto px-4 py-12">
        <header className="mb-8">
          <h1 className="text-2xl font-semibold text-neutral-900 mb-2">Admin</h1>
          <p className="text-neutral-500">Development and testing tools.</p>
        </header>

        <div className="bg-white rounded-xl border border-neutral-200 p-6">
          <h2 className="text-lg font-medium text-neutral-900 mb-2">Reset Demo State</h2>
          <p className="text-sm text-neutral-500 mb-4">
            This will clear all existing data and seed 5 demo people with realistic moments
            and considerations. Use this to test the Review experience.
          </p>

          <button
            onClick={handleReset}
            disabled={isResetting}
            className="inline-flex items-center gap-2 px-4 py-2 border border-neutral-200 bg-white text-neutral-900 rounded-lg hover:bg-neutral-50 disabled:opacity-50 transition-colors"
          >
            <RotateCcw className={`w-4 h-4 ${isResetting ? 'animate-spin' : ''}`} />
            {isResetting ? 'Resetting...' : 'Reset demo state'}
          </button>

          {status !== 'idle' && (
            <div className={`mt-4 flex items-center gap-2 text-sm ${status === 'success' ? 'text-emerald-600' : 'text-red-600'}`}>
              {status === 'success' ? <Check className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
              {message}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
