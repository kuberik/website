import { describe, expect, it } from 'vitest';
import { clockFace, clockSeconds, LOOP } from './clock';
describe('hero clock', () => {
	it('starts at 10:11, inside the deploy window', () => {
		expect(clockFace(0)).toBe('10:11');
	});
	it('is monotone over the loop', () => {
		let last = -1;
		for (let t = 0; t <= LOOP; t += 0.25) { const s = clockSeconds(t); expect(s).toBeGreaterThan(last); last = s; }
	});
	it('the rollback plays slower than the approval wait (a time-lapse that slows for the catch)', () => {
		expect((clockSeconds(30.4) - clockSeconds(22.4)) / 8.0).toBeLessThan((clockSeconds(9.8) - clockSeconds(4.4)) / 5.4);
	});
});
