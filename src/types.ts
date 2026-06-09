/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type Ffmniche = "web_dev" | "video_editing" | "copywriting" | "ui_ux" | "social_media" | "ai_automation";

export interface MentorMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

export interface ClientPersona {
  id: string;
  name: string;
  avatar: string;
  difficulty: "Easy" | "Medium" | "Hard" | "Legendary";
  description: string;
  projectGoal: string;
  objections: string[];
}

export interface ClientRoleplaySession {
  id: string;
  clientPersona: ClientPersona;
  projectDetails: string;
  messages: MentorMessage[];
  isCompleted: boolean;
}

export interface CustomProposalInput {
  clientJobPosting: string;
  myServiceDescription: string;
  sampleLinks: string;
  tone: "confident" | "humble" | "bold" | "conversational";
  niche: Ffmniche;
}

export interface PricingCalculatorState {
  targetMonthlyIncome: number;
  monthlyExpenses: number;
  availableDaysPerMonth: number;
  billableHoursPerDay: number;
  taxBufferPercentage: number;
  platformFeePercentage: number;
  desiredHourlyRate?: number;
  recommendedProjectFee?: number;
}

export interface RoadmapStep {
  id: string;
  title: string;
  description: string;
  category: "mindset" | "setup" | "outbound" | "closing";
  checkboxes: { id: string; text: string; done: boolean }[];
  yashTip: string;
}

export interface SavedProposal {
  id: string;
  title: string;
  niche: Ffmniche;
  generatedProposal: string;
  timestamp: string;
}
