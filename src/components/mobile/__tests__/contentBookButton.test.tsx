import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithEnv } from 'Tests/helper';

import ContentBookButton from '../contentBookButton';

jest.mock('Utils/analytics', () => ({
	getExperiencePageEventCommonProperties: jest.fn(() => ({})),
	trackEvent: jest.fn(),
}));

jest.mock('Utils/bookingFlowUtils', () => ({
	getRoutingInfo: jest.fn(() => ({
		pathname: '/book/123',
		queryString: '?lang=en',
	})),
	isTourGroupOpenDated: jest.fn(() => false),
}));

jest.mock('Utils/productUtils', () => ({
	checkIfMultiVariantComboProduct: jest.fn(() => false),
	hasComboVariants: jest.fn(() => false),
	hasMultipleAvailableVariants: jest.fn(() => false),
}));

const productId = '123';

const createInitialState = (overrides: Record<string, any> = {}) => ({
	productStore: {
		byId: {
			[productId]: {
				id: productId,
				listingPrice: 25,
				flowType: 'REGULAR',
				...overrides.product,
			},
		},
	},
	bookings: {
		[productId]: {
			selectedDate: '2024-01-15',
			...overrides.booking,
		},
	},
	calendarInvsStore: {
		byProductId: {
			[productId]: {
				inventoryMap: {},
				sortedInventoryDates: ['2024-01-15'],
				...overrides.inventory,
			},
		},
	},
});

const defaultRoute = {
	pathname: '/experience/[id]/[...slug]',
	query: { id: productId, slug: ['test-experience'], lang: 'en' },
};

describe('Mobile ContentBookButton', () => {
	it('renders check availability button for available product', () => {
		renderWithEnv(<ContentBookButton />, {
			initialState: createInitialState(),
			initialRoute: defaultRoute,
		});

		expect(screen.getByText('Check availability')).toBeInTheDocument();
	});

	it('renders unavailable button when product has no listing price', () => {
		renderWithEnv(<ContentBookButton />, {
			initialState: createInitialState({
				product: { listingPrice: 0 },
			}),
			initialRoute: defaultRoute,
		});

		expect(screen.getByText('Unavailable')).toBeInTheDocument();
	});

	it('renders the CTA button with correct qa marker', () => {
		const { container } = renderWithEnv(<ContentBookButton />, {
			initialState: createInitialState(),
			initialRoute: defaultRoute,
		});

		expect(
			container.querySelector('[data-qa-marker="qaid-tour-CTA-button"]'),
		).toBeInTheDocument();
	});

	it('tracks isScarce in analytics when CTA is clicked', async () => {
		const { trackEvent } = require('Utils/analytics');
		const {
			isSomeCalendarDateScarce,
		} = require('Utils/scarcityBoosters/common');

		renderWithEnv(<ContentBookButton />, {
			initialState: createInitialState(),
			initialRoute: defaultRoute,
		});

		const button = screen.getByText('Check availability');
		await userEvent.click(button);

		expect(trackEvent).toHaveBeenCalledWith(
			expect.objectContaining({
				eventName: 'Check Availability Clicked',
				isScarce: expect.any(Boolean),
			}),
		);
	});
});
