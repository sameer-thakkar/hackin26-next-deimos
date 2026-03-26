import { fireEvent, render, screen } from '@testing-library/react';

import { EXPERIENCE_PAGE_CONTENT_START_ID } from 'Constants/constants';

import SectionNavigator from './index';
import type { SectionNavigatorItem } from './interface';

const mockSections: SectionNavigatorItem[] = [
	{ label: 'Highlights', sectionId: 'highlights' },
	{ label: 'Inclusions', sectionId: 'inclusions' },
	{ label: 'Reviews', sectionId: 'reviews' },
];

const mockListingPrice = {
	currencyCode: 'USD',
	originalPrice: 100,
	finalPrice: 80,
	minimumPayablePrice: 80,
	type: 'PER_PERSON' as const,
	otherPricesExist: false,
	bestDiscount: 20,
	cashbackValue: 0,
	cashbackType: 'ABSOLUTE' as const,
	tourId: 123,
};

const mockIntersectionObserver = jest.fn().mockImplementation(() => ({
	observe: jest.fn(),
	unobserve: jest.fn(),
	disconnect: jest.fn(),
}));

beforeAll(() => {
	window.IntersectionObserver = mockIntersectionObserver;
});

beforeEach(() => {
	const contentEl = document.createElement('div');
	contentEl.id = EXPERIENCE_PAGE_CONTENT_START_ID;
	document.body.appendChild(contentEl);
});

afterEach(() => {
	const el = document.getElementById(EXPERIENCE_PAGE_CONTENT_START_ID);
	if (el) document.body.removeChild(el);
});

describe('SectionNavigator', () => {
	it('renders the toggle button', () => {
		render(
			<SectionNavigator
				sections={mockSections}
				topOffset={56}
				listingPrice={mockListingPrice}
			/>,
		);

		const toggle = screen.getByRole('button', {
			name: /open navigator menu/i,
		});
		expect(toggle).toBeInTheDocument();
	});

	it('renders three bars in the toggle button', () => {
		render(
			<SectionNavigator
				sections={mockSections}
				topOffset={56}
				listingPrice={mockListingPrice}
			/>,
		);

		const toggle = screen.getByRole('button', {
			name: /open navigator menu/i,
		});
		const bars = toggle.querySelectorAll('span');
		expect(bars).toHaveLength(3);
	});

	it('renders the menu in closed state initially', () => {
		render(
			<SectionNavigator
				sections={mockSections}
				topOffset={56}
				listingPrice={mockListingPrice}
			/>,
		);

		const toggle = screen.getByRole('button', {
			name: /open navigator menu/i,
		});
		expect(toggle).toBeInTheDocument();
	});

	it('opens menu and shows section items on toggle click', () => {
		render(
			<SectionNavigator
				sections={mockSections}
				topOffset={56}
				listingPrice={mockListingPrice}
			/>,
		);

		const toggle = screen.getByRole('button', {
			name: /open navigator menu/i,
		});
		fireEvent.click(toggle);

		expect(
			screen.getByRole('button', { name: /close navigator menu/i }),
		).toBeInTheDocument();
		expect(screen.getByText('Highlights')).toBeInTheDocument();
		expect(screen.getByText('Inclusions')).toBeInTheDocument();
		expect(screen.getByText('Reviews')).toBeInTheDocument();
	});

	it('renders scroll to top button in the menu', () => {
		render(
			<SectionNavigator
				sections={mockSections}
				topOffset={56}
				listingPrice={mockListingPrice}
			/>,
		);

		fireEvent.click(
			screen.getByRole('button', { name: /open navigator menu/i }),
		);
		expect(screen.getByText('Scroll to the top')).toBeInTheDocument();
	});

	it('closes menu on second toggle click', () => {
		render(
			<SectionNavigator
				sections={mockSections}
				topOffset={56}
				listingPrice={mockListingPrice}
			/>,
		);

		const toggle = screen.getByRole('button', {
			name: /open navigator menu/i,
		});
		fireEvent.click(toggle);

		const closeToggle = screen.getByRole('button', {
			name: /close navigator menu/i,
		});
		fireEvent.click(closeToggle);

		expect(
			screen.getByRole('button', { name: /open navigator menu/i }),
		).toBeInTheDocument();
	});

	it('calls onMenuToggle when toggle is clicked', () => {
		const onMenuToggle = jest.fn();
		render(
			<SectionNavigator
				sections={mockSections}
				topOffset={56}
				listingPrice={mockListingPrice}
				onMenuToggle={onMenuToggle}
			/>,
		);

		fireEvent.click(
			screen.getByRole('button', { name: /open navigator menu/i }),
		);
		expect(onMenuToggle).toHaveBeenCalledTimes(1);
	});

	it('calls onSectionClick when a section is clicked', () => {
		const onSectionClick = jest.fn();

		const highlightsEl = document.createElement('div');
		highlightsEl.id = 'highlights';
		document.body.appendChild(highlightsEl);

		render(
			<SectionNavigator
				sections={mockSections}
				topOffset={56}
				listingPrice={mockListingPrice}
				onSectionClick={onSectionClick}
			/>,
		);

		fireEvent.click(
			screen.getByRole('button', { name: /open navigator menu/i }),
		);
		fireEvent.click(screen.getByText('Highlights'));

		expect(onSectionClick).toHaveBeenCalledWith('highlights');

		document.body.removeChild(highlightsEl);
	});

	it('renders new tag for sections marked as new', () => {
		const sectionsWithNew: SectionNavigatorItem[] = [
			{ label: 'Highlights', sectionId: 'highlights', isNew: true },
		];

		const { container } = render(
			<SectionNavigator
				sections={sectionsWithNew}
				topOffset={56}
				listingPrice={mockListingPrice}
			/>,
		);

		fireEvent.click(
			screen.getByRole('button', { name: /open navigator menu/i }),
		);
		expect(container.querySelector('.new-tag')).toBeInTheDocument();
	});
});
