import { screen } from '@testing-library/react';
import { renderWithEnv } from 'Tests/helper';

import { Dropdown } from '@headout/eevee';

import {
	availableVariantObject,
	initialStateForGuidedTour,
	soldOutVariantObject,
	unavailableVariantObject,
} from 'Constants/mocks/tourFilterState';

import { FilterListItem } from './filterListItem';

describe('language list item', () => {
	const handleNonAvailableTour = jest.fn();
	const onTourSelect = jest.fn();
	it('should render language list default item', () => {
		renderWithEnv(
			<Dropdown.Root defaultOpen={true}>
				<Dropdown.Content>
					<FilterListItem
						currency={
							initialStateForGuidedTour.pricingStore.byProductId[
								'9179'
							].currency
						}
						tourObj={availableVariantObject}
						handleNonAvailableTour={handleNonAvailableTour}
						onTourSelect={onTourSelect}
						showBorder
						id='9179'
						isSelected={false}
						filterValue='EN'
					/>
				</Dropdown.Content>
			</Dropdown.Root>,
			{
				initialState: initialStateForGuidedTour,
			},
		);
		expect(screen.getByText('from')).toBeInTheDocument();
		expect(screen.getByText('€84.90')).toBeInTheDocument();
	});
	it('should render language list selected item', () => {
		renderWithEnv(
			<Dropdown.Root defaultOpen={true}>
				<Dropdown.Content>
					<FilterListItem
						currency={
							initialStateForGuidedTour.pricingStore.byProductId[
								'9179'
							].currency
						}
						tourObj={availableVariantObject}
						handleNonAvailableTour={handleNonAvailableTour}
						onTourSelect={onTourSelect}
						showBorder
						id='9179'
						isSelected
						filterValue='EN'
					/>
					,
				</Dropdown.Content>
			</Dropdown.Root>,
			{
				initialState: initialStateForGuidedTour,
			},
		);
		expect(screen.getByText('from')).toBeInTheDocument();
		expect(screen.getByText('€84.90')).toBeInTheDocument();
	});
	it('should render language list unavailable item', () => {
		renderWithEnv(
			<Dropdown.Root defaultOpen={true}>
				<Dropdown.Content>
					<FilterListItem
						currency={
							initialStateForGuidedTour.pricingStore.byProductId[
								'9179'
							].currency
						}
						tourObj={unavailableVariantObject}
						handleNonAvailableTour={handleNonAvailableTour}
						onTourSelect={onTourSelect}
						showBorder
						id='9179'
						isSelected={false}
						filterValue='EN'
					/>
					,
				</Dropdown.Content>
			</Dropdown.Root>,

			{
				initialState: initialStateForGuidedTour,
			},
		);
		expect(
			screen.getByText('Next available on September 21'),
		).toBeInTheDocument();
		expect(screen.getByText('€79')).toBeInTheDocument();
	});
	it('should render language list sold out item', () => {
		renderWithEnv(
			<Dropdown.Root defaultOpen={true}>
				<Dropdown.Content>
					<FilterListItem
						currency={
							initialStateForGuidedTour.pricingStore.byProductId[
								'9179'
							].currency
						}
						tourObj={soldOutVariantObject}
						handleNonAvailableTour={handleNonAvailableTour}
						onTourSelect={onTourSelect}
						showBorder
						id='9179'
						isSelected={false}
						filterValue='EN'
					/>
				</Dropdown.Content>
			</Dropdown.Root>,

			{
				initialState: initialStateForGuidedTour,
			},
		);
		expect(screen.getByText('Sold out')).toBeInTheDocument();
	});
});
