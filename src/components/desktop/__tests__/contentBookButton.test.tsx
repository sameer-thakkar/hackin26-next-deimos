import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithEnv } from 'Tests/helper';

import ContentBookButton from '../contentBookButton';

jest.mock('Utils/analytics', () => ({
	getExperiencePageEventCommonProperties: jest.fn(() => ({})),
	trackEvent: jest.fn(),
}));

jest.mock('Utils/bookingFlowUtils', () => ({
	isExternalSeatmapProduct: jest.fn(() => false),
	isTourGroupOpenDated: jest.fn(() => false),
	routeToBookingFlow: jest.fn(),
}));

jest.mock('Utils/productUtils', () => ({
	checkIfMultiVariantComboProduct: jest.fn(() => false),
	getAvailableVariants: jest.fn(() => []),
	hasComboVariants: jest.fn(() => false),
	hasMultipleAvailableVariants: jest.fn(() => false),
}));

const productId = '456';

const createInitialState = (overrides: Record<string, any> = {}) => ({
	productStore: {
		byId: {
			[productId]: {
				id: productId,
				listingPrice: 30,
				flowType: 'REGULAR',
				...overrides.product,
			},
		},
	},
	bookings: {
		[productId]: {
			selectedDate: '2024-02-10',
			selectedVariantId: null,
			...overrides.booking,
		},
	},
	calendarInvsStore: {
		byProductId: {
			[productId]: {
				inventoryMap: {},
				sortedInventoryDates: ['2024-02-10'],
				...overrides.inventory,
			},
		},
	},
});

const defaultRoute = {
	pathname: '/experience/[id]/[...slug]',
	query: { id: productId, slug: ['test-experience'], lang: 'en' },
};

describe('Desktop ContentBookButton', () => {
	const defaultProps = {
		openDateCalendar: jest.fn(),
		setIsButtonLoading: jest.fn(),
		isButtonLoading: false,
	};

	it('renders check availability button for available product', () => {
		renderWithEnv(<ContentBookButton {...defaultProps} />, {
			initialState: createInitialState(),
			initialRoute: defaultRoute,
		});

		expect(screen.getByText('Check availability')).toBeInTheDocument();
	});

	it('renders unavailable button when product has no listing price', () => {
		renderWithEnv(<ContentBookButton {...defaultProps} />, {
			initialState: createInitialState({
				product: { listingPrice: 0 },
				inventory: { sortedInventoryDates: ['2024-02-10'] },
			}),
			initialRoute: defaultRoute,
		});

		expect(screen.getByText('Unavailable')).toBeInTheDocument();
	});

	it('returns null when booking is not present', () => {
		const state = createInitialState();
		delete state.bookings[productId];

		const { container } = renderWithEnv(
			<ContentBookButton {...defaultProps} />,
			{
				initialState: state,
				initialRoute: defaultRoute,
			},
		);

		expect(
			container.querySelector('[data-qa-marker="tour-CTA-button"]'),
		).not.toBeInTheDocument();
	});

	it('renders the CTA button with correct qa marker', () => {
		const { container } = renderWithEnv(
			<ContentBookButton {...defaultProps} />,
			{
				initialState: createInitialState(),
				initialRoute: defaultRoute,
			},
		);

		expect(
			container.querySelector('[data-qa-marker="tour-CTA-button"]'),
		).toBeInTheDocument();
	});

	it('calls setIsButtonLoading when clicked without inventory data', async () => {
		const setIsButtonLoading = jest.fn();
		const state = createInitialState();
		delete state.calendarInvsStore.byProductId[productId];

		renderWithEnv(
			<ContentBookButton
				{...defaultProps}
				setIsButtonLoading={setIsButtonLoading}
			/>,
			{
				initialState: state,
				initialRoute: defaultRoute,
			},
		);

		const button = screen.getByText('Check availability');
		await userEvent.click(button);

		expect(setIsButtonLoading).toHaveBeenCalledWith(true);
	});

	it('tracks isScarce in analytics when CTA is clicked', async () => {
		const { trackEvent } = require('Utils/analytics');

		renderWithEnv(<ContentBookButton {...defaultProps} />, {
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
