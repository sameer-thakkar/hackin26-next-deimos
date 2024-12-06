import { renderHookWithEnv } from 'Tests/helper';

import { initialStateForGuidedTour } from 'Constants/mocks/tourFilterState';

import { useVariantOrdering } from './useVariantOrdering';

describe('hook > useVariantOrdering', () => {
	it('should handle empty pricing data', () => {
		const emptyState = {
			...initialStateForGuidedTour,
			pricingStore: {
				byProductId: {
					'9179': {
						...initialStateForGuidedTour,
						inventoryMap: {},
						tourMap: {},
					},
				},
			},
		};

		const { result } = renderHookWithEnv(
			useVariantOrdering,
			{
				tgid: '9179',
			},
			{
				initialState: emptyState,
			},
		);

		const { sortedVariantList } = result.current;
		expect(sortedVariantList).toHaveLength(0);
	});

	it('should sort variants by price when no language filter is applied', () => {
		const { result } = renderHookWithEnv(
			useVariantOrdering,
			{
				tgid: '9179',
				sortByLanguage: false,
			},
			{
				initialState: initialStateForGuidedTour,
			},
		);

		const { sortedVariantList } = result.current;
		expect(sortedVariantList).toHaveLength(7);
		expect(sortedVariantList[0].tourId).toBe('17853'); // Lower price tour should be first
		expect(sortedVariantList[1].tourId).toBe('58344');
		expect(sortedVariantList[2].tourId).toBe('17854');
		expect(sortedVariantList[3].tourId).toBe('16558');
		expect(sortedVariantList[4].tourId).toBe('24896');
		expect(sortedVariantList[5].tourId).toBe('17558');
		expect(sortedVariantList[6].tourId).toBe('24895');
	});

	it('should prioritize selected language when language filter is applied', () => {
		const { result } = renderHookWithEnv(
			useVariantOrdering,
			{
				tgid: '9179',
				sortByLanguage: true,
				selectedFilter: 'EN',
			},
			{
				initialState: initialStateForGuidedTour,
			},
		);

		const { sortedVariantList } = result.current;
		expect(sortedVariantList).toHaveLength(7);
		expect(sortedVariantList[0].tourId).toBe('16558'); // English guided tours should be first
		expect(sortedVariantList[1].tourId).toBe('17558');
		expect(sortedVariantList[2].tourId).toBe('17853');
		expect(sortedVariantList[3].tourId).toBe('58344');
		expect(sortedVariantList[4].tourId).toBe('17854');
		expect(sortedVariantList[5].tourId).toBe('24896');
		expect(sortedVariantList[6].tourId).toBe('24895');
	});

	it('should filter variants by additional property when specified', () => {
		const { result } = renderHookWithEnv(
			useVariantOrdering,
			{
				tgid: '9179',
				filterSelectedAdditionalProperty: true,
				selectedFilter: 'EN',
			},
			{
				initialState: initialStateForGuidedTour,
			},
		);

		const { sortedVariantList } = result.current;
		expect(sortedVariantList).toHaveLength(2);
		expect(sortedVariantList[0].tourId).toBe('16558'); // Only English tour should be present
		expect(sortedVariantList[1].tourId).toBe('17558');
	});

	it('should filter unique filter list', () => {
		const { result } = renderHookWithEnv(
			useVariantOrdering,
			{
				tgid: '9179',
				filterAdditionalProperty: 'LANGUAGE_CODE',
			},
			{
				initialState: initialStateForGuidedTour,
			},
		);

		const { sortedVariantList } = result.current;
		expect(sortedVariantList).toHaveLength(6);
	});
});
