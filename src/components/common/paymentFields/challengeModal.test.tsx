import { fireEvent, screen } from '@testing-library/react';
import { renderWithEnv } from 'Tests/helper';

import { customEvents } from 'Constants/constants';

import AdyenPaymentFields from './adyenPaymentFields';
import { CheckoutFieldType } from './interface';

const paymentProps = {
	paymentCard: {
		addressCity: '',
		addressCountry: '',
		addressLine1: '',
		addressLine2: '',
		addressState: '',
		addressZip: '',
		cardHolderName: 'John Doe',
		cardFirst6: '123456',
		cardBin: '12345678',
		cardNumber: '1234567890123456',
		cardLast4: '3456',
		cvv: '123',
		encryptedCardDetails: {},
		month: '12',
		year: '2025',
		isValid: true,
		paymentFieldValidities: {
			[CheckoutFieldType.CARD_NUMBER]: false,
			[CheckoutFieldType.EXPIRY_DATE]: false,
			[CheckoutFieldType.CVV]: false,
		},
		saveCardCheckboxState: false,
	},
	paymentGateway: 'ADYEN_EU',
	forceValidate: false,
	clientKey: 'test_UXHEE2N7AZCEDP2RJ6FVOQEHC4XV7H35',
	onCardHolderNameChange: jest.fn(),
	changeEncryptedCardDetails: jest.fn(),
	setCardValidity: jest.fn(),
	onCardFirst6Change: jest.fn(),
	onCardLast4Change: jest.fn(),
	getBookingRequest: jest.fn(),
	onPaymentCapture: jest.fn(),
};

it('Challenge Modal >> should open the challenge modal for adyen cards', () => {
	renderWithEnv(<AdyenPaymentFields {...paymentProps} />, {
		initialRoute: {
			pathname: '/book/[id]/[...slug]',
			query: {
				date: '2023-08-23',
				'pax.adult': '1',
				'pax.child': '0',
				'pax.infant': '0',
				time: '08:30:00',
				tourId: '17001',
				variantId: '16984',
				id: '9379',
				slug: ['checkout'],
			},
		},
	});

	expect(
		screen.getByText(
			'Your card details are secured using 2048-bit SSL encryption.',
		),
	).toBeInTheDocument();
	expect(screen.queryByText('Payment verification')).not.toBeInTheDocument();

	const customEvent = new CustomEvent(
		customEvents.ADTEN_CHALLENGE_MODAL_OPEN,
	);

	fireEvent(document, customEvent);

	expect(screen.getByText('Payment verification')).toBeInTheDocument();
});
