import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { DexVoucherPageInsert } from './dexVoucherPageInsert';

const mockTrackEvent = jest.fn();
jest.mock('Utils/analytics', () => ({
	trackEvent: (args: unknown) => mockTrackEvent(args),
}));

jest.mock('react-redux', () => ({
	useSelector: jest.fn(() => 'en'),
}));

jest.mock('Utils/stateUtils', () => ({
	getCurrentLanguageCode: jest.fn(() => 'en'),
}));

jest.mock('next/image', () => ({
	__esModule: true,
	default: ({ src, alt, width, height }: any) => (
		// eslint-disable-next-line @next/next/no-img-element
		<img
			src={src}
			alt={alt}
			width={width}
			height={height}
			data-testid={`image-${alt}`}
		/>
	),
}));

jest.mock('@headout/onix/web/ui/stroke/Copy', () => ({
	__esModule: true,
	default: () => <div data-testid='copy-icon'>Copy Icon</div>,
}));

jest.mock('@headout/onix/web/ui/stroke/Share', () => ({
	__esModule: true,
	default: () => <div data-testid='share-icon'>Share Icon</div>,
}));

jest.mock('./octagonImage', () => ({
	OctagonImage: ({ url, width, height, borderWidth }: any) => (
		<div
			data-testid='octagon-image'
			data-url={url}
			data-width={width}
			data-height={height}
			data-border-width={borderWidth}
		>
			Octagon Image
		</div>
	),
}));

jest.mock('Utils/dexUtils', () => ({
	DEX_REDEMPTION_INSTRUCTIONS: [
		{
			id: 'english-only',
			label: 'English only',
			icon: 'https://example.com/english.png',
		},
		{
			id: 'iphone-required',
			label: 'iPhone exclusive',
			icon: 'https://example.com/iphone.png',
		},
		{
			id: 'bring-headphones',
			label: 'Bring headphones',
			icon: 'https://example.com/headphones.png',
		},
	],
	generateDexShareMessage: jest.fn(
		(venueTitle: string, dexUrl: string, redemptionCode: string) =>
			`Share message for ${venueTitle} with ${dexUrl} and ${redemptionCode}`,
	),
	HEADPHONE_IMAGE: 'https://example.com/headphone.png',
}));

jest.mock('Constants/strings', () => ({
	strings: {
		formatString: jest.fn((template: string, ...args: string[]) => {
			return args.reduce((str, arg) => str.replace('{0}', arg), template);
		}),
		DEX_AUDIOGUIDE: {
			SUBTITLE: 'DEX Audio Guide',
			TITLE: 'Immersive Audio Tour of {0}',
			DOWNLOAD_DEX:
				'Download the DEX app to experience immersive audio tours',
			INVITE_CODE: 'Invite code: {0}',
			COPIED: 'Copied!',
			ENTER_CODE: 'Enter this code in the DEX app',
		},
	},
}));

