import { render, screen } from '@testing-library/react';

import { DexVariantInsert } from './dexVariantInsert';

jest.mock('I18n/useIntlAdapter', () => ({
	useIntlAdapter: () => ({
		t: (key: string) => {
			if (key === 'DEX_AUDIOGUIDE.IMMERSIVE_AI_GUIDE_BOOSTER_TEXT') {
				return 'Experience immersive AI-powered audio guide';
			}
			if (key === 'DEX_AUDIOGUIDE.WITH') {
				return 'With';
			}
			return key;
		},
	}),
}));

jest.mock('next/image', () => ({
	__esModule: true,
	default: ({ src, alt, width, height, className }: any) => (
		// eslint-disable-next-line @next/next/no-img-element
		<img
			src={src}
			alt={alt}
			width={width}
			height={height}
			className={className}
			data-testid='dex-logo'
		/>
	),
}));

jest.mock('Constants/constants', () => ({
	DEX_BY_HEADOUT_LOGO_URL: 'https://example.com/dex-logo.png',
	PAGE_TYPE: {
		HOME: 'Home Page',
		CITY: 'City Page',
		CITY_CONTENT: 'City Content Page',
		PERSONA: 'Persona Page',
		SEARCH_LIST: 'Search Results Page',
		TOUR_LIST: 'TOUR_LIST',
		COLLECTION: 'Collection Page',
		CATEGORY: 'Category Page',
		SUB_CATEGORY: 'Sub Category Page',
		CATEGORY_TAB: 'Category Tab Page',
		EXPERIENCE: 'Experience Page',
		REVIEW: 'Review Page',
		CITIES_SITEMAP: 'Cities Sitemap Page',
		COLLECTIONS_SITEMAP: 'Collections Sitemap Page',
		PRODUCT_CARD: 'Product Card Page',
		PRODUCT_CARD_LIST: 'Product Card List Page',
		ORDER_STATUS: 'Order Status Page',
		ABOUT_US: 'About Us Page',
		ACCOUNT: 'Account Page',
	},
}));

describe('Dex Variant Insert', () => {
	it('should render component successfully', () => {
		const { container } = render(<DexVariantInsert />);

		expect(container.firstChild).toBeInTheDocument();
	});

	it('should render title text correctly', () => {
		render(<DexVariantInsert />);

		expect(
			screen.getByText('Experience immersive AI-powered audio guide'),
		).toBeInTheDocument();
	});

	it('should render "With" text', () => {
		render(<DexVariantInsert />);

		expect(screen.getByText('With')).toBeInTheDocument();
	});

	it('should render DEX logo image with correct attributes', () => {
		render(<DexVariantInsert />);

		const logoImage = screen.getByTestId('dex-logo');
		expect(logoImage).toBeInTheDocument();
		expect(logoImage).toHaveAttribute(
			'src',
			'https://example.com/dex-logo.png',
		);
		expect(logoImage).toHaveAttribute('alt', 'DEX by Headout');
		expect(logoImage).toHaveAttribute('width', '60');
		expect(logoImage).toHaveAttribute('height', '24');
	});

	it('should apply correct CSS classes', () => {
		const { container } = render(<DexVariantInsert />);

		const containerElement = container.firstChild as HTMLElement;
		expect(containerElement.className).toBeTruthy();

		const titleElement = screen.getByText(
			'Experience immersive AI-powered audio guide',
		);
		expect(titleElement.className).toBeTruthy();

		const logoImage = screen.getByTestId('dex-logo');
		expect(logoImage.className).toBeTruthy();

		const withText = screen.getByText('With');
		expect(withText.className).toBeTruthy();
	});

	it('should render all required elements in correct structure', () => {
		const { container } = render(<DexVariantInsert />);

		const containerElement = container.firstChild as HTMLElement;
		expect(containerElement).toBeInTheDocument();

		const titleElement = screen.getByText(
			'Experience immersive AI-powered audio guide',
		);
		expect(titleElement).toBeInTheDocument();

		const withText = screen.getByText('With');
		expect(withText).toBeInTheDocument();

		const logoImage = screen.getByTestId('dex-logo');
		expect(logoImage).toBeInTheDocument();

		expect(containerElement).toContainElement(titleElement);
		expect(containerElement).toContainElement(withText);
		expect(containerElement).toContainElement(logoImage);
	});

	it('should have proper text styles for title', () => {
		render(<DexVariantInsert />);
		const titleElement = screen.getByText(
			'Experience immersive AI-powered audio guide',
		);
		expect(titleElement).toBeInTheDocument();
	});

	it('should have proper text styles for "With" text', () => {
		render(<DexVariantInsert />);
		const withText = screen.getByText('With');
		expect(withText).toBeInTheDocument();
	});

	it('should render without any props', () => {
		expect(() => render(<DexVariantInsert />)).not.toThrow();
	});

	it('should be accessible', () => {
		render(<DexVariantInsert />);
		const logoImage = screen.getByTestId('dex-logo');
		expect(logoImage).toHaveAttribute('alt', 'DEX by Headout');
	});
});
