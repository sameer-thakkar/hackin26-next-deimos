import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import type { TPaymentMethod } from 'Constants/constants';
import { PAYMENT_METHOD } from 'Constants/constants';
import { supportedPaymentMethods } from 'Constants/mocks/booking';

import MultiPaymentMethodSelection from './multiPaymentMethodSelection';

const renderCardDetails = () => <div>Card Input fields</div>;

const Wrapper = ({
	setFieldValue,
	isMobile = false,
}: {
	setFieldValue: () => void;
	isMobile?: boolean;
}) => {
	const [selectedPaymentMethod, setSelectedPaymentMethod] =
		useState<TPaymentMethod>(PAYMENT_METHOD.GOOGLE_PAY);

	const onChange = (method: TPaymentMethod) =>
		setSelectedPaymentMethod(method);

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
		/>
	);
};

describe('MultiPaymentMethodSelection', () => {
	it('should successfully render the payment methods based on supportedPaymentMethods with no selected method', async () => {
		const onChange = jest.fn();
		const setFieldValue = jest.fn();

		render(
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
		);

		expect(
			screen.getByText('Select your payment option'),
		).toBeInTheDocument();

		expect(screen.getByText('5 options available')).toBeInTheDocument();
		expect(screen.getByText('Google Pay')).toBeInTheDocument();
		expect(screen.getByText('PayPal')).toBeInTheDocument();
		expect(screen.getByText('Credit or debit card')).toBeInTheDocument();
		expect(screen.getByText('iDEAL')).toBeInTheDocument();
		expect(screen.getByText('Affirm')).toBeInTheDocument();

		expect(screen.queryAllByLabelText(/^selected/).length).toEqual(0);
		expect(screen.getAllByLabelText(/unselected/).length).toEqual(5);

		await userEvent.click(screen.getByText('PayPal'));

		expect(onChange).toBeCalledWith('PAYPAL_CHECKOUT');
	});

	it('should render default selected and method change successfully', async () => {
		const setFieldValue = jest.fn();

		render(<Wrapper setFieldValue={setFieldValue} />);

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

		expect(
			screen.getByLabelText('selected - PAYPAL_CHECKOUT'),
		).toBeInTheDocument();

		await userEvent.click(screen.getByText('Credit or debit card'));

		expect(screen.getByLabelText('selected - CARD')).toBeInTheDocument();
		expect(
			screen.getByLabelText('unselected - PAYPAL_CHECKOUT'),
		).toBeInTheDocument();
		expect(screen.getByText('Card Input fields')).toBeInTheDocument();

		await userEvent.click(screen.getByText('iDEAL'));

		expect(screen.queryByText('Card Input fields')).not.toBeInTheDocument();
		expect(screen.getByText('Issuer Name')).toBeInTheDocument();
		const selectText = screen.getByText('Select an option');

		await userEvent.click(selectText);

		expect(screen.getByText('Nederland-ABN AMRO')).toBeInTheDocument();
		expect(screen.getByText('Nederland-ABN AMRO')).toBeInTheDocument();

		await userEvent.click(screen.getByText('Nederland-ABN AMRO'));

		expect(setFieldValue).toBeCalledWith(
			'IDEAL_CHECKOUT',
			'bic',
			'ABNANL2A',
		);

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

		render(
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

		render(<Wrapper setFieldValue={setFieldValue} isMobile />);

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
