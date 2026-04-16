import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithEnv } from 'Tests/helper';

import { ComboVariantCard } from './comboVariantCard';

const mockListingPrice = {
	finalPrice: 100,
	originalPrice: 120,
	currencyCode: 'USD',
	bestDiscount: 17,
};

const defaultProps = {
	variantId: 'variant-1',
	handleClick: jest.fn(),
	name: 'Spanish Guided Tour',
	desc: 'A guided tour in Spanish',
	desktopCardWidth: 15.5,
	cardMargin: 1.5,
	selected: false,
	listingPrice: mockListingPrice,
	index: 0,
};

describe('ComboVariantCard', () => {
	beforeEach(() => {
		jest.clearAllMocks();
	});

	it('should render the variant card with name and description', () => {
		renderWithEnv(<ComboVariantCard {...defaultProps} />);

		expect(screen.getByText('Spanish Guided Tour')).toBeInTheDocument();
		expect(
			screen.getByText('A guided tour in Spanish'),
		).toBeInTheDocument();
	});

	it('should render correct qa markers', () => {
		renderWithEnv(<ComboVariantCard {...defaultProps} index={2} />);

		expect(
			document.querySelector('[data-qa-marker="tour-variant-card-3"]'),
		).toBeInTheDocument();
		expect(
			document.querySelector('[data-qa-marker="tour-variant-name-3"]'),
		).toBeInTheDocument();
	});

	it('should call handleClick with variantId on click', async () => {
		renderWithEnv(<ComboVariantCard {...defaultProps} />);

		const card = document.querySelector(
			'[data-qa-marker="tour-variant-card-1"]',
		);
		await userEvent.click(card!);

		expect(defaultProps.handleClick).toHaveBeenCalledWith('variant-1');
	});

	it('should show Select button when not selected', () => {
		renderWithEnv(<ComboVariantCard {...defaultProps} selected={false} />);

		expect(screen.getByText('Select')).toBeInTheDocument();
	});

	it('should show Selected button when selected', () => {
		renderWithEnv(<ComboVariantCard {...defaultProps} selected={true} />);

		expect(screen.getByText('Selected')).toBeInTheDocument();
	});
});