jest.mock('Constants/constants', () => ({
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

const mockDexRedemptionDetail = {
	eligible: true,
	redemptionCode: 'DEX123',
	dexUrl: 'https://dex.example.com',
	expiryDate: '2024-12-31',
	venueId: 'venue-1',
	venueDetails: {
		venueId: 'venue-1',
		title: 'Test Venue',
		description: 'Test Description',
		shortDescription: 'Short Description',
		heroVideo: 'https://example.com/video.mp4',
		heroImage: 'https://example.com/hero.jpg',
		fullVideo: 'https://example.com/full-video.mp4',
		tagline: 'Test Tagline',
	},
};

const mockProps = {
	dexRedemptionDetail: mockDexRedemptionDetail,
};

describe('DexVoucherPageInsert', () => {
	const mockWriteText = jest.fn();
	const mockShare = jest.fn();
	const mockOpen = jest.fn();

	beforeEach(() => {
		jest.clearAllMocks();
		mockTrackEvent.mockClear();

		Object.defineProperty(navigator, 'clipboard', {
			value: { writeText: mockWriteText },
			writable: true,
			configurable: true,
		});

		Object.defineProperty(navigator, 'share', {
			value: mockShare,
			writable: true,
			configurable: true,
		});

		Object.defineProperty(window, 'open', {
			value: mockOpen,
			writable: true,
			configurable: true,
		});
	});

	it('should render component successfully when eligible', () => {
		const { container } = render(<DexVoucherPageInsert {...mockProps} />);

		expect(container.firstChild).toBeInTheDocument();
	});

	it('should return null when not eligible', () => {
		const props = {
			dexRedemptionDetail: {
				...mockDexRedemptionDetail,
				eligible: false,
			},
		};
		const { container } = render(<DexVoucherPageInsert {...props} />);

		expect(container.firstChild).toBeNull();
	});

	it('should return null when dexRedemptionDetail is null', () => {
		const props = { dexRedemptionDetail: null };
		const { container } = render(<DexVoucherPageInsert {...props} />);

		expect(container.firstChild).toBeNull();
	});

	it('should display correct title and subtitle', () => {
		render(<DexVoucherPageInsert {...mockProps} />);

		expect(screen.getByText('DEX Audio Guide')).toBeInTheDocument();
		expect(
			screen.getByText('Immersive Audio Tour of Test Venue'),
		).toBeInTheDocument();
		expect(
			screen.getByText(
				'Download the DEX app to experience immersive audio tours',
			),
		).toBeInTheDocument();
	});

	it('should display redemption code correctly', () => {
		render(<DexVoucherPageInsert {...mockProps} />);

		expect(screen.getByText('Invite code: DEX123')).toBeInTheDocument();
		expect(
			screen.getByText('Enter this code in the DEX app'),
		).toBeInTheDocument();
	});

	it('should render all redemption instruction icons', () => {
		render(<DexVoucherPageInsert {...mockProps} />);

		expect(screen.getByTestId('image-English only')).toBeInTheDocument();
		expect(
			screen.getByTestId('image-iPhone exclusive'),
		).toBeInTheDocument();
		expect(
			screen.getByTestId('image-Bring headphones'),
		).toBeInTheDocument();
	});

	it('should render redemption instruction labels', () => {
		render(<DexVoucherPageInsert {...mockProps} />);

		expect(screen.getByText('English only')).toBeInTheDocument();
		expect(screen.getByText('iPhone exclusive')).toBeInTheDocument();
		expect(screen.getByText('Bring headphones')).toBeInTheDocument();
	});

	it('should render OctagonImage with correct props', () => {
		render(<DexVoucherPageInsert {...mockProps} />);

		const octagonImage = screen.getByTestId('octagon-image');
		expect(octagonImage).toBeInTheDocument();
		expect(octagonImage).toHaveAttribute(
			'data-url',
			'https://example.com/hero.jpg',
		);
		expect(octagonImage).toHaveAttribute('data-width', '90');
		expect(octagonImage).toHaveAttribute('data-height', '90');
		expect(octagonImage).toHaveAttribute('data-border-width', '3.35');
	});

	it('should render headphone image', () => {
		render(<DexVoucherPageInsert {...mockProps} />);

		const headphoneImage = screen.getByTestId('image-Headphone');
		expect(headphoneImage).toBeInTheDocument();
		expect(headphoneImage).toHaveAttribute(
			'src',
			'https://example.com/headphone.png',
		);
		expect(headphoneImage).toHaveAttribute('width', '32');
		expect(headphoneImage).toHaveAttribute('height', '32');
	});

	it('should render action buttons', () => {
		render(<DexVoucherPageInsert {...mockProps} />);

		expect(screen.getByText('Download audioguide')).toBeInTheDocument();
		expect(screen.getByText('Share code')).toBeInTheDocument();
	});

	it('should handle copy functionality', async () => {
		render(<DexVoucherPageInsert {...mockProps} />);

		const copyButton = screen.getByRole('button', {
			name: /copy invite code/i,
		});
		fireEvent.click(copyButton);

		expect(mockWriteText).toHaveBeenCalledWith('DEX123');
	});

	it('should show copied state after copy', async () => {
		const user = userEvent.setup();
		render(<DexVoucherPageInsert {...mockProps} />);

		const copyButton = screen.getByRole('button', {
			name: /copy invite code/i,
		});
		await user.click(copyButton);

		await waitFor(() => {
			expect(screen.getByText('Copied!')).toBeInTheDocument();
		});
	});

	it('should handle download audioguide functionality', async () => {
		const user = userEvent.setup();
		render(<DexVoucherPageInsert {...mockProps} />);

		const downloadButton = screen.getByText('Download audioguide');
		await user.click(downloadButton);

		expect(mockOpen).toHaveBeenCalledWith(
			'https://dex.example.com',
			'_blank',
		);
	});

	it('should handle share functionality', async () => {
		const user = userEvent.setup();
		mockShare.mockResolvedValue(undefined);

		render(<DexVoucherPageInsert {...mockProps} />);

		const shareButton = screen.getByText('Share code');
		await user.click(shareButton);

		expect(mockShare).toHaveBeenCalledWith({
			title: 'Immersive Audio Tour of Test Venue',
			text: 'Share message for Test Venue with https://dex.example.com and DEX123',
		});
	});

	it('should not copy when already copied', async () => {
		render(<DexVoucherPageInsert {...mockProps} />);

		const copyButton = screen.getByRole('button', {
			name: /copy invite code/i,
		});
		fireEvent.click(copyButton);
		fireEvent.click(copyButton);

		expect(mockWriteText).toHaveBeenCalledTimes(1);
	});

	it('should not copy when not eligible', () => {
		const props = {
			dexRedemptionDetail: {
				...mockDexRedemptionDetail,
				eligible: false,
			},
		};
		render(<DexVoucherPageInsert {...props} />);

		expect(
			screen.queryByRole('button', { name: /copy invite code/i }),
		).not.toBeInTheDocument();
	});

	it('should not download when not eligible', () => {
		const props = {
			dexRedemptionDetail: {
				...mockDexRedemptionDetail,
				eligible: false,
			},
		};
		render(<DexVoucherPageInsert {...props} />);

		expect(
			screen.queryByText('Download audioguide'),
		).not.toBeInTheDocument();
	});

	it('should handle missing redemption code gracefully', () => {
		const props = {
			dexRedemptionDetail: {
				...mockDexRedemptionDetail,
				redemptionCode: undefined as any,
			},
		};
		render(<DexVoucherPageInsert {...props} />);

		expect(screen.getByText(/Invite code:/)).toBeInTheDocument();
	});

	it('should handle missing dexUrl gracefully', async () => {
		const user = userEvent.setup();
		const props = {
			dexRedemptionDetail: {
				...mockDexRedemptionDetail,
				dexUrl: undefined as any,
			},
		};
		render(<DexVoucherPageInsert {...props} />);

		const downloadButton = screen.getByText('Download audioguide');
		await user.click(downloadButton);

		expect(mockOpen).not.toHaveBeenCalled();
	});

	it('should handle missing venue details gracefully', () => {
		const props = {
			dexRedemptionDetail: {
				...mockDexRedemptionDetail,
				venueDetails: undefined as any,
			},
		};
		render(<DexVoucherPageInsert {...props} />);

		expect(screen.getByText(/Immersive Audio Tour of/)).toBeInTheDocument();
	});

	it('should have proper accessibility attributes', () => {
		render(<DexVoucherPageInsert {...mockProps} />);

		const copyButton = screen.getByRole('button', {
			name: /copy invite code/i,
		});
		expect(copyButton).toHaveAttribute(
			'aria-label',
			'Copy invite code DEX123',
		);
		expect(copyButton).toHaveAttribute('role', 'button');
	});

	it('should update aria-label when copied', async () => {
		const user = userEvent.setup();
		render(<DexVoucherPageInsert {...mockProps} />);

		const copyButton = screen.getByRole('button', {
			name: /copy invite code/i,
		});
		await user.click(copyButton);

		await waitFor(() => {
			expect(
				screen.getByRole('button', { name: /code copied/i }),
			).toBeInTheDocument();
		});
	});

	it('should render with correct CSS classes and styling', () => {
		const { container } = render(<DexVoucherPageInsert {...mockProps} />);

		const mainContainer = container.firstChild as HTMLElement;
		expect(mainContainer).toHaveStyle({
			background:
				'linear-gradient(180deg, #E6CCFF 0%, #FFB300 36.54%, #E58D70 71.15%, #FF66AF 100%)',
		});
	});

	it('should handle clipboard API not available', async () => {
		const user = userEvent.setup();
		Object.defineProperty(navigator, 'clipboard', {
			value: undefined,
			writable: true,
		});

		render(<DexVoucherPageInsert {...mockProps} />);

		const copyButton = screen.getByRole('button', {
			name: /copy invite code/i,
		});
		await user.click(copyButton);

		await waitFor(() => {
			expect(screen.getByText('Copied!')).toBeInTheDocument();
		});
	});

	it('should handle share API not available', async () => {
		const user = userEvent.setup();
		Object.defineProperty(navigator, 'share', {
			value: undefined,
			writable: true,
		});

		render(<DexVoucherPageInsert {...mockProps} />);

		const shareButton = screen.getByText('Share code');
		await user.click(shareButton);

		expect(navigator.share).toBeUndefined();
	});

	it('should track Dex Redemption CTA Clicked event on copy', async () => {
		render(<DexVoucherPageInsert {...mockProps} />);

		const copyButton = screen.getByRole('button', {
			name: /copy invite code/i,
		});
		fireEvent.click(copyButton);

		expect(mockTrackEvent).toHaveBeenCalledWith({
			eventName: 'Dex Redemption CTA Clicked',
			properties: {
				'Banner Position': 'Voucher',
				'Platform Name': 'Web',
				Language: 'en',
				'CTA Type': 'Copy Code',
				'Banner Type': 'Full Banner',
			},
		});
	});

	it('should track Dex Redemption CTA Clicked event on download', async () => {
		const user = userEvent.setup();
		render(<DexVoucherPageInsert {...mockProps} />);

		const downloadButton = screen.getByText('Download audioguide');
		await user.click(downloadButton);

		expect(mockTrackEvent).toHaveBeenCalledWith({
			eventName: 'Dex Redemption CTA Clicked',
			properties: {
				'Banner Position': 'Voucher',
				'Platform Name': 'Web',
				Language: 'en',
				'CTA Type': 'Download Audioguide',
				'Banner Type': 'Full Banner',
			},
		});
	});

	it('should track Dex Redemption CTA Clicked event on share', async () => {
		const user = userEvent.setup();
		mockShare.mockResolvedValue(undefined);

		render(<DexVoucherPageInsert {...mockProps} />);

		const shareButton = screen.getByText('Share code');
		await user.click(shareButton);

		expect(mockTrackEvent).toHaveBeenCalledWith({
			eventName: 'Dex Redemption CTA Clicked',
			properties: {
				'Banner Position': 'Voucher',
				'Platform Name': 'Web',
				Language: 'en',
				'CTA Type': 'Share Audioguide',
				'Banner Type': 'Full Banner',
			},
		});
	});
});
