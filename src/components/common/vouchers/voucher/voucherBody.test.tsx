import { screen } from '@testing-library/react';
import { renderWithEnv } from 'Tests/helper';

import '@testing-library/jest-dom/extend-expect';

import type { TVoucherData } from './interface';
import VoucherBody from './voucherBody';

describe('VoucherBody', () => {
	it('renders the VoucherBody component', () => {
		renderWithEnv(<VoucherBody {...mockVoucherData} />);
		expect(
			screen.getByTestId('qaid-voucher-container'),
		).toBeInTheDocument();
	});

	it('displays the booking ID', () => {
		renderWithEnv(<VoucherBody {...mockVoucherData} />);
		expect(screen.getByTestId('qaid-disney-booking-id')).toHaveTextContent(
			'BOOKING ID 12345',
		);
	});

	it('displays the tour group heading', () => {
		renderWithEnv(<VoucherBody {...mockVoucherData} />);
		expect(screen.getByTestId('qaid-tour-group-heading')).toHaveTextContent(
			'Tour Group',
		);
	});

	it('displays the tour name', () => {
		renderWithEnv(<VoucherBody {...mockVoucherData} />);
		expect(screen.getByTestId('qaid-tour-name')).toHaveTextContent(
			'Tour Name',
		);
	});

	it('displays the vendor image', () => {
		renderWithEnv(<VoucherBody {...mockVoucherData} />);
		expect(screen.getByTestId('qaid-vendor-image')).toBeInTheDocument();
	});

	it('displays the booking details heading', () => {
		renderWithEnv(<VoucherBody {...mockVoucherData} />);
		expect(
			screen.getByTestId('qaid-booking-details-heading'),
		).toHaveTextContent('Booking details');
	});

	it('displays the voucher ticket heading', () => {
		renderWithEnv(<VoucherBody {...mockVoucherData} />);
		expect(
			screen.getByTestId('qaid-voucher-ticket-heading'),
		).toHaveTextContent('Scan tickets');
	});

	it('displays the general instructions section', () => {
		renderWithEnv(<VoucherBody {...mockVoucherData} />);
		expect(
			screen.getByTestId('qaid-general-instructions-heading'),
		).toHaveTextContent('Essential information');
	});

	it('displays the policies section', () => {
		renderWithEnv(<VoucherBody {...mockVoucherData} />);
		expect(screen.getByTestId('qaid-policies-heading')).toHaveTextContent(
			'Booking policy',
		);
	});

	it('displays the partner details section', () => {
		renderWithEnv(<VoucherBody {...mockVoucherData} />);
		expect(
			screen.getByTestId('qaid-voucher-partners-details'),
		).toBeInTheDocument();
	});

	it('displays the help section', () => {
		renderWithEnv(<VoucherBody {...mockVoucherData} />);
		expect(
			screen.getByTestId('qaid-voucher-help-section'),
		).toBeInTheDocument();
	});
});

const mockBookingDetails = {
	extraInformationHtml: '<p>Extra Information</p>',
	bookingID: '12345',
	bookingCreationDate: '2023-01-01',
	customerName: 'John Doe',
	paxDetails: [{ displayName: 'Adult' }],
	comboProduct: false,
	tour: {
		parentTourGroupName: 'Parent Tour Group',
		tourGroupName: 'Tour Group',
		tourName: 'Tour Name',
		meetingPointAddress: '123 Street',
		meetingPointLongitude: '123.456',
		meetingPointLatitude: '78.910',
		tourProperties: { LANGUAGE_CODE: ['EN'] },
		tourPropertiesV2: [
			{
				type: 'LANGUAGE_CODE',
				localisedContent: {
					type: 'Language',
					value: ['English'],
				},
			},
		],
	},
	tourDuration: 120,
	tourStartTime: '10:00',
	tourEndTime: '12:00',
	tourInventoryType: 'FIXED',
	tourType: 'GUIDED_TOUR',
	partnerReferenceNumber: 'REF123',
	validity: '2023-12-31',
	tourDate: '2023-01-01',
	seatmapDetails: [],
	vendor: {
		name: 'Vendor Name',
		imageUrl: 'https://via.placeholder.com/150',
		vendorContactInfo: '123-456-7890',
	},
	tickets: [{ pdf: ['ticket.pdf'], text: ['ticket text'] }],
	calloutVisibilityOverride: 'SHOW',
	calloutInstructionsHtml: '<p>Callout Instructions</p>',
	ticketRedemptionMethod: 'ESCORTED_ENTRY',
	cancellationPolicy: 'Cancellation Policy',
	experienceCountry: 'USA',
	cardCountry: 'USA',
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
	isOpenDated: false,
	slotSubmissionLink: '',
	availableSlotsLink: '',
	bookingAdvanceHour: 24,
	multiplePage: false,
	showPaxPriceForMultiPageVoucher: false,
	metaData: { isDisneyVoucher: false, isChristmasRockettesVoucher: false },
	paxIndividualDetails: { paxPrice: '100', paxString: '1 Adult' },
	bookingCurrencyCode: 'USD',
	language: 'EN',
	pickupLocation: '',
};

const mockVoucherData = {
	bookingDetails: mockBookingDetails,
	isDummy: false,
	pages: 1,
	currentPage: 1,
} as unknown as TVoucherData;
