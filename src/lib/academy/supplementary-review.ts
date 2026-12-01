import 'server-only';
import catalog from '../../../docs/qualification-wave52-review-catalog.json';
export type SupplementaryReview = (typeof catalog.topics)[number];
export const supplementaryReviews: readonly SupplementaryReview[] = catalog.topics;
const byId = new Map(supplementaryReviews.map(row => [row.id, row]));
export function supplementaryReview(id: string) { return byId.get(id); }
export function supplementarySource(row: SupplementaryReview, name: 'README.md' | 'starter.mjs' | 'acceptance.test.mjs' | 'solution.mjs') {
 return 'https://github.com/Vaydelux/Full-Stack-Academy/blob/' + row.commit + '/' + row.dir + '/' + name;
}
export function supplementaryRun(row: SupplementaryReview) { return 'https://github.com/Vaydelux/Full-Stack-Academy/actions/runs/' + row.run; }
