import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as store from 'store';
import { renderWithEnv } from 'Tests/helper';

import { initialStateForSelectMultiDate } from 'Constants/mocks/booking';

import PaymentCardComponent from './paymentCardComponent';

jest.mock('store');

describe('PaymentCardComponent', () => {
	it('should render the component successfully', async () => {
		(store as any).get.mockReturnValue(null);

		const { container } = renderWithEnv(<PaymentCardComponent />, {
			initialState: initialStateForSelectMultiDate,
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

		expect(screen.getByText('Name on card')).toBeInTheDocument();
		expect(screen.getByText('Card number')).toBeInTheDocument();
		expect(
			screen.getByPlaceholderText('0000 0000 0000 0000'),
		).toBeInTheDocument();
		expect(screen.getByText('Expiry')).toBeInTheDocument();
		expect(screen.getByPlaceholderText('MM/YY')).toBeInTheDocument();
		expect(screen.getByText('CVV')).toBeInTheDocument();
		expect(
			screen.getByText(
				'Your card details are secured using 2048-bit SSL encryption.',
			),
		).toBeInTheDocument();
		expect(screen.getByAltText('security compliance SVG')).toHaveAttribute(
			'src',
			'https://cdn-imgix.headout.com/assets/images/checkout/security-compliance-v1.svg?auto=format&h=16&w=&crop=faces&fit=min&fm=jpeg&q=70',
		);

		// Values are updated post action dispatch
		const nameInputField = container.querySelector(
			'#credit-card-name',
		) as Element;

		await userEvent.type(nameInputField, 'Manas Kumar');

		expect(nameInputField).toHaveAttribute('value', 'Manas Kumar');

		const cardInputField = container.querySelector(
			'#credit-card-number',
		) as Element;

		await userEvent.type(cardInputField, '4242424242424242');

		expect(cardInputField).toHaveAttribute('value', '4242 4242 4242 4242');

		const cardExpiry = container.querySelector(
			'#credit-card-expiry',
		) as Element;

		await userEvent.type(cardExpiry, '0231');

		expect(cardExpiry).toHaveAttribute('value', '02/31');

		const cardCVV = container.querySelector('#credit-card-cvv') as Element;

		await userEvent.type(cardCVV, '111');

		expect(cardCVV).toHaveAttribute('value', '111');
	});

	it('should render the error state of the form', async () => {
		(store as any).get.mockReturnValue(null);

		const { container } = renderWithEnv(<PaymentCardComponent />, {
			initialState: initialStateForSelectMultiDate,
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

		const cardInputField = container.querySelector(
			'#credit-card-number',
		) as Element;

		const nameOnCard = screen.getByText('Name on card');

		await userEvent.type(cardInputField, '424242424242');
		await userEvent.click(nameOnCard); // Fire up input blur

		expect(
			screen.getByText('Enter a valid card number'),
		).toBeInTheDocument();

		await userEvent.type(cardInputField, '4242');

		expect(
			screen.queryByText('Enter a valid card number'),
		).not.toBeInTheDocument();

		const cardExpiry = container.querySelector(
			'#credit-card-expiry',
		) as Element;

		await userEvent.type(cardExpiry, '02');
		await userEvent.click(nameOnCard);

		expect(
			screen.getByText('Enter a valid expiry date (MM/YY)'),
		).toBeInTheDocument();

		await userEvent.type(cardExpiry, '21');
		await userEvent.click(nameOnCard);

		expect(
			screen.getByText('Enter a valid expiry date (MM/YY)'),
		).toBeInTheDocument();

		await userEvent.type(cardExpiry, '{backspace}{backspace}31');
		await userEvent.click(nameOnCard);

		expect(
			screen.queryByText('Enter a valid expiry date (MM/YY)'),
		).not.toBeInTheDocument();

		const cardCVV = container.querySelector('#credit-card-cvv') as Element;

		await userEvent.type(cardCVV, '11');
		await userEvent.click(nameOnCard);

		expect(screen.getByText('Enter 3-digit CVV')).toBeInTheDocument();

		await userEvent.type(cardCVV, '1');
		await userEvent.click(nameOnCard);

		expect(screen.queryByText('Enter 3-digit CVV')).not.toBeInTheDocument();
	});
});
