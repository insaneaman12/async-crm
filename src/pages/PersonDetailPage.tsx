import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, MessageCircle, Calendar, FileText, CreditCard, AlertCircle } from 'lucide-react';
import { usePerson, usePersonMoments, usePersonMembership } from '../hooks/usePeople';
import type { Moment } from '../types';

function MomentItem({ moment }: { moment: Moment }) {
  const icons: Record<string, React.ReactNode> = {
    message_sent: <MessageCircle className="w-4 h-4 text-blue-500" />,
    message_received: <MessageCircle className="w-4 h-4 text-emerald-500" />,
    visit: <Calendar className="w-4 h-4 text-amber-500" />,
    signup: <FileText className="w-4 h-4 text-purple-500" />,
    payment: <CreditCard className="w-4 h-4 text-green-500" />,
    note: <FileText className="w-4 h-4 text-neutral-400" />,
  };

  const labels: Record<string, string> = {
    message_sent: 'Message sent',
    message_received: 'Message received',
    visit: 'Visited',
    signup: 'Signed up',
    payment: 'Payment',
    note: 'Note added',
    consideration_resolved: 'Consideration resolved',
  };

  const formatTimeAgo = (date: string) => {
    const now = new Date();
    const then = new Date(date);
    const diffMs = now.getTime() - then.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    if (diffDays === 0) return 'today';
    if (diffDays === 1) return 'yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    return `${Math.floor(diffDays / 7)} weeks ago`;
  };

  const content = moment.meta && typeof moment.meta === 'object' && 'content' in moment.meta
    ? String((moment.meta as Record<string, unknown>).content)
    : null;

  return (
    <div className="flex items-start gap-3 py-3">
      <div className="mt-0.5">{icons[moment.type] || <FileText className="w-4 h-4 text-neutral-300" />}</div>
      <div className="flex-1 min-w-0">
        <div className="text-sm text-neutral-900">{labels[moment.type] || moment.type}</div>
        {content && (
          <p className="text-sm text-neutral-500 mt-0.5">"{content}"</p>
        )}
        <div className="text-xs text-neutral-400 mt-1">{formatTimeAgo(moment.created_at)}</div>
      </div>
    </div>
  );
}

export function PersonDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data: person, isLoading: personLoading, error: personError } = usePerson(id);
  const { data: moments, isLoading: momentsLoading } = usePersonMoments(id);
  const { data: membership } = usePersonMembership(id);

  if (personLoading) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
        <span className="text-neutral-400">Loading...</span>
      </div>
    );
  }

  if (personError) {
    return (
      <div className="min-h-screen bg-neutral-50">
        <div className="max-w-2xl mx-auto px-4 py-8">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-1 text-neutral-400 hover:text-neutral-600 mb-6 text-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>
          <div className="text-center py-12">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-amber-100 mb-6">
              <AlertCircle className="w-8 h-8 text-amber-500" />
            </div>
            <h2 className="text-lg font-medium text-neutral-900 mb-2">Error loading person</h2>
            <p className="text-neutral-500">{personError instanceof Error ? personError.message : 'Unknown error'}</p>
          </div>
        </div>
      </div>
    );
  }

  if (!person) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
        <span className="text-neutral-400">Person not found</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50">
      <div className="max-w-2xl mx-auto px-4 py-8">
        {/* Back button */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-1 text-neutral-400 hover:text-neutral-600 mb-6 text-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>

        {/* Person header */}
        <header className="mb-8">
          <h1 className="text-2xl font-semibold text-neutral-900 mb-2">{person.name}</h1>
          <div className="flex items-center gap-2">
            <span className="text-xs bg-neutral-100 text-neutral-600 px-2 py-0.5 rounded">
              {person.relationship_stage}
            </span>
            {person.tone && (
              <span className="text-xs bg-neutral-100 text-neutral-600 px-2 py-0.5 rounded capitalize">
                {person.tone}
              </span>
            )}
          </div>

          {/* Quick info */}
          <div className="mt-4 text-sm text-neutral-500 space-y-1">
            {person.phone && <div>Phone: {person.phone}</div>}
            {person.how_found && <div>Found via: {person.how_found}</div>}
            {membership && <div>Membership: {membership.status}</div>}
          </div>
        </header>

        {/* Journey */}
        <div className="mb-8">
          <h2 className="text-lg font-medium text-neutral-900 mb-4">Journey</h2>
          {momentsLoading ? (
            <div className="text-center py-8 text-neutral-400">Loading...</div>
          ) : moments && moments.length > 0 ? (
            <div className="bg-white rounded-xl border border-neutral-200 divide-y divide-neutral-100">
              {moments.map((moment) => (
                <div key={moment.id} className="px-4">
                  <MomentItem moment={moment} />
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-neutral-400">No journey moments yet.</div>
          )}
        </div>
      </div>
    </div>
  );
}
