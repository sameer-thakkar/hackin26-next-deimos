import { screen } from '@testing-library/react';
import * as store from 'store';
import { renderWithUtil } from 'Tests/helper';

import { initialStateForSelectMultiDate } from 'Constants/mocks/booking';

import SelectPage from './selectScreen';

jest.mock('store');
jest.mock('Utils/calendarUtils', () => ({
	getCalendarFetchStatus: jest.fn().mockReturnValue(false),
	getPriceTagFromCalendarInv: jest.fn().mockReturnValue({
		price: 799,
		currency: 'EUR',
	}),
}));
jest.mock('Components/common/bookPageBanner', () => () => 'PAGE BANNER');
jest.mock('Containers/common/tourWrapper', () => () => 'Tour Wrapper');
jest.mock(
	'Components/desktop/GuidedTourPopup/index.tsx',
	() => () => 'Guided Tour Popup',
);

describe('Desktop >> SelectScreen', () => {
	it('should successfully render the component', () => {
		(store as any).get.mockReturnValue(null);

		renderWithUtil(<SelectPage />, {
			initialState: initialStateForSelectMultiDate,
			initialRoute: {
				pathname: '/book/[id]/[...slug]',
				query: {
					id: '9379',
					slug: ['select'],
				},
			},
		});

		// headers - breadcrumb
		const links = screen.getAllByRole('link');
		const homeLink = links[0];
		const ticketsLink = links[1];
		const helpLink = links[2];
		expect(
			screen.getByText(/1. Guided Tour of Vatican Museums &.../),
		).toBeInTheDocument();
		expect(homeLink).toHaveAttribute(
			'href',
			'/vatican-tickets/vatican-museums-sistine-chapel-guided-tour-22-guests-e-9379/?',
		);
		expect(screen.getByText(/2. Tickets/)).toBeInTheDocument();
		expect(ticketsLink).toHaveAttribute(
			'href',
			'/book/9379/select?date=2023-09-25&tourId=17000&variantId=17170',
		);
		expect(screen.getByText(/Confirm & pay/)).toBeInTheDocument();
		expect(helpLink).toHaveAttribute('href', '/help/');

		expect(screen.getByText('More Dates')).toBeInTheDocument();
		expect(screen.getByText('Select your preference')).toBeInTheDocument();
	});
});
