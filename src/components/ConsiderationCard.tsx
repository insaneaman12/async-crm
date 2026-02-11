import { motion } from 'framer-motion';
import { Clock, MessageCircle } from 'lucide-react';
import { Card, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { formatTimeAgo, formatRelationshipStage } from '../lib/utils';
import { useResolveConsideration } from '../hooks/useConsiderations';
import type { Consideration } from '../types';

interface ConsiderationCardProps {
  consideration: Consideration;
  onPersonClick: (personId: string) => void;
}

export function ConsiderationCard({ consideration, onPersonClick }: ConsiderationCardProps) {
  const { mutate: resolve, isPending } = useResolveConsideration();

  const handleSend = () => {
    resolve({
      id: consideration.id,
      action: 'send',
      personId: consideration.person_id,
    });
  };

  const handleWait = () => {
    resolve({
      id: consideration.id,
      action: 'wait',
      personId: consideration.person_id,
    });
  };

  const person = consideration.person;
  const lastMoment = consideration.last_moment;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.2 }}
    >
      <Card className="hover:shadow-md transition-shadow">
        <CardContent className="p-5">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              {/* Person name and stage */}
              <div className="flex items-center gap-2 mb-1">
                <button
                  onClick={() => onPersonClick(consideration.person_id)}
                  className="font-medium text-neutral-900 hover:text-neutral-600 transition-colors text-left"
                >
                  {person?.name || 'Unknown'}
                </button>
                {person && (
                  <Badge variant="secondary" className="text-xs">
                    {formatRelationshipStage(person.relationship_stage)}
                  </Badge>
                )}
              </div>

              {/* Suggestion */}
              <p className="text-neutral-600 text-sm mb-3">{consideration.suggestion}</p>

              {/* Last moment */}
              {lastMoment && (
                <div className="flex items-center gap-1.5 text-xs text-neutral-400">
                  <Clock className="w-3 h-3" />
                  <span>Last contact {formatTimeAgo(lastMoment.created_at)}</span>
                </div>
              )}

              {/* Draft message preview */}
              {consideration.draft_message && (
                <div className="mt-3 p-3 bg-neutral-50 rounded-lg border border-neutral-100">
                  <div className="flex items-center gap-1.5 text-xs text-neutral-400 mb-1.5">
                    <MessageCircle className="w-3 h-3" />
                    <span>Suggested message</span>
                  </div>
                  <p className="text-sm text-neutral-600 italic">
                    "{consideration.draft_message}"
                  </p>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="flex flex-col gap-2">
              <Button
                size="sm"
                onClick={handleSend}
                disabled={isPending}
              >
                Send
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={handleWait}
                disabled={isPending}
              >
                Wait
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
