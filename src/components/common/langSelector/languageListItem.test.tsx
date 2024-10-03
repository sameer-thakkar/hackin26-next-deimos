import { screen } from '@testing-library/react';
import { debug } from 'jest-preview';
import { renderWithEnv } from 'Tests/helper';

import {
	availableVariantObject,
	intialStateForGuidedTour,
	soldOutVariantObject,
	unavailableVariantObject,
} from 'Constants/mocks/tourFilterState';

import { LanguageListItem } from './languageListItem';

describe('language list item', () => {
	const handleNonAvailableTour = jest.fn();
	const onTourSelect = jest.fn();
	it('should render language list default item', () => {
		renderWithEnv(
			<LanguageListItem
				currency={
					intialStateForGuidedTour.pricingStore.byProductId['9179']
						.currency
				}
				tourObj={availableVariantObject}
				handleNonAvailableTour={handleNonAvailableTour}
				onTourSelect={onTourSelect}
				showBorder
				id='9179'
				isSelected={false}
				filterLanguage='EN'
			/>,
			{
				initialState: intialStateForGuidedTour,
			},
		);
		expect(screen.getByText('from')).toBeInTheDocument();
		expect(screen.getByText('€84.90')).toBeInTheDocument();
	});
	it('should render language list selected item', () => {
		renderWithEnv(
			<LanguageListItem
				currency={
					intialStateForGuidedTour.pricingStore.byProductId['9179']
						.currency
				}
				tourObj={availableVariantObject}
				handleNonAvailableTour={handleNonAvailableTour}
				onTourSelect={onTourSelect}
				showBorder
				id='9179'
				isSelected
				filterLanguage='EN'
			/>,
			{
				initialState: intialStateForGuidedTour,
			},
		);
		expect(screen.getByText('from')).toBeInTheDocument();
		expect(screen.getByText('€84.90')).toBeInTheDocument();
	});
	it('should render language list unavailable item', () => {
		renderWithEnv(
			<LanguageListItem
				currency={
					intialStateForGuidedTour.pricingStore.byProductId['9179']
						.currency
				}
				tourObj={unavailableVariantObject}
				handleNonAvailableTour={handleNonAvailableTour}
				onTourSelect={onTourSelect}
				showBorder
				id='9179'
				isSelected={false}
				filterLanguage='EN'
			/>,
			{
				initialState: intialStateForGuidedTour,
			},
		);
		expect(
			screen.getByText('Next available on 21st Sep'),
		).toBeInTheDocument();
		expect(screen.getByText('€79')).toBeInTheDocument();
	});
	it('should render language list sold out item', () => {
		renderWithEnv(
			<LanguageListItem
				currency={
					intialStateForGuidedTour.pricingStore.byProductId['9179']
						.currency
				}
				tourObj={soldOutVariantObject}
				handleNonAvailableTour={handleNonAvailableTour}
				onTourSelect={onTourSelect}
				showBorder
				id='9179'
				isSelected={false}
				filterLanguage='EN'
			/>,
			{
				initialState: intialStateForGuidedTour,
			},
		);
		expect(screen.getByText('Sold out')).toBeInTheDocument();
	});
});
