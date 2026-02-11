import { useNavigate } from 'react-router-dom';
import { ChevronRight, AlertCircle, Users } from 'lucide-react';
import { usePeople } from '../hooks/usePeople';

export function ProspectsPage() {
  const navigate = useNavigate();
  const { data: people, isLoading, error } = usePeople();

  return (
    <div className="min-h-screen bg-neutral-50">
      <div className="max-w-2xl mx-auto px-4 py-12">
        <header className="mb-8">
          <h1 className="text-2xl font-semibold text-neutral-900 mb-2">People</h1>
          <p className="text-neutral-500">Everyone in your community.</p>
        </header>

        {error ? (
          <div className="text-center py-12">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-amber-100 mb-6">
              <AlertCircle className="w-8 h-8 text-amber-500" />
            </div>
            <h2 className="text-lg font-medium text-neutral-900 mb-2">
              Database not connected
            </h2>
            <p className="text-neutral-500 max-w-sm mx-auto">
              Start Supabase locally and configure your .env file.
            </p>
          </div>
        ) : isLoading ? (
          <div className="text-center py-12 text-neutral-400">Loading...</div>
        ) : people && people.length > 0 ? (
          <div className="bg-white rounded-xl border border-neutral-200 divide-y divide-neutral-100">
            {people.map((person) => (
              <button
                key={person.id}
                onClick={() => navigate(`/person/${person.id}`)}
                className="w-full flex items-center justify-between p-4 hover:bg-neutral-50 transition-colors text-left"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-neutral-900">{person.name}</span>
                    <span className="text-xs bg-neutral-100 text-neutral-600 px-2 py-0.5 rounded">
                      {person.relationship_stage}
                    </span>
                  </div>
                  <div className="text-sm text-neutral-400">
                    {person.how_found || 'Unknown source'}
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-neutral-300" />
              </button>
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-neutral-100 mb-6">
              <Users className="w-8 h-8 text-neutral-400" />
            </div>
            <p className="text-neutral-500">No people yet. Use Admin to reset demo state.</p>
          </div>
        )}
      </div>
    </div>
  );
}
