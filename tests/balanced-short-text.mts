// Run with npx tsx tests/balanced-short-text.mts
import assert from 'node:assert/strict';
import {analyzeBalancedV2} from '../src/lib/detection/balancedV2';

// Public domain excerpt from The Red-Headed League (Project Gutenberg 1661).
const human = "called upon my friend, Mr. Sherlock Holmes, one day in the autumn of last year and found him in deep conversation with a very stout, florid-faced, elderly gentleman with fiery red hair. With an apology for my intrusion, I was about to withdraw when Holmes pulled me abruptly into the room and closed the door behind me. “You could not possibly have come at a better time, my dear Watson,” he said cordially. “I was afraid that you were engaged.” “So I am. Very much so.” “Then I can wait in the next room.” “Not at all. This gentleman, Mr.";
// Synthetic narrative from the existing comparison set.
const generated = "The first invitation came on a wet Monday, folded into the bill for our winter coal. My sister knew who had written it by the way the final letter curled back under the address. We spent an hour deciding whether a reply in pencil would look careless, since neither of us would go out for ink. By supper the matter had settled itself. A boy arrived at the kitchen door with a second letter calling off the dance.";
const result = await analyzeBalancedV2(human);
assert.equal(result.overall.verdict, 'likely-human');
assert.equal(result.highlights.length, 0);
assert.equal(result.paragraphs[0].verdict, result.overall.verdict);
assert.equal((await analyzeBalancedV2(generated)).overall.verdict, 'likely-ai');
await assert.rejects(analyzeBalancedV2('Short text.'), /50 words/);
