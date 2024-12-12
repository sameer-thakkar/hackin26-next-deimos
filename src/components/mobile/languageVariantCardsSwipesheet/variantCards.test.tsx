import { screen } from '@testing-library/react';
import { debug } from 'jest-preview';
import { renderWithEnv } from 'Tests/helper';

import {
	availableVariantObject,
	initialStateForGuidedTour,
	soldOutVariantObject,
	unavailableVariantObject,
} from 'Constants/mocks/tourFilterState';

import type { VariantCardProps } from './interface';
import { Tour } from './interface';
import { VariantCard } from './variantCards';

describe('language list item', () => {
	const onClosestAvailableClick = jest.fn();
	const getProps: (tour: any) => VariantCardProps = (tour: any) => {
		return {
			currency:
				initialStateForGuidedTour.pricingStore.byProductId['9179']
					.currency,
			onClosestAvailableClick: onClosestAvailableClick,
			isOpenDated: false,
			langSelected: 'EN',
			tgid: '9179',
			...tour,
		} as any;
	};
	it('should render language list default item', () => {
		renderWithEnv(<VariantCard {...getProps(availableVariantObject)} />, {
			initialState: initialStateForGuidedTour,
		});
		expect(screen.getByText('from')).toBeInTheDocument();
		expect(screen.getByText('€84.90')).toBeInTheDocument();
	});
	it('should render language list selected item', () => {
		renderWithEnv(<VariantCard {...getProps(availableVariantObject)} />, {
			initialState: initialStateForGuidedTour,
		});
		expect(screen.getByText('from')).toBeInTheDocument();
		expect(screen.getByText('€84.90')).toBeInTheDocument();
	});
	it('should render language list unavailable item', () => {
		renderWithEnv(<VariantCard {...getProps(unavailableVariantObject)} />, {
			initialState: initialStateForGuidedTour,
		});
		expect(
			screen.getByText('Next available on 21st Sep'),
		).toBeInTheDocument();
		expect(screen.getByText('€79')).toBeInTheDocument();
	});
	it('should render language list sold out item', () => {
		renderWithEnv(<VariantCard {...getProps(soldOutVariantObject)} />, {
			initialState: initialStateForGuidedTour,
		});
		expect(screen.getByText('Sold out')).toBeInTheDocument();
	});
});
