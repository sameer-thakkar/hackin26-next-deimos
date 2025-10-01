import { waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithEnv } from 'Tests/helper';

import { initialStateForSelectMultiDate } from 'Constants/mocks/booking';

import TimeList from './timeList';

describe('mobile >> TimeList', () => {
	const productId = '9379';

	const setupTest = (overrides: any = {}) => {
		const defaultProps = { id: productId };
		const defaultState = initialStateForSelectMultiDate;
		const defaultRoute = {
			pathname: '/book/[id]/[...slug]',
			query: { id: productId, slug: ['select/time'] },
		};

		const props = { ...defaultProps, ...overrides.props };
		const state = {
			...defaultState,
			bookings: {
				[productId]: {
					...defaultState.bookings[productId],
					...overrides.bookings,
				},
			},
			...overrides.state,
		};

		return renderWithEnv(<TimeList {...props} />, {
			initialState: state,
			initialRoute: defaultRoute,
		});
	};

	it('should render the component successfully with all available time slots', () => {
		const { container } = setupTest();
		expect(container).toBeInTheDocument();
		expect(
			container.querySelectorAll("[data-qa-marker='time-list-item']"),
		).toHaveLength(4);
	});

	it('should render loader when tourId is not present', () => {
		const { container } = setupTest({
			bookings: { selectedTourId: null },
		});
		expect(
			container.querySelector("[data-qa-marker='qaid-page-loader']"),
		).toBeInTheDocument();
	});

	it('should auto-select the first available time slot', () => {
		const { container } = setupTest({
			bookings: { selectedTime: null },
		});
		const selectedTimeSlot = container.querySelector(
			"[data-qa-marker='time-list-item'][data-active='true']",
		);
		expect(selectedTimeSlot).toBeInTheDocument();
	});

	// REMOVED TEMPORARILY BECAUSE OF PRODUCT CHANGES
	// it('should not auto-select time slot when disabled default selection', () => {
	// 	const { container } = setupTest({
	// 		props: { disableDefaultSelection: true },
	// 		bookings: { selectedTime: null },
	// 	});
	// 	const selectedTimeSlot = container.querySelector(
	// 		"[data-qa-marker='time-list-item'][data-active='true']",
	// 	);
	// 	expect(selectedTimeSlot).not.toBeInTheDocument();
	// });

	it('should change booking stage on tour click', async () => {
		const changeBookingStage = jest.fn();
		const { container } = setupTest({
			props: { changeBookingStage },
			bookings: { selectedTime: null },
		});

		const timeSlots = container.querySelectorAll(
			"[data-qa-marker='time-list-item']",
		);
		expect(timeSlots[1]).toBeInTheDocument();
		await userEvent.click(timeSlots[1]);

		await waitFor(
			() => {
				expect(changeBookingStage).toHaveBeenCalled();
			},
			{ timeout: 400 },
		);
	});
});
