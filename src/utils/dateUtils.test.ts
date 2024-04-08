import MockDate from 'mockdate';

import { nextDateFormatted } from './dateUtils';

describe('test > dateUtils', () => {
	it('utility > nextDateFormatted', () => {
		MockDate.set('2024-03-14');
		expect(nextDateFormatted('2024-03-14')).toEqual('2024-03-15');
		expect(nextDateFormatted('2024-03-14', 'YY-MM-DD')).toEqual('24-03-15');
		MockDate.reset();
	});
});
