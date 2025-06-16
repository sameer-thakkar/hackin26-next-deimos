import React from 'react';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
// @ts-expect-error TS(7016): Could not find a declaration file for module 'loda... Remove this comment to see the full error message
import cloneDeep from 'lodash.clonedeep';
import { renderWithEnv } from 'Tests/helper';

import { SavedCardSelection } from 'Components/common/paymentMethods/savedCardSelection';

import { formatExpiryDate } from 'Utils/dateUtils';

import {
	initialStateForSelect,
	mockSavedCards,
	supportedPaymentMethods,
} from 'Constants/mocks/booking';

const initialState = cloneDeep({
	...initialStateForSelect,
	paymentGatewayStore: { supportedPaymentMethods },
});

describe('SavedCardSelection', () => {
	const setCardForPaymentMock = jest.fn();
	const onEnterCvvMock = jest.fn();

	beforeEach(() => {
		jest.clearAllMocks();
	});

	it('should render all saved cards correctly', () => {
		renderWithEnv(
			<SavedCardSelection
				savedCards={mockSavedCards}
				setCardForPayment={setCardForPaymentMock}
				selectedSavedCardId={undefined}
				userInputCvv=''
				onEnterCvv={onEnterCvvMock}
			/>,
			{
				initialState: initialState,
			},
		);

		mockSavedCards.forEach(card => {
			expect(screen.getByText(card.displayName)).toBeInTheDocument();
			expect(
				screen.getByText(
					`XX ${card.lastFourDigits} • ${formatExpiryDate(
						card.expiryMonth,
						card.expiryYear,
					)}`,
				),
			).toBeInTheDocument();
		});
	});

	it('should call setCardForPayment when a card is selected', async () => {
		renderWithEnv(
			<SavedCardSelection
				savedCards={mockSavedCards}
				setCardForPayment={setCardForPaymentMock}
				selectedSavedCardId={undefined}
				userInputCvv=''
				onEnterCvv={onEnterCvvMock}
			/>,
			{
				initialState: initialState,
			},
		);

		const dsbCreditCardElement = screen.getByText('DSB Credit Card');

		await userEvent.click(dsbCreditCardElement);

		expect(setCardForPaymentMock).toHaveBeenCalledWith({
			cardScheme: 'VISA',
			isCvvRequired: true,
			paymentMethod: 'CARD',
			savedCardId: '01H8X840Y1N72W8A1234567890',
			tokenizedCvv: '',
			cardBin: '424242',
		});
	});

	it('should show CVV input only for cards that require it', async () => {
		const cvvRequiredCard = mockSavedCards.find(card => card.isCvvRequired);
		const cvvNotRequiredCard = mockSavedCards.find(
			card => !card.isCvvRequired,
		);

		const { rerender } = renderWithEnv(
			<SavedCardSelection
				savedCards={mockSavedCards}
				setCardForPayment={setCardForPaymentMock}
				selectedSavedCardId={cvvRequiredCard?.id}
				userInputCvv=''
				onEnterCvv={onEnterCvvMock}
			/>,
			{
				initialState: initialState,
			},
		);

		expect(screen.getByPlaceholderText(/CVV/i)).toBeInTheDocument();

		rerender(
			<SavedCardSelection
				savedCards={mockSavedCards}
				setCardForPayment={setCardForPaymentMock}
				selectedSavedCardId={cvvNotRequiredCard?.id}
				userInputCvv=''
				onEnterCvv={onEnterCvvMock}
			/>,
		);

		expect(screen.queryByPlaceholderText(/CVV/i)).not.toBeInTheDocument();
	});

	it('should call onEnterCvv when CVV input changes', async () => {
		const user = userEvent.setup();
		const cvvRequiredCard = mockSavedCards.find(card => card.isCvvRequired);

		renderWithEnv(
			<SavedCardSelection
				savedCards={mockSavedCards}
				setCardForPayment={setCardForPaymentMock}
				selectedSavedCardId={cvvRequiredCard?.id}
				userInputCvv=''
				onEnterCvv={onEnterCvvMock}
			/>,
			{
				initialState: initialState,
			},
		);

		const cvvInput = screen.getByPlaceholderText(/CVV/i);
		await user.type(cvvInput, '123');

		expect(onEnterCvvMock).toHaveBeenNthCalledWith(1, {
			cardScheme: 'VISA',
			cvv: '1',
			isCvvRequired: true,
			cardBin: '424242',
		});
		expect(onEnterCvvMock).toHaveBeenNthCalledWith(2, {
			cardScheme: 'VISA',
			cvv: '2',
			isCvvRequired: true,
			cardBin: '424242',
		});
		expect(onEnterCvvMock).toHaveBeenNthCalledWith(3, {
			cardScheme: 'VISA',
			cvv: '3',
			isCvvRequired: true,
			cardBin: '424242',
		});
	});

	it('should return null when savedCards is empty', () => {
		const { container } = renderWithEnv(
			<SavedCardSelection
				savedCards={[]}
				setCardForPayment={setCardForPaymentMock}
				selectedSavedCardId={undefined}
				userInputCvv=''
				onEnterCvv={onEnterCvvMock}
			/>,
			{
				initialState: initialState,
			},
		);

		expect(container).toBeEmptyDOMElement();
		expect(screen.queryByText('Saved Cards')).not.toBeInTheDocument();
	});
});
