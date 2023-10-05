import { useState } from 'react';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as store from 'store';
import { renderWithUtil } from 'Tests/helper';

import { initialStateForSelectMultiDate } from 'Constants/mocks/booking';

import HorizontalDateList from './horizontalDateList';

jest.mock('store');

jest.mock('Containers/common/calendar', () => {
	const MockedCalendar = () => <div>Calendar</div>;

	return MockedCalendar;
});

const Wrapper = ({ onClose }: { onClose: () => void }) => {
	const [isCalendarOpen, toggleCalendar] = useState(false);
	const onCalendarOpen = () => {
		toggleCalendar(true);
	};

	return (
		<HorizontalDateList
			// @ts-ignore
			id={9379}
			onClickMoreDates={onCalendarOpen}
			isCalendarOpen={isCalendarOpen}
			onClose={onClose}
			isLtt={false}
		/>
	);
};

describe('should render the horizontal date list', () => {
	it('should successfully render the horizontal date list', async () => {
		(store as any).get.mockReturnValue(null);

		const onClickMoreDates = jest.fn();
		const onClose = jest.fn();

		renderWithUtil(
			<HorizontalDateList
				// @ts-ignore
				id={9379}
				onClickMoreDates={onClickMoreDates}
				isCalendarOpen={false}
				onClose={onClose}
				isLtt={false}
			/>,
			{
				initialState: initialStateForSelectMultiDate,
			},
		);

		const tourDateButtonEl = screen.getByText('Sep 23');

		expect(tourDateButtonEl).not.toHaveClass('date-number selected');
		await userEvent.click(tourDateButtonEl);
		expect(tourDateButtonEl).toHaveClass('date-number selected');

		const moreDates = screen.getByText('More Dates');
		expect(moreDates).toBeInTheDocument();
		await userEvent.click(moreDates);

		expect(onClickMoreDates).toHaveBeenCalledTimes(1);
	});

	it('should successfully render the horizontal date list without More Dates', () => {
		(store as any).get.mockReturnValue(null);

		const onClickMoreDates = jest.fn();
		const onClose = jest.fn();

		renderWithUtil(
			<HorizontalDateList
				// @ts-ignore
				id={9379}
				onClickMoreDates={onClickMoreDates}
				isCalendarOpen={false}
				onClose={onClose}
				isLtt={false}
			/>,
			{
				initialState: {
					...initialStateForSelectMultiDate,
					calendarInvsStore: {
						...initialStateForSelectMultiDate.calendarInvsStore,
						byProductId: {
							...initialStateForSelectMultiDate.calendarInvsStore
								.byProductId,
							'9379': {
								...initialStateForSelectMultiDate
									.calendarInvsStore.byProductId['9379'],
								sortedInventoryDates: [
									'2023-07-01',
									'2023-07-03',
									'2023-07-04',
								],
							},
						},
					},
				},
			},
		);

		expect(screen.queryByText('More Dates')).not.toBeInTheDocument();
	});

	it('should render the Calendar modal onClick of more dates', async () => {
		(store as any).get.mockReturnValue(null);

		const onClose = jest.fn();

		renderWithUtil(<Wrapper onClose={onClose} />, {
			initialState: initialStateForSelectMultiDate,
		});
		const moreDates = screen.getByText('More Dates');
		expect(moreDates).toBeInTheDocument();
		await userEvent.click(moreDates);

		expect(screen.getByText('Calendar')).toBeInTheDocument();
	});
	it('should successfully render the sold out dates', async () => {
		(store as any).get.mockReturnValue(null);

		const onClickMoreDates = jest.fn();
		const onClose = jest.fn();

		renderWithUtil(
			<HorizontalDateList
				// @ts-ignore
				id={9379}
				onClickMoreDates={onClickMoreDates}
				isCalendarOpen={false}
				onClose={onClose}
				isLtt={false}
			/>,
			{
				initialState: initialStateForSelectMultiDate,
			},
		);

		const tourDateButtonEl = screen.getByText('Sep 28');
		await userEvent.click(tourDateButtonEl);
		expect(tourDateButtonEl).toHaveClass('date-number unavailable');
		expect(tourDateButtonEl.nextSibling).toHaveClass('price unavailable');
		expect(tourDateButtonEl.nextSibling).toHaveTextContent('-');
		expect(onClickMoreDates).toHaveBeenCalledTimes(0);
	});
});
