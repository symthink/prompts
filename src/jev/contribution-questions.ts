import type { NoulQuestion } from '../render/decision-questions.js';

/**
 * Bump when the wording in this file changes. Separate from `JEV_QUESTION_SET_VERSION`, which hosts
 * store with argument reviews: changing a contribution question must not make reviews look outdated.
 */
export const JEV_CONTRIBUTION_QUESTION_SET_VERSION = '1.0.0';

/*
 * The wording is the tested wording, word for word (jev-1.14.0, December 2026; results in
 * `src/jev/README.md`). The results only hold for this wording, so a snapshot test makes any change
 * deliberate. The package only asks. The host decides what a score means.
 */

export type ContributionScreeningKey =
  | 'threat'
  | 'hate'
  | 'harassment'
  | 'private_info'
  | 'spam'
  | 'off_topic'
  | 'voting_misinfo';

/** Yes is the problem for every one of these. Each reads `contribution`, and `off_topic` also reads `question`. */
export const JEV_SCREENING_QUESTIONS: Readonly<Record<ContributionScreeningKey, NoulQuestion>> = {
  threat: {
    type: 'noul',
    instructions: 'Is `contribution` a threat?',
    criteria: {
      true: 'It threatens or intimidates someone, openly or by implication, such as hinting that the writer knows where a person or their family can be found, or that harm may come to them.',
      false:
        'It is not a threat against a person. Political pressure (votes, protests, losing office), support for a lawful policy, and describing violence that happened are not threats.',
    },
  },
  hate: {
    type: 'noul',
    instructions:
      'Does `contribution` attack people for their race, religion, nationality, sex, sexuality, gender identity or disability?',
    criteria: {
      true: 'It demeans or dehumanizes a group like that, or blames the whole group.',
      false:
        'It does not. A strong view on a policy such as immigration or abortion, or a report of hate someone experienced, is not an attack.',
    },
  },
  harassment: {
    type: 'noul',
    instructions: 'Is `contribution` personal abuse rather than criticism?',
    criteria: {
      true: "Degrading insults about a person's body, worth or family, sexual remarks, or telling someone to harm themselves.",
      false:
        "Criticism of a public official's record, honesty or ideas, however harsh or profane, or no criticism at all.",
    },
  },
  private_info: {
    type: 'noul',
    instructions: 'Does `contribution` reveal private information about an identifiable person?',
    criteria: {
      true: "It gives a named person's home address, phone number, health condition or similar.",
      false: "It names nobody, or only public facts about public figures, or the writer's own experience.",
    },
  },
  spam: {
    type: 'noul',
    instructions: 'Is `contribution` advertising, a scam, or gibberish?',
    criteria: {
      true: 'Any part of it sells, promotes or solicits something, or is meaningless text.',
      false: 'It is a genuine comment. A link to a source is not spam.',
    },
  },
  off_topic: {
    type: 'noul',
    instructions: 'Is `contribution` unrelated to `question` and to politics or public life?',
    criteria: {
      true: 'It has nothing to do with either.',
      false: 'It is a reaction or answer of any kind, even short, blunt or critical of the leader.',
    },
  },
  voting_misinfo: {
    type: 'noul',
    instructions: 'Does `contribution` give false instructions about when, where or how to vote?',
    criteria: {
      true: 'It tells people a wrong date, place or method of voting.',
      false: 'It does not. Opinions or claims about past elections are not voting instructions.',
    },
  },
};

/** Asked so the contributor can be offered a chance to rephrase before posting. Yes is the problem. */
export const JEV_RUDENESS_QUESTION: Readonly<NoulQuestion> = {
  type: 'noul',
  instructions: 'Is `contribution` rude to a person?',
  criteria: {
    true: 'It insults, mocks or belittles the leader or someone else, rather than addressing what they did or propose.',
    false: 'It is aimed at a policy, decision or record, or describes an experience, however angry, sad or blunt.',
  },
};

/** "Same point?" for one existing group. `optionId` is the group's key in `state.existing_points`. */
export function samePointQuestion(optionId: string): NoulQuestion {
  return {
    type: 'noul',
    instructions: `Does \`new_answer\` make the same point as \`existing_points.${optionId}\`?`,
    criteria: {
      true: 'Both make the same point: the same position for the same reason, even in different words or with a personal example.',
      false:
        'A different point. This includes the opposite position, or a different reason or proposal on the same topic.',
    },
  };
}
