export type Match = {
  id: string;
  name: string;
  headline: string;
  reason: string;
  source: "baseline" | "representative";
};

export type RoomCard = {
  id: string;
  kind: "room";
  name: string;
  role: "participant" | "judge";
  team: string | null;
  org: string | null;
  headline: string;
  location: string | null;
  avatar_url: string | null;
  linkedin_url: string | null;
  about: string;
  experience: { company: string | null; role: string | null; dates: string | null; current: boolean }[];
  education: { school: string; degree: string | null }[];
  skills: string[];
  projects: { name: string; url: string | null; summary: string }[];
  github: { login: string; url: string | null; languages: string[] } | null;
  hackathons: string[];
  facts: { text: string; source: string }[];
  looking_for: string | null;
  can_offer: string | null;
  matches: Match[];
};

export type Relation = {
  id: string;
  type: string;
  context: string;
  closeness: string;
  would_ask_for_help: boolean;
  last_contact: string;
};

export type NetworkCard = {
  id: string;
  kind: "network";
  name: string;
  role: string;
  seniority: string;
  sector: string;
  area: string;
  city: string;
  company_type: string;
  years: number;
  education: string;
  background: string;
  situation: string;
  situation_detail: string;
  challenge: string;
  goals: string[];
  looking_for: string;
  can_offer: string[];
  mentoring_topic: string | null;
  hiring: string | null;
  messages_month: string;
  replies_when: string;
  target_companies: string[];
  would_pay: string;
  experience: { company: string; company_id: string; about: string; role: string; from: string; to: string | null }[];
  relations: Relation[];
};

/** One representative's answer to a request, as streamed to the browser. */
export type Answer = {
  id: string;
  name: string;
  role: string;
  city: string;
  fits: boolean;
  reason: string;
  cites: string[];
  wants_in_return: string;
  path: string | null;
};

export type AskEvent =
  | { type: "mode"; mode: "representatives" | "keywords"; note?: string }
  | { type: "shortlist"; count: number; of: number; ms: number }
  | { type: "answer"; answer: Answer }
  | { type: "draft"; to: string; text: string }
  | { type: "done"; ms: number; calls: number; input_tokens: number; output_tokens: number }
  | { type: "error"; message: string };
