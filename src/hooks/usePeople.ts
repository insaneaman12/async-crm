import { useQuery } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import type { Person, Moment, Membership } from '../types';

export function usePeople() {
  return useQuery({
    queryKey: ['people'],
    queryFn: async (): Promise<Person[]> => {
      try {
        const { data, error } = await supabase
          .from('people')
          .select('*')
          .order('created_at', { ascending: false });

        if (error) throw new Error(error.message);
        return (data || []) as Person[];
      } catch (err) {
        throw new Error(err instanceof Error ? err.message : 'Failed to fetch people');
      }
    },
  });
}

export function usePerson(id: string | undefined) {
  return useQuery({
    queryKey: ['person', id],
    queryFn: async (): Promise<Person | null> => {
      if (!id) return null;

      try {
        const { data, error } = await supabase
          .from('people')
          .select('*')
          .eq('id', id)
          .single();

        if (error) throw new Error(error.message);
        return data as Person;
      } catch (err) {
        throw new Error(err instanceof Error ? err.message : 'Failed to fetch person');
      }
    },
    enabled: !!id,
  });
}

export function usePersonMoments(personId: string | undefined) {
  return useQuery({
    queryKey: ['moments', personId],
    queryFn: async (): Promise<Moment[]> => {
      if (!personId) return [];

      try {
        const { data, error } = await supabase
          .from('moments')
          .select('*')
          .eq('person_id', personId)
          .order('created_at', { ascending: false });

        if (error) throw new Error(error.message);
        return (data || []) as Moment[];
      } catch (err) {
        throw new Error(err instanceof Error ? err.message : 'Failed to fetch moments');
      }
    },
    enabled: !!personId,
  });
}

export function usePersonMembership(personId: string | undefined) {
  return useQuery({
    queryKey: ['membership', personId],
    queryFn: async (): Promise<Membership | null> => {
      if (!personId) return null;

      try {
        const { data, error } = await supabase
          .from('memberships')
          .select('*')
          .eq('person_id', personId)
          .order('started_at', { ascending: false })
          .limit(1)
          .maybeSingle();

        if (error) throw new Error(error.message);
        return data as Membership | null;
      } catch (err) {
        throw new Error(err instanceof Error ? err.message : 'Failed to fetch membership');
      }
    },
    enabled: !!personId,
  });
}
