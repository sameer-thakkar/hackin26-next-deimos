import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
// @ts-expect-error TS(7016): Could not find a declaration file for module 'loda... Remove this comment to see the full error message
import cloneDeep from 'lodash.clonedeep';
import { renderWithEnv } from 'Tests/helper';

import { initialStateForSelect } from 'Constants/mocks/booking';

import { PromoCode } from './index';

describe('MWEB >> Promocode', () => {
	it('should render the component successfully', async () => {
		const onPromoCodeApply = jest.fn();
		const onPromoCodeInputChange = jest.fn();

		const initialState = cloneDeep(initialStateForSelect);
		initialState.bookings[9379].selectedDate = '2023-09-22';
		initialState.bookings[9379].selectedTime = '19:00:00';

		const { container } = renderWithEnv(
			<PromoCode
				id='9379'
				isCombo={false}
				onPromoCodeApply={onPromoCodeApply}
				onPromoCodeInputChange={onPromoCodeInputChange}
			/>,
			{
				initialState: initialState,
				initialRoute: {
					pathname: '/book/[id]/[...slug]',
					query: {
						id: '9379',
						slug: ['checkout'],
					},
				},
			},
		);

		const promoCode = screen.getByText('Enter promo code');

		await userEvent.click(promoCode);

		const promoInput = container.querySelector(
			'#promo-code-input',
		) as HTMLElement;

		expect(promoInput).toBeInTheDocument();
		await userEvent.type(promoInput, 'DUMMY_NON_AUTO');
		expect(onPromoCodeInputChange).toHaveBeenCalled();
	});
});
