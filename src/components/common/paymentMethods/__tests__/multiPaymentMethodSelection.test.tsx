import { useState } from 'react';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
// @ts-expect-error TS(7016): Could not find a declaration file for module 'loda... Remove this comment to see the full error message
import cloneDeep from 'lodash.clonedeep';
import type { TSavedCard } from 'src/types/pricing';
import { renderWithEnv } from 'Tests/helper';

import type { TPaymentMethod } from 'Constants/constants';
import { PAYMENT_GATEWAY_TYPE, PAYMENT_METHOD } from 'Constants/constants';
import {
	initialStateForSelect,
	mockSavedCards,
	supportedPaymentMethods,
} from 'Constants/mocks/booking';

import type { TOnSelectPaymentMethodProps } from '../multiPaymentMethodSelection';
import MultiPaymentMethodSelection from '../multiPaymentMethodSelection';

const renderCardDetails = () => <div>Card Input fields</div>;

const initialState = cloneDeep({
	...initialStateForSelect,
	paymentGatewayStore: { supportedPaymentMethods },
});

const Wrapper = ({
	setFieldValue,
	isMobile = false,
}: {
	setFieldValue: () => void;
	isMobile?: boolean;
}) => {
	const [selectedPaymentMethod, setSelectedPaymentMethod] =
		useState<TPaymentMethod>(PAYMENT_METHOD.GOOGLE_PAY);
	const [selectedSavedCardId, setSelectedSavedCardId] = useState<
		string | undefined
	>(undefined);

	const onChange = ({
		paymentMethod,
		savedCardId,
	}: TOnSelectPaymentMethodProps) => {
		setSelectedPaymentMethod(paymentMethod);
		setSelectedSavedCardId(savedCardId);
	};

	return (
		<MultiPaymentMethodSelection
			supportedPaymentMethods={supportedPaymentMethods}
			selectedPaymentMethod={selectedPaymentMethod}
			customFieldValues={undefined}
			onChange={onChange}
			trackPaymentDetailsAdded={jest.fn()}
			renderCardDetails={renderCardDetails}
			setFieldValue={setFieldValue}
			isMobile={isMobile}
			renderAffirmPromotionalMessage={jest.fn()}
			selectedSavedCardId={selectedSavedCardId}
		/>
	);
};

