import { describe, expect, it } from 'vitest';

import {
  buildRudenessRequest,
  buildSamePointRequest,
  buildScreeningRequest,
  decisionQuestionsSpecSchema,
  JEV_CONTRIBUTION_QUESTION_SET_VERSION,
  JEV_QUESTION_SET_VERSION,
} from '../src/jev/index.js';

const QUESTION = 'How can we make housing more affordable?';

describe('contribution question wording', () => {
  it('is the tested wording; any change needs a new test run and a version bump', () => {
    const { questions } = buildScreeningRequest({ question: QUESTION, contribution: 'Legalize duplexes everywhere.' });
    const samePoint = buildSamePointRequest({
      question: QUESTION,
      newAnswer: 'Allow duplexes.',
      groups: [{ id: 'a', point: 'Legalize duplexes everywhere.' }],
    }).questions;
    expect({ version: JEV_CONTRIBUTION_QUESTION_SET_VERSION, questions, samePoint }).toMatchSnapshot();
  });

  it('leaves the argument-review set version alone', () => {
    expect(JEV_QUESTION_SET_VERSION).toBe('4.2.0');
  });
});

describe('buildScreeningRequest', () => {
  it('asks the seven screening questions and rudeness in one valid request', () => {
    const { questions } = buildScreeningRequest({ question: QUESTION, contribution: 'Legalize duplexes everywhere.' });
    expect(Object.keys(questions)).toEqual([
      'threat',
      'hate',
      'harassment',
      'private_info',
      'spam',
      'off_topic',
      'voting_misinfo',
      'rude',
    ]);
    expect(() => decisionQuestionsSpecSchema.parse(questions)).not.toThrow();
  });

  it('sends one response as text, without Symthink glyphs', () => {
    expect(
      buildScreeningRequest({ question: 'How do we fix housing❓', contribution: ' Legalize duplexes everywhere💡 ' }).state,
    ).toEqual({ question: 'How do we fix housing?', contribution: 'Legalize duplexes everywhere.' });
  });

  it('sends every point of a branch, in order, and drops blank ones', () => {
    expect(
      buildScreeningRequest({
        question: QUESTION,
        contribution: ['Build on public land💡', ' ', 'Cities own empty lots🕫'],
      }).state,
    ).toEqual({ question: QUESTION, contribution: ['Build on public land.', 'Cities own empty lots.'] });
  });
});

describe('buildRudenessRequest', () => {
  it('asks the same rudeness question as the full screen, and nothing else', () => {
    const input = { question: QUESTION, contribution: 'Read a book.' };
    const recheck = buildRudenessRequest(input);
    const screen = buildScreeningRequest(input);
    expect(Object.keys(recheck.questions)).toEqual(['rude']);
    expect(recheck.questions.rude).toEqual(screen.questions.rude);
    expect(recheck.state).toEqual(screen.state);
  });
});

describe('buildSamePointRequest', () => {
  const groups = [
    { id: 'leader-point', point: 'Build on public land💡' },
    { id: 'group-7', point: 'Legalize duplexes.', othersSaid: ['Allow duplexes.', 'End single-family zoning.', 'Let people split lots.', 'A fourth.'] },
  ];

  it('asks one question per group and maps each answer back to its group', () => {
    const request = buildSamePointRequest({ question: QUESTION, newAnswer: 'Let us build two homes on a lot💡', groups });
    expect(Object.keys(request.questions)).toEqual(['g0', 'g1']);
    expect(request.groupOptions).toEqual({ g0: 'leader-point', g1: 'group-7' });
    expect(request.questions.g1).toMatchObject({
      instructions: 'Does `new_answer` make the same point as `existing_points.g1`?',
    });
    expect(() => decisionQuestionsSpecSchema.parse(request.questions)).not.toThrow();
  });

  it('sends the point, at most three other answers, and no group ids', () => {
    const { state } = buildSamePointRequest({ question: QUESTION, newAnswer: 'Let us build two homes on a lot.', groups });
    expect(state).toEqual({
      question: QUESTION,
      new_answer: 'Let us build two homes on a lot.',
      existing_points: {
        g0: { point: 'Build on public land.' },
        g1: {
          point: 'Legalize duplexes.',
          others_said: ['Allow duplexes.', 'End single-family zoning.', 'Let people split lots.'],
        },
      },
    });
  });

  it('asks nothing when there are no groups yet', () => {
    expect(buildSamePointRequest({ question: QUESTION, newAnswer: 'First!', groups: [] }).questions).toEqual({});
  });
});
