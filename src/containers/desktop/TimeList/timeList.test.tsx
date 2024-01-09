import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { debug } from 'jest-preview';
// @ts-expect-error no types
import cloneDeep from 'lodash.clonedeep';
import { renderWithUtil } from 'Tests/helper';

import { initialStateForSelectMultiDate } from 'Constants/mocks/booking';
import { flexiDurationPricingStore } from 'Constants/mocks/pricingStore/flexiDurationPricingStore';
import { flexiTimePricingStore } from 'Constants/mocks/pricingStore/flexiTimePricingStore';
import { singleSlotPricingStore } from 'Constants/mocks/pricingStore/singleSlotPricingStore';

import TimeListWrapper from './timeList';

jest.mock('store', () => ({ enabled: false, get: null }));

describe('TimeList', () => {
	it('should successfully render the component', async () => {
		renderWithUtil(
			<TimeListWrapper
				id={'9379'}
				tourId={17000}
				isMultiVariantSingleAvailability={true}
				shouldAutoScroll={true}
				highlight={true}
				isTimeDropdownOpen={false}
				setDefaultOpen={false}
			/>,
			{
				initialState: initialStateForSelectMultiDate,
			},
		);
		expect(
			screen.queryByText('Select your preferred time'),
		).toBeInTheDocument();
		expect(screen.queryByText('9:30 AM')).toBeInTheDocument();
		expect(screen.queryByText('12:00 PM')).not.toBeInTheDocument();
		// screen.debug()
		expect(screen.queryByText('SEK 1,055.36')).toBeInTheDocument();
	});
	it('To open dropdown list on click of user event', async () => {
		renderWithUtil(
			<TimeListWrapper
				id={'9379'}
				tourId={17000}
				isMultiVariantSingleAvailability={true}
				shouldAutoScroll={true}
				highlight={true}
				isTimeDropdownOpen={true}
				setDefaultOpen={true}
			/>,
			{
				initialState: initialStateForSelectMultiDate,
			},
		);
		const selectedFirstSlot = screen.queryByText('9:30 AM');
		await userEvent.click(selectedFirstSlot!);
		expect(screen.queryByText('12:00 PM')).toBeInTheDocument();
	});
	it('Dropdown list opens by default', async () => {
		const { rerender } = renderWithUtil(
			<TimeListWrapper
				id={'9379'}
				tourId={17000}
				isMultiVariantSingleAvailability={true}
				shouldAutoScroll={true}
				highlight={true}
				isTimeDropdownOpen={true}
				setDefaultOpen={false}
			/>,
			{
				initialState: initialStateForSelectMultiDate,
			},
		);
		// rendering it twice as this logic to open droddown
		//seems to be written
		// in componentDidUpdate, so using a hack to tun that logic
		rerender(
			<TimeListWrapper
				id={'9379'}
				tourId={17000}
				isMultiVariantSingleAvailability={true}
				shouldAutoScroll={true}
				highlight={true}
				isTimeDropdownOpen={true}
				setDefaultOpen={true}
			/>,
		);
		expect(screen.queryByText('12:00 PM')).toBeInTheDocument();
	});

	it('flexi time booking', async () => {
		renderWithUtil(
			<TimeListWrapper
				id={'9379'}
				tourId={17000}
				isMultiVariantSingleAvailability={true}
				shouldAutoScroll={true}
				highlight={true}
				isTimeDropdownOpen={true}
				setDefaultOpen={false}
			/>,
			{
				initialState: {
					...initialStateForSelectMultiDate,
					...flexiTimePricingStore,
				},
			},
		);
		expect(
			screen.queryByText('Enter anytime within operating hours'),
		).not.toBeInTheDocument();
		expect(screen.queryByText('9:30 AM - 10:00 PM')).toBeInTheDocument();
	});
	it('single time slot available', async () => {
		renderWithUtil(
			<TimeListWrapper
				id={'9379'}
				tourId={17000}
				isMultiVariantSingleAvailability={true}
				shouldAutoScroll={true}
				highlight={true}
				isTimeDropdownOpen={true}
				setDefaultOpen={false}
			/>,
			{
				initialState: {
					...initialStateForSelectMultiDate,
					...singleSlotPricingStore,
				},
			},
		);
		expect(
			screen.queryByText('Select your preferred time'),
		).not.toBeInTheDocument();
		expect(
			screen.queryByText(
				'This experience is available only at this time',
			),
		).toBeInTheDocument();
		expect(screen.queryByText('9:30 AM')).toBeInTheDocument();
	});
	it('should display duration in case of fixed duration inventoryType', async () => {
		renderWithUtil(
			<TimeListWrapper
				id={'9379'}
				tourId={17000}
				isMultiVariantSingleAvailability={true}
				shouldAutoScroll={true}
				highlight={true}
				isTimeDropdownOpen={false}
				setDefaultOpen={false}
			/>,
			{
				initialState: initialStateForSelectMultiDate,
			},
		);
		expect(
			screen.queryByText('Duration: 2 hrs 30 mins'),
		).toBeInTheDocument();
	});
	it('Should display closing time in case of flexible duration', async () => {
		renderWithUtil(
			<TimeListWrapper
				id={'9379'}
				tourId={17000}
				isMultiVariantSingleAvailability={true}
				shouldAutoScroll={true}
				highlight={true}
				isTimeDropdownOpen={true}
				setDefaultOpen={false}
			/>,
			{
				initialState: {
					...initialStateForSelectMultiDate,
					...flexiDurationPricingStore,
				},
			},
		);
		expect(
			screen.queryByText('Enter anytime within operating hours'),
		).not.toBeInTheDocument();
		expect(screen.queryByText('Closes at: 10:00 PM')).toBeInTheDocument();
		expect(screen.queryByText('Closes at: 10:00 PM')).toBeInTheDocument();
	});

	it('Should display selling fast ticket booster in case of only 1 ticket remaining', async () => {
		renderWithUtil(
			<TimeListWrapper
				id={'9379'}
				tourId={17000}
				isMultiVariantSingleAvailability={true}
				shouldAutoScroll={true}
				highlight={true}
				isTimeDropdownOpen={true}
				setDefaultOpen={false}
			/>,
			{
				initialState: cloneDeep(initialStateForSelectMultiDate),
			},
		);
		expect(screen.queryByText('Only 1 ticket left')).toBeInTheDocument();
	});

	it('Should display selling fast ticket booster in case of less than 10 tickets available', async () => {
		const store = cloneDeep(initialStateForSelectMultiDate);
		store.bookings['9379'].selectedDate = '2023-09-26';
		store.bookings['9379'].selectedTime = '08:30:00';
		// const ComponentToRender = () =>
		renderWithUtil(
			<TimeListWrapper
				id={'9379'}
				tourId={17000}
				isMultiVariantSingleAvailability={true}
				shouldAutoScroll={true}
				highlight={true}
				isTimeDropdownOpen={true}
				setDefaultOpen={true}
			/>,
			{
				initialState: store,
			},
		);
		expect(screen.queryByText('Only 9 tickets left')).toBeInTheDocument();
	});
	it('On Click of slot it should change the selected time', async () => {
		const store = cloneDeep(initialStateForSelectMultiDate);
		store.bookings['9379'].selectedDate = '2023-09-26';
		store.bookings['9379'].selectedTime = '08:30:00';
		// const ComponentToRender = () =>
		renderWithUtil(
			<TimeListWrapper
				id={'9379'}
				tourId={17000}
				isMultiVariantSingleAvailability={true}
				shouldAutoScroll={true}
				highlight={true}
				isTimeDropdownOpen={true}
				setDefaultOpen={true}
			/>,
			{
				initialState: store,
			},
		);
		expect(screen.queryByText('Only 9 tickets left')).toBeInTheDocument();
	});

	it('Should be able to select slot from list in dropdown', async () => {
		const store = cloneDeep(initialStateForSelectMultiDate);
		// store.bookings['9379'].selectedDate = '2023-09-26'
		// store.bookings['9379'].selectedTime = '08:30:00'
		// const ComponentToRender = () =>
		renderWithUtil(
			<TimeListWrapper
				id={'9379'}
				tourId={17000}
				isMultiVariantSingleAvailability={true}
				shouldAutoScroll={true}
				highlight={true}
				isTimeDropdownOpen={false}
				setDefaultOpen={() => {}}
			/>,
			{
				initialState: store,
			},
		);
		const selectedFirstSlot = screen.queryByText('9:30 AM');
		await userEvent.click(selectedFirstSlot!);
		const anotherSlot = screen.queryByText('3:15 PM');
		await userEvent.click(anotherSlot!);
		await userEvent.click(document.body);
		expect(screen.queryByText('3:15 PM')).toBeInTheDocument();
		expect(screen.queryByText('9:30 AM')).not.toBeInTheDocument();
	});
});