describe('MultiPaymentMethodSelection', () => {
	it('should successfully render the payment methods based on supportedPaymentMethods with no selected method', async () => {
		const onChange = jest.fn();
		const setFieldValue = jest.fn();

		renderWithEnv(
			<MultiPaymentMethodSelection
				supportedPaymentMethods={supportedPaymentMethods}
				selectedPaymentMethod={undefined}
				customFieldValues={undefined}
				onChange={onChange}
				setFieldValue={setFieldValue}
				trackPaymentDetailsAdded={jest.fn()}
				renderCardDetails={renderCardDetails}
				renderAffirmPromotionalMessage={jest.fn()}
			/>,
			{
				initialState: initialState,
			},
		);

		expect(
			screen.getByText('Select your payment method'),
		).toBeInTheDocument();

		expect(screen.getByText('Google Pay')).toBeInTheDocument();
		expect(screen.getByText('PayPal')).toBeInTheDocument();
		expect(screen.getByText('Credit or debit card')).toBeInTheDocument();
		expect(screen.getByText('iDEAL')).toBeInTheDocument();
		expect(screen.getByText('Affirm')).toBeInTheDocument();

		expect(screen.queryAllByLabelText(/^selected/).length).toEqual(0);
		expect(screen.getAllByLabelText(/unselected/).length).toEqual(5);

		await userEvent.click(screen.getByText('PayPal'));

		expect(onChange).toHaveBeenCalledWith({
			paymentMethod: 'PAYPAL_CHECKOUT',
			savedCardId: undefined,
			isCvvRequired: false,
			tokenizedCvv: undefined,
		});
	});

	it('should render default selected and method change successfully', async () => {
		const setFieldValue = jest.fn();

		renderWithEnv(<Wrapper setFieldValue={setFieldValue} />, {
			initialState: initialState,
		});

		expect(
			screen.getByLabelText(/selected - GOOGLEPAY_CHECKOUT/),
		).toBeInTheDocument();
		expect(
			screen.getByLabelText('unselected - PAYPAL_CHECKOUT'),
		).toBeInTheDocument();
		expect(screen.getByLabelText('unselected - CARD')).toBeInTheDocument();
		expect(
			screen.getByLabelText('unselected - IDEAL_CHECKOUT'),
		).toBeInTheDocument();

		// Select PayPal Payment Method
		await userEvent.click(screen.getByText('PayPal'));
		expect(
			screen.getByLabelText('selected - PAYPAL_CHECKOUT'),
		).toBeInTheDocument();

		// Select Card Payment Method
		await userEvent.click(screen.getByText('Credit or debit card'));
		expect(screen.getByLabelText('selected - CARD')).toBeInTheDocument();
		expect(
			screen.getByLabelText('unselected - PAYPAL_CHECKOUT'),
		).toBeInTheDocument();
		expect(screen.getByText('Card Input fields')).toBeInTheDocument();

		// Select iDEAL Payment Method
		await userEvent.click(screen.getByText('iDEAL'));
		expect(screen.queryByText('Card Input fields')).not.toBeInTheDocument();
		expect(
			screen.getByLabelText('selected - IDEAL_CHECKOUT'),
		).toBeInTheDocument();
		expect(
			screen.getByLabelText('unselected - PAYPAL_CHECKOUT'),
		).toBeInTheDocument();
		expect(screen.getByLabelText('unselected - CARD')).toBeInTheDocument();

		// Select Affirm Payment Method
		await userEvent.click(screen.getByText('Affirm'));
		expect(screen.getByLabelText('selected - AFFIRM')).toBeInTheDocument();
		expect(
			screen.getByLabelText('unselected - GOOGLEPAY_CHECKOUT'),
		).toBeInTheDocument();
		expect(
			screen.getByLabelText('unselected - PAYPAL_CHECKOUT'),
		).toBeInTheDocument();
		expect(screen.getByLabelText('unselected - CARD')).toBeInTheDocument();
		expect(
			screen.getByLabelText('unselected - IDEAL_CHECKOUT'),
		).toBeInTheDocument();
	});

	it('should render the payment method in order', () => {
		const onChange = jest.fn();
		const setFieldValue = jest.fn();

		renderWithEnv(
			<MultiPaymentMethodSelection
				supportedPaymentMethods={supportedPaymentMethods.reverse()}
				selectedPaymentMethod={undefined}
				customFieldValues={undefined}
				onChange={onChange}
				setFieldValue={setFieldValue}
				trackPaymentDetailsAdded={jest.fn()}
				renderCardDetails={renderCardDetails}
				renderAffirmPromotionalMessage={() => null}
			/>,
			{
				initialState: initialState,
			},
		);

		const ideal = screen.getByText('iDEAL');
		const creditCard = screen.getByText('Credit or debit card');
		const paypal = screen.getByText('PayPal');
		const gpay = screen.getByText('Google Pay');
		const affirm = screen.getByText('Affirm');
		expect(supportedPaymentMethods.reverse()).toEqual(
			supportedPaymentMethods.reverse(),
		);

		// https://developer.mozilla.org/en-US/docs/Web/API/Node/compareDocumentPosition
		// 4 represent el is postioned before - 2 positioned after
		expect(ideal.compareDocumentPosition(creditCard)).toBe(4);
		expect(ideal.compareDocumentPosition(paypal)).toBe(4);
		expect(ideal.compareDocumentPosition(gpay)).toBe(4);
		expect(ideal.compareDocumentPosition(affirm)).toBe(4);

		expect(creditCard.compareDocumentPosition(ideal)).toBe(2);
		expect(creditCard.compareDocumentPosition(paypal)).toBe(4);
		expect(creditCard.compareDocumentPosition(gpay)).toBe(4);
		expect(creditCard.compareDocumentPosition(affirm)).toBe(4);

		expect(paypal.compareDocumentPosition(ideal)).toBe(2);
		expect(paypal.compareDocumentPosition(creditCard)).toBe(2);
		expect(paypal.compareDocumentPosition(gpay)).toBe(4);
		expect(paypal.compareDocumentPosition(affirm)).toBe(2);

		expect(gpay.compareDocumentPosition(ideal)).toBe(2);
		expect(gpay.compareDocumentPosition(creditCard)).toBe(2);
		expect(gpay.compareDocumentPosition(paypal)).toBe(2);
		expect(gpay.compareDocumentPosition(affirm)).toBe(2);

		expect(affirm.compareDocumentPosition(gpay)).toBe(4);
		expect(affirm.compareDocumentPosition(paypal)).toBe(4);
		expect(affirm.compareDocumentPosition(creditCard)).toBe(2);
		expect(affirm.compareDocumentPosition(ideal)).toBe(2);
	});

	it('should render the mobile layout', async () => {
		const setFieldValue = jest.fn();

		renderWithEnv(<Wrapper setFieldValue={setFieldValue} isMobile />, {
			initialState: initialState,
		});

		expect(
			screen.getByLabelText(/selected - GOOGLEPAY_CHECKOUT/),
		).toBeInTheDocument();

		expect(
			screen.getByLabelText('unselected - PAYPAL_CHECKOUT'),
		).toBeInTheDocument();
		expect(screen.getByLabelText('unselected - CARD')).toBeInTheDocument();
		expect(
			screen.getByLabelText('unselected - IDEAL_CHECKOUT'),
		).toBeInTheDocument();

		await userEvent.click(screen.getByText('PayPal'));

		await userEvent.click(screen.getByText('Credit or debit card'));

		expect(screen.getByLabelText('selected - CARD')).toBeInTheDocument();
		expect(
			screen.getByLabelText('unselected - PAYPAL_CHECKOUT'),
		).toBeInTheDocument();
		expect(screen.getByText('Card Input fields')).toBeInTheDocument();

		await userEvent.click(screen.getByText('Affirm'));
		expect(screen.getByLabelText('selected - AFFIRM')).toBeInTheDocument();
		expect(
			screen.getByLabelText('unselected - GOOGLEPAY_CHECKOUT'),
		).toBeInTheDocument();
		expect(
			screen.getByLabelText('unselected - PAYPAL_CHECKOUT'),
		).toBeInTheDocument();
		expect(screen.getByLabelText('unselected - CARD')).toBeInTheDocument();
		expect(
			screen.getByLabelText('unselected - IDEAL_CHECKOUT'),
		).toBeInTheDocument();
	});
});

