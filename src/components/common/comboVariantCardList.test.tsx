import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithEnv } from 'Tests/helper';

import ComboVariantCardList from './comboVariantCardList';

const mockVariants = [
	{
		id: 'v1',
		name: 'Standard Tour',
		variantInfo: 'Basic guided tour',
		listingPrice: {
			finalPrice: 50,
			originalPrice: 60,
			currencyCode: 'USD',
			bestDiscount: 17,
		},
	},
	{
		id: 'v2',
		name: 'Premium Tour',
		variantInfo: 'Premium experience',
		listingPrice: {
			finalPrice: 80,
			originalPrice: 100,
			currencyCode: 'USD',
			bestDiscount: 20,
		},
	},
];

describe('ComboVariantCardList', () => {
	it('should render variant cards for all available variants', () => {
		renderWithEnv(
			<ComboVariantCardList
				variants={mockVariants}
				selectVariant={jest.fn()}
			/>,
		);

		expect(screen.getByText('Standard Tour')).toBeInTheDocument();
		expect(screen.getByText('Premium Tour')).toBeInTheDocument();
	});

	it('should filter out variants without listingPrice', () => {
		const variants = [
			...mockVariants,
			{
				id: 'v3',
				name: 'Hidden Tour',
				variantInfo: '',
				listingPrice: null,
			},
		];

		renderWithEnv(
			<ComboVariantCardList
				variants={variants}
				selectVariant={jest.fn()}
			/>,
		);

		expect(screen.getByText('Standard Tour')).toBeInTheDocument();
		expect(screen.queryByText('Hidden Tour')).not.toBeInTheDocument();
	});

	it('should call selectVariant when a card is clicked', async () => {
		const selectVariant = jest.fn();

		renderWithEnv(
			<ComboVariantCardList
				variants={mockVariants}
				selectVariant={selectVariant}
			/>,
		);

		const card = document.querySelector(
			'[data-qa-marker="tour-variant-card-1"]',
		);
		expect(card).not.toBeNull();
		await userEvent.click(card as Element);

		expect(selectVariant).toHaveBeenCalledWith('v1');
	});

	it('should highlight the selected variant', () => {
		renderWithEnv(
			<ComboVariantCardList
				variants={mockVariants}
				selectVariant={jest.fn()}
				selectedVariantId='v1'
			/>,
		);

		expect(screen.getByText('Selected')).toBeInTheDocument();
		expect(screen.getByText('Select')).toBeInTheDocument();
	});

	it('should call onReady when mounted', () => {
		const onReady = jest.fn();

		renderWithEnv(
			<ComboVariantCardList
				variants={mockVariants}
				selectVariant={jest.fn()}
				onReady={onReady}
			/>,
		);

		expect(onReady).toHaveBeenCalled();
	});

	it('should sort variants by finalPrice ascending', () => {
		const variants = [
			{
				id: 'expensive',
				name: 'Expensive Tour',
				variantInfo: '',
				listingPrice: {
					finalPrice: 200,
					originalPrice: 200,
					currencyCode: 'USD',
				},
			},
			{
				id: 'cheap',
				name: 'Cheap Tour',
				variantInfo: '',
				listingPrice: {
					finalPrice: 10,
					originalPrice: 10,
					currencyCode: 'USD',
				},
			},
		];

		renderWithEnv(
			<ComboVariantCardList
				variants={variants}
				selectVariant={jest.fn()}
			/>,
		);

		const cards = document.querySelectorAll(
			'[data-qa-marker^="tour-variant-card-"]',
		);
		expect(cards).toHaveLength(2);
		// First card should be the cheaper one
		expect(
			cards[0].querySelector('[data-qa-marker="tour-variant-name-1"]')
				?.textContent,
		).toBe('Cheap Tour');
	});
});
