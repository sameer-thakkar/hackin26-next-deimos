import type { RootStateOrAny } from 'react-redux';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
// @ts-expect-error TS(7016): Could not find a declaration file for module 'loda... Remove this comment to see the full error message
import cloneDeep from 'lodash.clonedeep';
import { renderWithEnv } from 'Tests/helper';

import { getPriceProfile, getSelectedInventory } from 'Utils/bookingUtils';
import { getBreakupObject, getCurrency } from 'Utils/breakupUtils';
import { getTour } from 'Utils/pricingUtils';
import { getBooking, getPricing, getProduct } from 'Utils/stateUtils';

import { initialStateForSelect } from 'Constants/mocks/booking';

import PersonSelection from './personSelection';

const getPropsFromState = (state: RootStateOrAny) => {
	const product = getProduct(state, '9379');
	const pricing = getPricing(state, '9379');
	const booking = getBooking(state, '9379');
	const breakup = getBreakupObject(booking);
	const { selectionMap = {} } = booking;

	const priceProfile = getPriceProfile(pricing, booking);
	const { persons: finalProfilePersons } = priceProfile;
	const inventory = getSelectedInventory(pricing, booking);
	const { paxValidation, paxAvailability, tourId } = inventory ?? {};
	const tour = getTour(pricing, tourId);
	const currency = getCurrency(breakup);

	return {
		finalProfilePersons,
		selectionMap,
		currency,
		tourGroupId: product?.id,
		paxValidation,
		paxAvailability,
		tour,
		product,
		breakup,
	};
};

describe('Desktop > PersonSelection', () => {
	it('should render the component successfully', async () => {
		const initialState = cloneDeep(initialStateForSelect);
		initialState.bookings[9379].selectedDate = '2023-09-22';
		initialState.bookings[9379].selectedTime = '19:00:00';
		initialState.productStore.byId[9379].livePricingSupported = 'YES';
		const props = getPropsFromState(initialState);
		const onPersonSelectionChange = jest.fn();

		renderWithEnv(
			<PersonSelection
				{...props}
				onPersonSelectionChange={onPersonSelectionChange}
			/>,
			{
				initialState: initialState,
				initialRoute: {
					pathname: '/book/[id]/[...slug]',
					query: {
						id: '9379',
						slug: ['select'],
					},
				},
			},
		);

		expect(screen.getByText('Adult')).toBeInTheDocument();
		expect(screen.getByText('Above 18 yrs')).toBeInTheDocument();
		expect(screen.getByText('1')).toBeInTheDocument();

		expect(screen.getByText('Child')).toBeInTheDocument();
		expect(screen.getByText('Under 18 yrs')).toBeInTheDocument();

		expect(screen.getByText('Infant')).toBeInTheDocument();
		expect(screen.getByText('Any age')).toBeInTheDocument();

		expect(screen.getAllByText('0')).toHaveLength(2); // Child & Infant default selection

		const decrementButtonList = screen.getAllByLabelText('Decrease value');
		const increaseButtonList = screen.getAllByLabelText('Increase value');

		expect(decrementButtonList).toHaveLength(3);
		expect(increaseButtonList).toHaveLength(3);

		const adultIncrement = increaseButtonList[0];
		const adultDecrement = decrementButtonList[0];

		const childIncrement = increaseButtonList[1];
		const childDecrement = decrementButtonList[1];

		const infantIncrement = increaseButtonList[2];
		const infantDecrement = decrementButtonList[2];

		expect(adultDecrement).toBeDisabled();
		expect(childDecrement).toBeDisabled();
		expect(infantDecrement).toBeDisabled();

		expect(adultIncrement).toBeEnabled();
		expect(childIncrement).toBeEnabled();
		expect(infantIncrement).toBeEnabled();

		await userEvent.click(adultIncrement);
		expect(onPersonSelectionChange).lastCalledWith({
			ADULT: 2,
			CHILD: 0,
		});
		await userEvent.click(childIncrement);
		expect(onPersonSelectionChange).lastCalledWith({
			ADULT: 1,
			CHILD: 1,
		});
		await userEvent.click(infantIncrement);
		expect(onPersonSelectionChange).lastCalledWith({
			ADULT: 1,
			CHILD: 0,
			INFANT: 1,
		});
	});

	it('increment and decrement buttons should be disabled by default if pax is not available', () => {
		const props = getPropsFromState(initialStateForSelect);
		const onPersonSelectionChange = jest.fn();

		renderWithEnv(
			<PersonSelection
				{...props}
				onPersonSelectionChange={onPersonSelectionChange}
			/>,
			{
				initialState: initialStateForSelect,
				initialRoute: {
					pathname: '/book/[id]/[...slug]',
					query: {
						id: '9379',
						slug: ['select'],
					},
				},
			},
		);

		const decrementButtonList = screen.getAllByLabelText('Decrease value');
		const increaseButtonList = screen.getAllByLabelText('Increase value');

		expect(decrementButtonList).toHaveLength(2);
		expect(increaseButtonList).toHaveLength(2);

		const adultIncrement = increaseButtonList[0];
		const adultDecrement = decrementButtonList[0];

		const childIncrement = increaseButtonList[1];
		const childDecrement = decrementButtonList[1];

		expect(adultDecrement).toBeDisabled();
		expect(childDecrement).toBeDisabled();

		expect(adultIncrement).toHaveAttribute('aria-disabled', 'true');

		expect(childIncrement).toHaveAttribute('aria-disabled', 'true');
	});
});
