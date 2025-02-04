import React from 'react';
import { renderWithEnv } from 'Tests/helper';

import { BOOKING_STATUS } from 'Constants/constants';

import ConditionalBiLinkBanner from '../conditionalBiLinkBanner';

// Mock the BiLinkBanner component
jest.mock('../biLinkBanner', () => ({
	__esModule: true,
	default: jest.fn(() => null),
}));

const mockBiLinkBannerComponent = jest.requireMock('../biLinkBanner').default;

describe('ConditionalBiLinkBanner', () => {
	const bookingId = 'test-id';
	const defaultProps = {
		location: {
			asPath: '/test',
			basePath: '',
			isLocaleDomain: false,
			pathname: '/',
			query: { id: bookingId },
			route: '/',
		},
		setShowTimerPopUp: jest.fn(),
		showBiLinkBanner: true,
	};

	beforeEach(() => {
		mockBiLinkBannerComponent.mockClear();
	});

	it('should not render when booking status is pending', async () => {
		const initialState = {
			bookings: {
				[bookingId]: {
					bookingResponse: { status: BOOKING_STATUS.PENDING },
					id: bookingId,
				},
			},
			productStore: {
				byId: { [bookingId]: { id: bookingId } },
			},
			pricingStore: {
				byProductId: { [bookingId]: { id: bookingId } },
			},
			supportedPaymentMethods: [],
			location: defaultProps.location,
			biLinkStore: {
				shouldRemoveUrgencyBanner: false,
				isBiLinkCouponApplied: false,
			},
		};

		await renderWithEnv(<ConditionalBiLinkBanner {...defaultProps} />, {
			initialState,
		});
		expect(mockBiLinkBannerComponent).not.toHaveBeenCalled();
	});

	it('should not render when payment error exists', async () => {
		const initialState = {
			bookings: {
				[bookingId]: {
					paymentError: 'Some error',
					bookingResponse: {},
					id: bookingId,
				},
			},
			productStore: {
				byId: { [bookingId]: { id: bookingId } },
			},
			pricingStore: {
				byProductId: { [bookingId]: { id: bookingId } },
			},
			supportedPaymentMethods: [],
			location: defaultProps.location,
			biLinkStore: {
				shouldRemoveUrgencyBanner: false,
				isBiLinkCouponApplied: false,
			},
		};

		await renderWithEnv(<ConditionalBiLinkBanner {...defaultProps} />, {
			initialState,
		});
		expect(mockBiLinkBannerComponent).not.toHaveBeenCalled();
	});

	it('should render when no pending status or payment error', async () => {
		const initialState = {
			bookings: {
				[bookingId]: {
					bookingResponse: { status: BOOKING_STATUS.SUCCESSFUL },
					id: bookingId,
				},
			},
			productStore: {
				byId: { [bookingId]: { id: bookingId } },
			},
			pricingStore: {
				byProductId: { [bookingId]: { id: bookingId } },
			},
			supportedPaymentMethods: [],
			location: defaultProps.location,
			biLinkStore: {
				shouldRemoveUrgencyBanner: false,
				isBiLinkCouponApplied: false,
			},
		};

		await renderWithEnv(<ConditionalBiLinkBanner {...defaultProps} />, {
			initialState,
		});
		expect(mockBiLinkBannerComponent).toHaveBeenCalledTimes(1);
	});

	it('should not render when showBiLinkBanner is false', async () => {
		const initialState = {
			bookings: {
				[bookingId]: {
					bookingResponse: { status: BOOKING_STATUS.SUCCESSFUL },
					id: bookingId,
				},
			},
			productStore: {
				byId: { [bookingId]: { id: bookingId } },
			},
			pricingStore: {
				byProductId: { [bookingId]: { id: bookingId } },
			},
			supportedPaymentMethods: [],
			location: defaultProps.location,
			biLinkStore: {
				shouldRemoveUrgencyBanner: false,
				isBiLinkCouponApplied: false,
			},
		};

		await renderWithEnv(
			<ConditionalBiLinkBanner
				{...defaultProps}
				showBiLinkBanner={false}
			/>,
			{ initialState },
		);
		expect(mockBiLinkBannerComponent).not.toHaveBeenCalled();
	});
});
