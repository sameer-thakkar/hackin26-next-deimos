import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as store from 'store';
import { renderWithUtil } from 'Tests/helper';

import { initialStateForSelectMultiDate } from 'Constants/mocks/booking';

import TourSelectionBar from './tourSelectionBar';

jest.mock('store');

describe('TourSelectionBar', () => {
	it('should render the component successfully', async () => {
		(store as any).get.mockReturnValue(null);
		const onClick = jest.fn();
		renderWithUtil(
			<TourSelectionBar
				id='9379'
				selectedTourId={17197}
				isSingleTime
				isSingleTour={false}
				selectedDate='2023-07-03'
				selectedDateFormat='ddd, MMM DD'
				selectedTime='09:45:00'
				onClick={onClick}
			/>,
			{
				initialState: initialStateForSelectMultiDate,
			},
		);

		const next = screen.getByText('Next');
		expect(screen.getByText('French Guided Tour')).toBeInTheDocument();
		expect(screen.getByText(/Mon, Jul 03, 09:45 AM/)).toBeInTheDocument();
		expect(next).toBeInTheDocument();

		await userEvent.click(next);

		expect(onClick).toBeCalledTimes(1);
	});
});
