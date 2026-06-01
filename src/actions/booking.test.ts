import { hasValidPax } from 'Utils/bookingFlowUtils';
import {
	storeDateSelection,
	storeTimeSelection,
	storeTourTimeSelection,
	write,
} from 'Utils/localStorageUtils';
import {
	changePageQuery,
	getSanitizedPaxQuery,
	getSanitizedTourPaxQuery,
	removePageQuery,
} from 'Utils/urlUtils';

import {
	setBookingDate,
	setBookingPeople,
	setBookingTime,
	setBookingTourId,
	setBookingVariantId,
	setTourDate,
	setTourPeople,
	setTourTime,
} from './booking';

jest.mock('Utils/bookingFlowUtils', () => ({
	hasValidPax: jest.fn(),
}));

jest.mock('Utils/localStorageUtils', () => ({
	storeDateSelection: jest.fn(),
	storeTimeSelection: jest.fn(),
	storeTourTimeSelection: jest.fn(),
	write: jest.fn(),
}));

jest.mock('Utils/urlUtils', () => ({
	changePageQuery: jest.fn(),
	getSanitizedPaxQuery: jest.fn(),
	getSanitizedTourPaxQuery: jest.fn(),
	removePageQuery: jest.fn(),
}));

const mockHasValidPax = hasValidPax as jest.Mock;
const mockChangePageQuery = changePageQuery as jest.Mock;
const mockGetSanitizedPaxQuery = getSanitizedPaxQuery as jest.Mock;
const mockGetSanitizedTourPaxQuery = getSanitizedTourPaxQuery as jest.Mock;

describe('booking actions page query consumers', () => {
	beforeEach(() => {
		jest.clearAllMocks();
	});

	it('keeps variant selection as a shallow query update', () => {
		const action = setBookingVariantId({
			id: '3023',
			variantId: '46852',
		});

		expect(mockChangePageQuery).toHaveBeenCalledWith(
			{ variantId: '46852' },
			false,
		);
		expect(action.payload).toEqual({
			id: '3023',
			variantId: 46852,
			defaultSelection: undefined,
		});
	});

	it('passes non-booking flow separately from the refresh flag for date selection', () => {
		setBookingDate({
			id: '3023',
			date: '2026-06-02',
			isNonBookingFlow: false,
		});

		expect(storeDateSelection).toHaveBeenCalledWith('3023', '2026-06-02');
		expect(write).toHaveBeenCalledWith('dateQuery', '2026-06-02');
		expect(mockChangePageQuery).toHaveBeenCalledWith(
			{ date: '2026-06-02' },
			false,
			false,
		);
	});

	it('uses the third changePageQuery argument for non-booking flow on tour selection', () => {
		setBookingTourId({
			id: '3023',
			tourId: '111',
		});

		expect(mockChangePageQuery).toHaveBeenCalledWith(
			{ tourId: '111' },
			false,
			true,
		);
	});

	it('keeps booking time query sync shallow and removes empty time from the URL', () => {
		setBookingTime({ id: '3023', time: '19:30:00' });

		expect(storeTimeSelection).toHaveBeenCalledWith('3023', '19:30:00');
		expect(write).toHaveBeenCalledWith('timeQuery', '19:30:00');
		expect(mockChangePageQuery).toHaveBeenCalledWith(
			{ time: '19:30:00' },
			false,
		);

		jest.clearAllMocks();

		setBookingTime({ id: '3023', time: null });

		expect(removePageQuery).toHaveBeenCalledWith('time');
		expect(mockChangePageQuery).not.toHaveBeenCalled();
	});

	it('keeps pax selection as a shallow query update', () => {
		const people = {
			groupSize: 0,
			selectionMap: {
				ADULT: 2,
			},
		};
		mockHasValidPax.mockReturnValue(true);
		mockGetSanitizedPaxQuery.mockReturnValue({ 'pax.adult': 2 });

		setBookingPeople({ id: '3023', people });

		expect(mockGetSanitizedPaxQuery).toHaveBeenCalledWith(people);
		expect(mockChangePageQuery).toHaveBeenCalledWith(
			{ 'pax.adult': 2 },
			false,
		);
	});

	it('opts combo tour query updates out of non-booking date/time carryover', () => {
		const people = {
			groupSize: 0,
			selectionMap: {
				ADULT: 2,
			},
		};
		mockHasValidPax.mockReturnValue(true);
		mockGetSanitizedTourPaxQuery.mockReturnValue({ 'pax.adult.111': 2 });

		setTourDate({ id: '3023', tourId: '111', date: '2026-06-02' });
		setTourTime({ id: '3023', tourId: '111', time: '19:30:00' });
		setTourPeople({ id: '3023', tourId: '111', people });

		expect(storeDateSelection).toHaveBeenCalledWith('3023', '2026-06-02');
		expect(storeTourTimeSelection).toHaveBeenCalledWith(
			'3023',
			'111',
			'19:30:00',
		);
		expect(mockChangePageQuery).toHaveBeenNthCalledWith(
			1,
			{ 'date.111': '2026-06-02' },
			false,
			false,
		);
		expect(mockChangePageQuery).toHaveBeenNthCalledWith(
			2,
			{ 'time.111': '19:30:00' },
			false,
			false,
		);
		expect(mockChangePageQuery).toHaveBeenNthCalledWith(
			3,
			{ 'pax.adult.111': 2 },
			false,
			false,
		);
	});
});
