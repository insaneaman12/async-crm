import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import type { Consideration } from '../types';

export function useActiveConsiderations() {
  return useQuery({
    queryKey: ['considerations', 'active'],
    queryFn: async (): Promise<Consideration[]> => {
      try {
        const { data: considerations, error } = await supabase
          .from('considerations')
          .select(`
            *,
            person:people(*)
          `)
          .is('resolved_at', null)
          .order('created_at', { ascending: false });

        if (error) throw new Error(error.message);
        if (!considerations) return [];

        const personIds = considerations.map(c => c.person_id);
        if (personIds.length === 0) return considerations as Consideration[];

        const { data: moments } = await supabase
          .from('moments')
          .select('*')
          .in('person_id', personIds)
          .order('created_at', { ascending: false });

        return considerations.map(c => ({
          ...c,
          last_moment: moments?.find(m => m.person_id === c.person_id),
        })) as Consideration[];
      } catch (err) {
        throw new Error(err instanceof Error ? err.message : 'Failed to fetch considerations');
      }
    },
  });
}

export function useResolveConsideration() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      action,
      personId,
    }: {
      id: string;
      action: 'send' | 'wait' | 'dismiss';
      personId: string;
    }) => {
      const { error: updateError } = await supabase
        .from('considerations')
        .update({
          resolved_at: new Date().toISOString(),
          resolved_by: action,
        })
        .eq('id', id);

      if (updateError) throw updateError;

      const momentType = action === 'send' ? 'message_sent' : 'consideration_resolved';
      const { error: momentError } = await supabase.from('moments').insert({
        person_id: personId,
        type: momentType,
        meta: { source: 'consideration', action },
      });

      if (momentError) throw momentError;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['considerations'] });
      queryClient.invalidateQueries({ queryKey: ['moments'] });
    },
  });
}
