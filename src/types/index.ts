export type RelationshipStage = 'prospect' | 'first_visit' | 'familiar' | 'member' | 'anchor';
export type CommunicationTone = 'curious' | 'practical' | 'warm' | 'reserved';
export type MessageIntent = 'acknowledge' | 'reassure' | 'orient' | 'invite_low_stakes' | 'invite_experience' | 'deepen' | 'anchor' | 'convert' | 'pause';
export type ConsiderationAction = 'message' | 'wait' | 'silence';
export type MembershipStatus = 'prospect' | 'trial' | 'active' | 'dormant';
export type MomentType = 'message_sent' | 'message_received' | 'visit' | 'signup' | 'payment' | 'note' | 'consideration_resolved';

export interface Person {
  id: string;
  name: string;
  phone: string | null;
  tone: CommunicationTone;
  how_found: string | null;
  relationship_stage: RelationshipStage;
  surfaces: string[];
  created_at: string;
}

export interface Moment {
  id: string;
  person_id: string;
  type: MomentType;
  meta: Record<string, unknown>;
  created_at: string;
}

export interface Consideration {
  id: string;
  person_id: string;
  suggestion: string;
  intent: MessageIntent | null;
  friction_type: string | null;
  draft_message: string | null;
  action: ConsiderationAction;
  created_at: string;
  resolved_at: string | null;
  resolved_by: string | null;
  // Joined data
  person?: Person;
  last_moment?: Moment;
}

export interface Membership {
  id: string;
  person_id: string;
  status: MembershipStatus;
  started_at: string;
  ended_at: string | null;
}

export interface Experience {
  id: string;
  title: string;
  surface: string | null;
  starts_at: string | null;
  location: string | null;
  capacity: number | null;
}

export interface ResponseTemplate {
  id: string;
  intent: MessageIntent;
  tone: CommunicationTone;
  template: string;
}
