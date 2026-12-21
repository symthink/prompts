import type { DecisionPrompt } from '../render/decision-questions.js';

import { JEV_RUDENESS_QUESTION, JEV_SCREENING_QUESTIONS, samePointQuestion } from './contribution-questions.js';
import { stripSymthinkGlyphs } from './glyphs.js';

export type ContributionInput = {
  /**
   * The question being answered. For a dimension question, include the question above it
   * ("Should we raise the minimum wage? What are the cons of this?"), as "this" means nothing alone.
   */
  question: string;
  /** One response, or every point of a contributed branch in reading order. */
  contribution: string | readonly string[];
};

const clean = (text: string) => stripSymthinkGlyphs(text.trim()).trim();

function contributionState({ question, contribution }: ContributionInput) {
  return {
    question: clean(question),
    contribution:
      typeof contribution === 'string'
        ? clean(contribution)
        : contribution.map(clean).filter((point) => point.length > 0),
  };
}

/** Screen a contribution before it is saved or shown: the seven screening questions, and rudeness (`rude`). */
export function buildScreeningRequest(input: ContributionInput): DecisionPrompt {
  return { state: contributionState(input), questions: { ...JEV_SCREENING_QUESTIONS, rude: JEV_RUDENESS_QUESTION } };
}

/** Ask only the rudeness question, for "Re-check" after the contributor edits. Not a screen: run that on what is posted. */
export function buildRudenessRequest(input: ContributionInput): DecisionPrompt {
  return { state: contributionState(input), questions: { rude: JEV_RUDENESS_QUESTION } };
}

/** A group of answers that make one point. The leader's own points count as groups with no members yet. */
export type SamePointGroup = {
  id: string;
  point: string;
  /** Other answers already in the group. Only the first `MAX_OTHERS_SAID` are sent, as tested. */
  othersSaid?: readonly string[];
};

export const MAX_OTHERS_SAID = 3;

export type BuiltSamePointRequest = Omit<DecisionPrompt, 'state'> & {
  state: Record<string, unknown>;
  /**
   * Maps each question key (`g0`, `g1`, ...) to the id of the group it asks about. Not part of the
   * request sent to Jev: send only `state` and `questions`.
   */
  groupOptions: Record<string, string>;
};

/**
 * Ask, for every existing group under a question, whether a new answer makes the same point.
 * With no groups there is nothing to ask: `questions` is empty, so don't send it.
 */
export function buildSamePointRequest(input: {
  question: string;
  newAnswer: string;
  groups: readonly SamePointGroup[];
}): BuiltSamePointRequest {
  const existingPoints: Record<string, { point: string; others_said?: string[] }> = {};
  const questions: BuiltSamePointRequest['questions'] = {};
  const groupOptions: Record<string, string> = {};

  input.groups.forEach((group, index) => {
    const optionId = `g${index}`;
    const others = (group.othersSaid ?? []).slice(0, MAX_OTHERS_SAID).map(clean);
    existingPoints[optionId] = { point: clean(group.point), ...(others.length > 0 ? { others_said: others } : {}) };
    questions[optionId] = samePointQuestion(optionId);
    groupOptions[optionId] = group.id;
  });

  return {
    state: { question: clean(input.question), new_answer: clean(input.newAnswer), existing_points: existingPoints },
    questions,
    groupOptions,
  };
}
