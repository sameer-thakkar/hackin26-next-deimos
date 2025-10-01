import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as store from 'store';
import { renderWithEnv } from 'Tests/helper';

import { getCalendarInventories } from 'Utils/stateUtils';

import { initialStateForSelect } from 'Constants/mocks/booking';

import VariantCardList from './variantCardList';

describe('VariantCardList', () => {
	jest.setTimeout(25000);
	it('should render the component successfully when more than 1', async () => {
		(store as any).get.mockReturnValue(null);
		const mockedPricing =
			initialStateForSelect.pricingStore.byProductId['9379'];
		const inventoryData = getCalendarInventories(
			initialStateForSelect,
			'9379',
		);
		const selectedDate =
			initialStateForSelect.bookings['9379'].selectedDate;
		const selectedVariantId =
			initialStateForSelect.bookings['9379'].selectedVariantId;
		const params = { id: '9379' };
		const onClosestAvailableClick = jest.fn();
		const toggleAutoScrollTimeEl = jest.fn();
		const setBookingVariant = jest.fn();
		const setBookingTour = jest.fn();
		const setBookingSlot = jest.fn();
		const changeBookingDate = jest.fn();
		const setBookingTime = jest.fn();
		renderWithEnv(
			<VariantCardList
				id='9379'
				onClosestAvailableClick={onClosestAvailableClick}
				toggleAutoScrollTimeEl={toggleAutoScrollTimeEl}
				isOpenDated={false}
				pricing={mockedPricing}
				params={params}
				onVariantChange={setBookingVariant}
				onTourClick={setBookingTour}
				onSlotSelect={setBookingSlot}
				setClosestAvailableDate={changeBookingDate}
				setBookingTime={setBookingTime}
				selectedDate={selectedDate}
				selectedVariantId={selectedVariantId}
				inventoryData={inventoryData}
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

		const portugueseGuidedTour = screen.getByText('Portuguese Guided Tour');
		const englishGuidedTour = screen.getByText('English Guided Tour');
		const spanishGuidedTour = screen.getByText('Spanish Guided Tour');
		const germanGuidedTour = screen.getByText('German Guided Tour');

		const frenchGuidedTour = screen.getByText('French Guided Tour');
		const romanianGuidedTour = screen.getByText('Romanian Guided Tour');
		const polishGuidedTour = screen.getByText('Polish Guided Tour');

		expect(portugueseGuidedTour).toBeInTheDocument();
		expect(englishGuidedTour).toBeInTheDocument();
		expect(spanishGuidedTour).toBeInTheDocument();
		expect(germanGuidedTour).toBeInTheDocument();
		expect(frenchGuidedTour).toBeInTheDocument();
		expect(romanianGuidedTour).toBeInTheDocument();
		expect(polishGuidedTour).toBeInTheDocument();

		const leftArrow = document.querySelector('.prev-button') as Element;
		const rightArrow = document.querySelector('.next-button') as Element;

		expect(leftArrow).toBeInTheDocument();
		expect(rightArrow).toBeInTheDocument();

		expect(leftArrow).toHaveClass('disabled');
		expect(rightArrow).not.toHaveClass('disabled');

		await userEvent.click(rightArrow);

		expect(leftArrow).not.toHaveClass('disabled');

		// Move to last of the scrollable element
		await userEvent.click(rightArrow);
		await userEvent.click(rightArrow);
		await userEvent.click(rightArrow);
		await userEvent.click(rightArrow);

		expect(rightArrow).toHaveClass('disabled');

		const selectTourItem = screen.getAllByLabelText('Select')[1];

		await userEvent.click(selectTourItem);

		expect(toggleAutoScrollTimeEl).toBeCalledTimes(1);

		const nextAvailableTour = screen.getByText(
			'Next available on September 26',
		);

		await userEvent.click(nextAvailableTour);

		expect(onClosestAvailableClick).toBeCalledTimes(1);
	});

	it('should not render the scrollable component', () => {
		(store as any).get.mockReturnValue(null);
		const mockedInitialState = {
			...initialStateForSelect,
			bookings: {
				...initialStateForSelect.bookings,
				'9379': {
					...initialStateForSelect.bookings['9379'],
					selectedDate: null,
				},
			},
		};
		const mockedPricing =
			mockedInitialState.pricingStore.byProductId['9379'];
		const inventoryData = getCalendarInventories(
			mockedInitialState,
			'9379',
		);
		const params = { id: '9379' };
		const onClosestAvailableClick = jest.fn();
		const toggleAutoScrollTimeEl = jest.fn();
		const setBookingVariant = jest.fn();
		const setBookingTour = jest.fn();
		const setBookingSlot = jest.fn();
		const changeBookingDate = jest.fn();
		const setBookingTime = jest.fn();
		renderWithEnv(
			<VariantCardList
				id='9379'
				onClosestAvailableClick={onClosestAvailableClick}
				toggleAutoScrollTimeEl={toggleAutoScrollTimeEl}
				isOpenDated={false}
				pricing={mockedPricing}
				params={params}
				onVariantChange={setBookingVariant}
				onTourClick={setBookingTour}
				onSlotSelect={setBookingSlot}
				setClosestAvailableDate={changeBookingDate}
				setBookingTime={setBookingTime}
				selectedDate={null}
				selectedVariantId={null}
				inventoryData={inventoryData}
			/>,
			{
				initialState: mockedInitialState,
			},
		);

		expect(screen.getByText('Select date and time')).toBeInTheDocument();
		expect(
			screen.queryByText('Portuguese Guided Tour'),
		).not.toBeInTheDocument();
	});

	it('should render next if only one tour is available', () => {
		(store as any).get.mockReturnValue(null);
		const mockedInitialState = {
			...initialStateForSelect,
			pricingStore: {
				...initialStateForSelect.pricingStore,
				byProductId: {
					...initialStateForSelect.pricingStore.byProductId,
					'9379': {
						...initialStateForSelect.pricingStore.byProductId[
							'9379'
						],
						tourMap: {
							'17000': [
								{
									id: 17000,
									name: 'English Guided Tour',
									duration: 9000000,
									inventoryType: 'FIXED_START_FIXED_DURATION',
									minPax: 1,
									maxPax: 10,
									cashbackValue: 0,
									cashbackType: 'PERCENTAGE',
									variantId: 17170,
									parentProductName:
										'Guided Tour of Vatican Museums & Sistine Chapel',
									variantName: 'English Guided Tour',
									productId: 9379,
									ticketDeliveryInfo: null,
									confirmedTicketInfo: null,
									variantInfo:
										'- Skip-the-line entrance to the Vatican Museums\r\n- Entrance to the Sistine Chapel\r\n- Expert English-speaking local guide\r\n- Audio equipment to hear the guide clearly \r\n- Group size of 25 or less',
									language: 'EN',
									boosterTags: [],
									primaryVariantName: '',
									userFields: [],
									additionalProperties: [],
									vendorsMeetingLocation: {},
								},
							],
						},
						inventoryMap: {
							'2023-09-25': {
								'17000': [
									{
										startDate: '2023-06-28',
										startTime: '14:00:00',
										tourId: 17000,
										endTime: '16:30:00',
										priceProfile: {
											priceProfileType: 'PER_PERSON',
											persons: [
												{
													type: 'ADULT',
													retailPrice: 78,
													listingPrice: 78,
													discount: 0,
												},
												{
													type: 'CHILD',
													retailPrice: 67,
													listingPrice: 67,
													discount: 0,
												},
												{
													type: 'INFANT',
													retailPrice: 0,
													listingPrice: 0,
													discount: 0,
												},
											],
											groups: [],
											people: 0,
										},
										paxAvailability: [
											{
												remaining: 97,
												availability: 'LIMITED',
												paxTypes: [
													'ADULT',
													'CHILD',
													'INFANT',
												],
											},
										],
										paxValidation: {
											ADULT: {
												displayName: 'Adult',
												description: '',
												minPax: 0,
												maxPax: 10,
												ageFrom: 19,
												ageTo: null,
											},
											CHILD: {
												displayName: 'Child',
												description: '',
												minPax: 0,
												maxPax: 10,
												ageFrom: 6,
												ageTo: 18,
											},
											INFANT: {
												displayName: 'Infant',
												description: '',
												minPax: 0,
												maxPax: 10,
												ageFrom: 0,
												ageTo: 5,
											},
										},
									},
								],
							},
						},
					},
				},
			},
		};
		const mockedPricing =
			mockedInitialState.pricingStore.byProductId['9379'];
		const inventoryData = getCalendarInventories(
			mockedInitialState,
			'9379',
		);
		const selectedDate = mockedInitialState.bookings['9379'].selectedDate;
		const selectedVariantId =
			mockedInitialState.bookings['9379'].selectedVariantId;
		const params = { id: '9379' };
		const onClosestAvailableClick = jest.fn();
		const toggleAutoScrollTimeEl = jest.fn();
		const setBookingVariant = jest.fn();
		const setBookingTour = jest.fn();
		const setBookingSlot = jest.fn();
		const changeBookingDate = jest.fn();
		const setBookingTime = jest.fn();
		renderWithEnv(
			<VariantCardList
				id='9379'
				onClosestAvailableClick={onClosestAvailableClick}
				toggleAutoScrollTimeEl={toggleAutoScrollTimeEl}
				isOpenDated={false}
				pricing={mockedPricing}
				params={params}
				onVariantChange={setBookingVariant}
				onTourClick={setBookingTour}
				onSlotSelect={setBookingSlot}
				setClosestAvailableDate={changeBookingDate}
				setBookingTime={setBookingTime}
				selectedDate={selectedDate}
				selectedVariantId={selectedVariantId}
				inventoryData={inventoryData}
			/>,
			{ initialState: mockedInitialState },
		);
		expect(screen.getByText('NEXT')).toBeInTheDocument();
	});

	it('Ordering of variants should adhere to the variant sorting logic', () => {
		const mockedPricing =
			initialStateForSelect.pricingStore.byProductId['9379'];
		const inventoryData = getCalendarInventories(
			initialStateForSelect,
			'9379',
		);
		const selectedDate =
			initialStateForSelect.bookings['9379'].selectedDate;
		const selectedVariantId =
			initialStateForSelect.bookings['9379'].selectedVariantId;
		const params = { id: '9379' };
		const onClosestAvailableClick = jest.fn();
		const toggleAutoScrollTimeEl = jest.fn();
		const setBookingVariant = jest.fn();
		const setBookingTour = jest.fn();
		const setBookingSlot = jest.fn();
		const changeBookingDate = jest.fn();
		const setBookingTime = jest.fn();
		renderWithEnv(
			<VariantCardList
				id='9379'
				onClosestAvailableClick={onClosestAvailableClick}
				toggleAutoScrollTimeEl={toggleAutoScrollTimeEl}
				isOpenDated={false}
				pricing={mockedPricing}
				params={params}
				onVariantChange={setBookingVariant}
				onTourClick={setBookingTour}
				onSlotSelect={setBookingSlot}
				setClosestAvailableDate={changeBookingDate}
				setBookingTime={setBookingTime}
				selectedDate={selectedDate}
				selectedVariantId={selectedVariantId}
				inventoryData={inventoryData}
			/>,
			{ initialState: initialStateForSelect },
		);
		const portugueseGuidedTour = screen.getByText('Portuguese Guided Tour');
		const englishGuidedTour = screen.getByText('English Guided Tour');
		const spanishGuidedTour = screen.getByText('Spanish Guided Tour');
		const germanGuidedTour = screen.getByText('German Guided Tour');
		const italianGuidedTour = screen.getByText('Italian Guided tour');

		const frenchGuidedTour = screen.getByText('French Guided Tour');
		const romanianGuidedTour = screen.getByText('Romanian Guided Tour');
		const polishGuidedTour = screen.getByText('Polish Guided Tour');

		// https://developer.mozilla.org/en-US/docs/Web/API/Node/compareDocumentPosition
		// 4 represent el is postioned before - 2 positioned after
		expect(
			englishGuidedTour.compareDocumentPosition(spanishGuidedTour),
		).toBe(4);
		expect(
			spanishGuidedTour.compareDocumentPosition(portugueseGuidedTour),
		).toBe(4);
		expect(
			portugueseGuidedTour.compareDocumentPosition(germanGuidedTour),
		).toBe(4);
		expect(
			germanGuidedTour.compareDocumentPosition(italianGuidedTour),
		).toBe(4);
		expect(
			italianGuidedTour.compareDocumentPosition(frenchGuidedTour),
		).toBe(4);
		expect(
			frenchGuidedTour.compareDocumentPosition(romanianGuidedTour),
		).toBe(4);
		expect(
			romanianGuidedTour.compareDocumentPosition(polishGuidedTour),
		).toBe(4);
	});
});
