import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
// @ts-expect-error TS(7016): Could not find a declaration file for module 'loda... Remove this comment to see the full error message
import cloneDeep from 'lodash.clonedeep';
import * as store from 'store';
import { renderWithUtil } from 'Tests/helper';

import { initialStateForSelectMultiDate } from 'Constants/mocks/booking';

import TourWrapperSection from './tourWrapper';

describe('TourWrapperSection', () => {
	it('should render the component succcessfully when more than 1', async () => {
		(store as any).get.mockReturnValue(null);

		const onClosestAvailableClick = jest.fn();
		const onTourItemClick = jest.fn();
		renderWithUtil(
			<TourWrapperSection
				// @ts-expect-error TS(2322): Type '{ id: string | undefined; onClosestAvailable... Remove this comment to see the full error message
				id='9379'
				onClosestAvailableClick={onClosestAvailableClick}
				onTourItemClick={onTourItemClick}
				isOpenDated={false}
			/>,
			{ initialState: initialStateForSelectMultiDate },
		);

		const portugueseGuidedTour = screen.getByText('Portuguese Guided Tour');
		const englishGuidedTour = screen.getByText('English Guided Tour');
		const spanishGuidedTour = screen.getByText('Spanish Guided Tour');
		const germanGuidedTour = screen.getByText('German Guided Tour');
		const italianGuidedTour = screen.getByText('Italian Guided tour');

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

		// https://developer.mozilla.org/en-US/docs/Web/API/Node/compareDocumentPosition
		// 4 represent el is postioned before - 2 positioned after
		expect(
			englishGuidedTour.compareDocumentPosition(spanishGuidedTour),
		).toBe(4);
		expect(
			spanishGuidedTour.compareDocumentPosition(germanGuidedTour),
		).toBe(4);
		expect(
			germanGuidedTour.compareDocumentPosition(italianGuidedTour),
		).toBe(4);
		expect(
			italianGuidedTour.compareDocumentPosition(frenchGuidedTour),
		).toBe(4);
		expect(
			frenchGuidedTour.compareDocumentPosition(portugueseGuidedTour),
		).toBe(4);
		expect(
			portugueseGuidedTour.compareDocumentPosition(romanianGuidedTour),
		).toBe(4);
		expect(
			romanianGuidedTour.compareDocumentPosition(polishGuidedTour),
		).toBe(4);

		const selectTourItem = screen.getAllByLabelText('Select')[0];

		await userEvent.click(selectTourItem);

		expect(onTourItemClick).toBeCalledTimes(1);

		const nextAvailableTour = screen.getByText(
			'Next available on 26th Sep',
		);

		await userEvent.click(nextAvailableTour);

		expect(onClosestAvailableClick).toBeCalledTimes(1);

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
	});

	it('should not render the scrollable component', () => {
		(store as any).get.mockReturnValue(null);

		const onClosestAvailableClick = jest.fn();
		const onTourItemClick = jest.fn();
		renderWithUtil(
			<TourWrapperSection
				// @ts-expect-error TS(2322): Type '{ id: string | undefined; onClosestAvailable... Remove this comment to see the full error message
				id='9379'
				onClosestAvailableClick={onClosestAvailableClick}
				onTourItemClick={onTourItemClick}
				isOpenDated={false}
			/>,
			{
				initialState: {
					...initialStateForSelectMultiDate,
					bookings: {
						...initialStateForSelectMultiDate.bookings,
						'9379': {
							...initialStateForSelectMultiDate.bookings['9379'],
							selectedDate: null,
						},
					},
				},
			},
		);

		expect(screen.getByText('Select date and time')).toBeInTheDocument();
		expect(
			screen.queryByText('Portuguese Guided Tour'),
		).not.toBeInTheDocument();
	});

	it('should render next if only one tour is available', () => {
		(store as any).get.mockReturnValue(null);

		const onClosestAvailableClick = jest.fn();
		const onTourItemClick = jest.fn();
		renderWithUtil(
			<TourWrapperSection
				// @ts-expect-error TS(2322): Type '{ id: string | undefined; onClosestAvailable... Remove this comment to see the full error message
				id='9379'
				onClosestAvailableClick={onClosestAvailableClick}
				onTourItemClick={onTourItemClick}
				isOpenDated={false}
			/>,
			{
				initialState: {
					...initialStateForSelectMultiDate,
					pricingStore: {
						...initialStateForSelectMultiDate.pricingStore,
						byProductId: {
							...initialStateForSelectMultiDate.pricingStore
								.byProductId,
							'9379': {
								...initialStateForSelectMultiDate.pricingStore
									.byProductId['9379'],
								tourMap: [],
								inventoryMap: {
									'2023-09-25': {
										'17000': [
											{
												startDate: '2023-06-28',
												startTime: '14:00:00',
												tourId: 17000,
												endTime: '16:30:00',
												priceProfile: {
													priceProfileType:
														'PER_PERSON',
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
				},
			},
		);

		expect(screen.getByText('NEXT')).toBeInTheDocument();
	});
	it('Tour Ordering should be in the order of avialability, price, startTime', () => {
		const onClosestAvailableClick = jest.fn();
		const onTourItemClick = jest.fn();
		const initialState = cloneDeep(initialStateForSelectMultiDate);
		initialState.bookings['9379'].tourOrdering = [];
		renderWithUtil(
			<TourWrapperSection
				// @ts-expect-error TS(2322): Type '{ id: string | undefined; onClosestAvailable... Remove this comment to see the full error message
				id='9379'
				onClosestAvailableClick={onClosestAvailableClick}
				onTourItemClick={onTourItemClick}
				isOpenDated={false}
			/>,
			{ initialState },
		);
		const portugueseGuidedTour = screen.getByText('Portuguese Guided Tour');
		const englishGuidedTour = screen.getByText('English Guided Tour');
		const spanishGuidedTour = screen.getByText('Spanish Guided Tour');
		const germanGuidedTour = screen.getByText('German Guided Tour');
		const italianGuidedTour = screen.getByText('Italian Guided tour');

		const frenchGuidedTour = screen.getByText('French Guided Tour');
		const romanianGuidedTour = screen.getByText('Romanian Guided Tour');
		const polishGuidedTour = screen.getByText('Polish Guided Tour');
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