describe('MultiPaymentMethodSelection with Saved Cards', () => {
	const onChange = jest.fn();

	it('should render saved cards when available', () => {
		renderWithEnv(
			<MultiPaymentMethodSelection
				selectedPaymentMethod={PAYMENT_METHOD.CARD}
				supportedPaymentMethods={[
					{
						paymentMethod: PAYMENT_METHOD.CARD,
						paymentGatewayType: PAYMENT_GATEWAY_TYPE.CHECKOUT,
					},
					{ paymentMethod: PAYMENT_METHOD.PAYPAL },
				]}
				onChange={onChange}
				customFieldValues={{}}
				forceValidate={false}
				savedCards={mockSavedCards}
				selectedSavedCardId={undefined}
				trackPaymentDetailsAdded={jest.fn()}
				renderAffirmPromotionalMessage={jest.fn()}
			/>,
			{
				initialState: initialState,
			},
		);

		expect(screen.getByText('Saved cards')).toBeInTheDocument();
	});

	it('should select a saved card when clicked', async () => {
		const user = userEvent.setup();

		renderWithEnv(
			<MultiPaymentMethodSelection
				selectedPaymentMethod={PAYMENT_METHOD.CARD}
				supportedPaymentMethods={[
					{
						paymentMethod: PAYMENT_METHOD.CARD,
						paymentGatewayType: PAYMENT_GATEWAY_TYPE.CHECKOUT,
					},
					{ paymentMethod: PAYMENT_METHOD.PAYPAL },
				]}
				onChange={onChange}
				customFieldValues={{}}
				forceValidate={false}
				savedCards={mockSavedCards}
				selectedSavedCardId={undefined}
				trackPaymentDetailsAdded={jest.fn()}
				renderAffirmPromotionalMessage={jest.fn()}
			/>,
			{
				initialState: initialState,
			},
		);

		const dsbCreditCardElement = screen.getByText('DSB Credit Card');
		await user.click(dsbCreditCardElement);

		expect(onChange).toHaveBeenCalledWith({
			cardScheme: 'VISA',
			isCvvRequired: true,
			paymentMethod: 'CARD',
			savedCardId: '01H8X840Y1N72W8A1234567890',
			tokenizedCvv: '',
			cardBin: '424242',
		});
	});

	it('should show CVV input for cards that require it', async () => {
		const user = userEvent.setup();

		renderWithEnv(
			<MultiPaymentMethodSelection
				selectedPaymentMethod={PAYMENT_METHOD.CARD}
				supportedPaymentMethods={[
					{
						paymentMethod: PAYMENT_METHOD.CARD,
						paymentGatewayType: PAYMENT_GATEWAY_TYPE.CHECKOUT,
					},
					{ paymentMethod: PAYMENT_METHOD.PAYPAL },
				]}
				onChange={onChange}
				customFieldValues={{}}
				forceValidate={false}
				savedCards={mockSavedCards}
				selectedSavedCardId={'01H8X840Y1N72W8A1234567890'}
				trackPaymentDetailsAdded={jest.fn()}
				renderAffirmPromotionalMessage={jest.fn()}
			/>,
			{
				initialState: initialState,
			},
		);

		// Select the card that requires CVV
		const cvvRequiredCard = mockSavedCards.find(
			card => card.isCvvRequired,
		) as TSavedCard;
		const cardElement = screen.getByText(cvvRequiredCard.displayName);
		await user.click(cardElement);

		expect(
			screen.getByRole('textbox', { name: /cvv/i }),
		).toBeInTheDocument();
	});

	it('should hide CVV input for cards that do not require it', async () => {
		const user = userEvent.setup();

		renderWithEnv(
			<MultiPaymentMethodSelection
				selectedPaymentMethod={PAYMENT_METHOD.CARD}
				supportedPaymentMethods={[
					{
						paymentMethod: PAYMENT_METHOD.CARD,
						paymentGatewayType: PAYMENT_GATEWAY_TYPE.CHECKOUT,
					},
					{ paymentMethod: PAYMENT_METHOD.PAYPAL },
				]}
				onChange={onChange}
				customFieldValues={{}}
				forceValidate={false}
				savedCards={mockSavedCards}
				selectedSavedCardId={mockSavedCards[1].id}
				trackPaymentDetailsAdded={jest.fn()}
				renderAffirmPromotionalMessage={jest.fn()}
			/>,
			{
				initialState: initialState,
			},
		);

		// Select the card that doesn't require CVV
		const nonCvvCard = mockSavedCards.find(
			card => !card.isCvvRequired,
		) as TSavedCard;
		const cardElement = screen.getByText(nonCvvCard.displayName);
		await user.click(cardElement);

		// CVV input should not be visible
		expect(screen.queryByLabelText(/CVV/i)).not.toBeInTheDocument();
	});
});
