import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { debug } from 'jest-preview';
import * as store from 'store';
import { mockAPICall, renderWithEnv } from 'Tests/helper';

import { COOKIE } from 'Constants/constants';
import { initialStateForSelectMultiDate } from 'Constants/mocks/booking';

import SelectPage from './selectScreen';

let liveInventoryMockedCookie = '6732';

jest.mock('store');
jest.mock('Components/common/bookPageBanner', () => () => 'PAGE BANNER');
jest.mock('Components/desktop/GuidedTourPopup/index.tsx', () => ({
	GuidedTourPopup: () => 'Guided Tour Popup',
	GuidedTourPopupLoader: () => 'Guided Tour Popup Loader',
}));
jest.mock('nookies', () => ({
	get: () => ({
		[COOKIE.LIVE_INVENTORY]: liveInventoryMockedCookie,
	}),
	setCookie: jest.fn().mockImplementation((_ctx, _name, value) => {
		liveInventoryMockedCookie = value;
	}),
}));

describe('Desktop >> SelectScreen', () => {
	(store as any).get.mockReturnValue(null);
	it('should successfully render the component', () => {
		renderWithEnv(<SelectPage />, {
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
		expect(helpLink).toHaveAttribute('href', '/help');

		expect(screen.getByText('More dates')).toBeInTheDocument();
		expect(screen.getByText('Select your preference')).toBeInTheDocument();
	});

	/* it('should render the live inventory modal successfully', async () => {
		mockAPICall({
			url: `${process.env.NEXT_PUBLIC_API_CDN_BASE_URL}/api/v1/live-inventory`,
			method: 'post',
			status: 200,
			response: {
				success: false,
			},
		});

		renderWithEnv(<SelectPage />, {
			initialState: initialStateForSelectMultiDate,
			initialRoute: {
				pathname: '/book/[id]/[...slug]',
				query: {
					id: '9379',
					slug: ['select'],
				},
			},
		});

		await userEvent.click(screen.getAllByLabelText('Select')[0]);
		expect(liveInventoryMockedCookie).toEqual('6732');

		await act(async () => {
			await userEvent.click(screen.getByText('Next'));

			expect(
				screen.getByText('This slot is not available anymore.'),
			).toBeInTheDocument();

			const liveInventoryCTA = screen.getByText('Book another slot');
			await userEvent.click(liveInventoryCTA);

			expect(
				screen.queryByText('This slot is not available anymore.'),
			).not.toBeInTheDocument();

			expect(liveInventoryMockedCookie).toEqual('6732-9379');
		});
	}); */
});
