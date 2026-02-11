import { Link, useNavigate } from 'react-router-dom';
import { Leaf, AlertCircle } from 'lucide-react';
import { useActiveConsiderations } from '../hooks/useConsiderations';

export function HostPage() {
  const navigate = useNavigate();
  const { data: considerations, isLoading, error } = useActiveConsiderations();

  return (
    <div className="min-h-screen bg-neutral-50">
      <div className="max-w-2xl mx-auto px-4 py-12">
        <header className="mb-8">
          <h1 className="text-2xl font-semibold text-neutral-900 mb-2">Review</h1>
          <p className="text-neutral-500">
            A short review of people who may need attention right now.
          </p>
        </header>

        {error ? (
          <div className="text-center py-12">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-amber-100 mb-6">
              <AlertCircle className="w-8 h-8 text-amber-500" />
            </div>
            <h2 className="text-lg font-medium text-neutral-900 mb-2">
              Database not connected
            </h2>
            <p className="text-neutral-500 mb-4 max-w-sm mx-auto">
              Start Supabase locally and configure your .env file.
            </p>
            <code className="text-xs text-neutral-400 bg-neutral-100 px-2 py-1 rounded">
              {error instanceof Error ? error.message : 'Connection failed'}
            </code>
          </div>
        ) : isLoading ? (
          <div className="text-center py-12 text-neutral-400">Loading...</div>
        ) : considerations && considerations.length > 0 ? (
          <div className="space-y-4">
            {considerations.map((c) => (
              <button
                key={c.id}
                onClick={() => navigate(`/person/${c.person_id}`)}
                className="w-full text-left bg-white p-5 rounded-xl border border-neutral-200 hover:shadow-md transition-shadow"
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-medium text-neutral-900">
                    {c.person?.name || 'Unknown'}
                  </span>
                  <span className="text-xs bg-neutral-100 text-neutral-600 px-2 py-0.5 rounded">
                    {c.person?.relationship_stage}
                  </span>
                </div>
                <p className="text-sm text-neutral-600 mb-2">{c.suggestion}</p>
                {c.draft_message && (
                  <p className="text-sm text-neutral-400 italic">"{c.draft_message}"</p>
                )}
              </button>
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-50 mb-6">
              <Leaf className="w-8 h-8 text-emerald-500" />
            </div>
            <h2 className="text-lg font-medium text-neutral-900 mb-2">
              No attention needed right now.
            </h2>
            <p className="text-neutral-500 mb-6 max-w-sm mx-auto">
              Everyone is in a good place. You don't need to act.
            </p>
            <Link
              to="/admin"
              className="text-sm text-neutral-400 hover:text-neutral-600 transition-colors"
            >
              Reset demo state →
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
