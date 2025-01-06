import React from 'react';
import { screen } from '@testing-library/react';
import { renderWithEnv } from 'Tests/helper';

import { strings } from 'Constants/strings';

import type { TVoucherData } from '../voucher/interface';

import PendingVoucher from './pendingVoucher';

describe('PendingVoucher', () => {
	it('renders booking ID', () => {
		renderWithEnv(
			<PendingVoucher
				bookingDetails={mockBookingDetails}
				language='en'
			/>,
		);
		expect(screen.getByTestId('qaid-booking-id')).toHaveTextContent(
			`BOOKING ID ${mockBookingDetails.bookingID}`,
		);
	});

	it('renders vendor logo', () => {
		renderWithEnv(
			<PendingVoucher
				bookingDetails={mockBookingDetails}
				language='en'
			/>,
		);
		expect(screen.getByTestId('qaid-vendor-logo')).toBeInTheDocument();
	});

	it('renders tour group name', () => {
		renderWithEnv(
			<PendingVoucher
				bookingDetails={mockBookingDetails}
				language='en'
			/>,
		);
		expect(screen.getByTestId('qaid-tour-group-heading')).toHaveTextContent(
			mockBookingDetails.tour.tourGroupName,
		);
	});

	it('renders pending status', () => {
		renderWithEnv(
			<PendingVoucher
				bookingDetails={mockBookingDetails}
				language='en'
			/>,
		);
		expect(screen.getByTestId('qaid-pending-status')).toHaveTextContent(
			strings.VOUCHER.PENDING.STATUS_PENDING,
		);
		expect(
			screen.getByTestId('qaid-reservation-progress'),
		).toHaveTextContent(strings.VOUCHER.PENDING.RESERVATION_UNDER_PROGRESS);
		expect(screen.getByTestId('qaid-kindly-refresh')).toHaveTextContent(
			strings.VOUCHER.PENDING.KINDLY_REFRESH,
		);
	});

	it('renders extra information when no structured redemption instruction', () => {
		renderWithEnv(
			<PendingVoucher
				bookingDetails={
					{
						...mockBookingDetails,
						redemptionInstructionV2: null,
						extraInformationHtml: '<p>Extra Info</p>',
					} as unknown as TVoucherData['bookingDetails']
				}
				language='en'
			/>,
		);
		expect(
			screen.getByTestId('qaid-important-instructions'),
		).toHaveTextContent(strings.VOUCHER.IMPORTANT_INSTRUCTIONS);
		expect(screen.getByText('Extra Info')).toBeInTheDocument();
	});

	it('renders general instructions when structured redemption instruction', () => {
		renderWithEnv(
			<PendingVoucher
				bookingDetails={mockBookingDetails}
				language='en'
			/>,
		);
		expect(
			screen.getByTestId('qaid-general-instructions-heading'),
		).toHaveTextContent(strings.MTICKETS.GENERAL_INSTRUCTIONS);
		expect(
			screen.getByTestId('qaid-redemption-general-instructions'),
		).toBeInTheDocument();

		// mocked redemption general instruction component. Check setup.ts file
		expect(
			screen.getByText('RedemptionGeneralInstructions'),
		).toBeInTheDocument();
	});

	it('renders boarding point address', () => {
		renderWithEnv(
			<PendingVoucher
				bookingDetails={mockBookingDetails}
				language='en'
			/>,
		);

		expect(
			screen.getByTestId('qaid-redemption-location-heading'),
		).toHaveTextContent(strings.MTICKETS.LOCATION_TITLE);
		expect(
			screen.getByTestId('qaid-redemption-location'),
		).toBeInTheDocument();

		// mocked redemption location component. Check setup.ts file
		expect(screen.getByText('RedemptionLocation')).toBeInTheDocument();
	});
});

const mockBookingDetails = {
	extraInformationHtml: null,
	bookingID: '12345',
	tour: {
		tourGroupName: 'Tour Group Name',
		parentTourGroupName: 'Parent Tour Group Name',
	},
	comboProduct: false,
	tourStartTime: '10:00 AM',
	tourDate: '2024-11-27',
	vendor: {
		imageUrl: 'https://example.com/logo.png',
	},
	redemptionInstructionV2: {
		instructions: {
			hasLateArrivalPolicy: true,
			redemptionType: 'SCAN',
			photoIdRequired: true,
			reportingTime: [
				{
					unit: 'MINUTES',
					value: 120,
				},
			],
		},
		optionAddress: [
			{
				type: 'BOARDING_POINT' as const,
				addressHash: 36240880762848,
				addressLine1: 'Oceanic Khorfakkan Resort & Spa',
				addressLine2: '',
				googleMapLink:
					'https://www.google.com/maps/place/?q=place_id:ChIJh9La0RlP9D4R4xWxZN48F6s',
				city: 'DUBAI',
				country: 'United Arab Emirates',
				zip: '',
				landmark: '',
				mediaLink: [
					'https://bokun.s3.amazonaws.com/425d20c1-e69d-4134-b367-95f0d164a7a1.jpeg',
				],
				guideDetails: 'Guide Details string from backend',
				linkedAddress: null,
			},
		],
	},
} as unknown as TVoucherData['bookingDetails'];
