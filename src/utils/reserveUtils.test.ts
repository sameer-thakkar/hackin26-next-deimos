import { BOOKING_FLOW_TYPE } from 'Constants/constants';

import { isReservationFlow } from './reserveUtils';

describe('test > reserveUtils', () => {
	it('utility > isReservationFlow', () => {
		expect(
			isReservationFlow({ flowType: BOOKING_FLOW_TYPE.RESERVATION }),
		).toEqual(true);
		expect(isReservationFlow({ flowType: null })).toEqual(false);
		expect(
			isReservationFlow({ flowType: BOOKING_FLOW_TYPE.NORMAL }),
		).toEqual(false);
	});
});
