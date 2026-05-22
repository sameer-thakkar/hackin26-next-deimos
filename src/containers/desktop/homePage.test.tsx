import { cleanup } from '@testing-library/react';
import { axe, toHaveNoViolations } from 'jest-axe';
// @ts-ignore
import preloadAll from 'jest-next-dynamic';
// @ts-expect-error TS(7016): Could not find a declaration file for module 'loda... Remove this comment to see the full error message
import cloneDeep from 'lodash.clonedeep';
import * as store from 'store';
import { renderWithEnv } from 'Tests/helper';

import * as dateUtils from 'Utils/dateUtils';

import {
	initialStateHomePage,
	recentlyViewedEntities,
} from 'Constants/mocks/homePage';

import HomePageDesktop from './homePage';

expect.extend(toHaveNoViolations);

jest.mock('lottie-web');
jest.mock('Components/common/lazyComponent', () => {
	const React = require('react');
	const renderedPlaceholderHeights = new Set([
		'21.875rem',
		'25rem',
		'28.75rem',
		'26.5625rem',
		'35.3125rem',
		'18.75rem',
		'13.75rem',
	]);

	return {
		__esModule: true,
		default: React.forwardRef(function LazyComponentMock(
			{ children, placeHolderHeight }: any,
			ref: any,
		) {
			if (!renderedPlaceholderHeights.has(placeHolderHeight)) return null;

			return (
				<div data-placeholder-height={placeHolderHeight} ref={ref}>
					{children}
				</div>
			);
		}),
	};
});
jest.mock('Components/common/GlobalReviewSection');

jest.mock('utils/dateUtils', () => ({
	__esModule: true,
	...jest.requireActual('utils/dateUtils'),
	checkLastVisitedInDays: jest.fn(),
}));

const getCleanSnapshotFragment = (fragment: DocumentFragment) => {
	const snapshotFragment = fragment.cloneNode(true) as DocumentFragment;
	const textNodeWalker = document.createTreeWalker(
		snapshotFragment,
		NodeFilter.SHOW_TEXT,
	);
	let currentTextNode = textNodeWalker.nextNode();

	while (currentTextNode) {
		currentTextNode.textContent =
			currentTextNode.textContent?.replace(/[ \t]+$/g, '') ?? '';
		currentTextNode = textNodeWalker.nextNode();
	}

	return snapshotFragment;
};

beforeAll(async () => {
	await preloadAll();
});

beforeEach(() => {
	jest.restoreAllMocks();

	(store as any).get.mockReturnValue(recentlyViewedEntities);
	(dateUtils.checkLastVisitedInDays as jest.Mock).mockReturnValue(true);
});

describe('Desktop >> Home Page', () => {
	/**
	 * Check for following in snapshot
	 * - Banner Heading
	 * - Search Bar
	 * - Banner Image
	 * - Banner Video
	 *
	 *
	 * - globalHeadoutPerksSection
	 * - 4 perks with correct data available
	 *
	 * - space block with correct height
	 *
	 * - recently checked out section
	 *
	 * - World's top destinations section
	 *
	 * - Headout’s top recommendations section
	 *
	 * - Top things to do Worldwide section (top attractions)
	 *
	 * - global reviews section
	 *
	 * - partners section
	 *
	 * - Things to do section
	 *
	 * - space block with correct height
	 *
	 * - download app section
	 *
	 */
	it('should render the HOME Page successfully', async () => {
		const initialState = cloneDeep(initialStateHomePage);

		const { asFragment } = renderWithEnv(
			<HomePageDesktop location={{ query: { lang: 'en' } }} />,
			{
				initialState,
				initialRoute: {
					pathname: '/',
					query: {},
				},
			},
		);

		expect(getCleanSnapshotFragment(asFragment())).toMatchSnapshot();
	});

	it('should NOT render when in transition', async () => {
		const initialState = cloneDeep(initialStateHomePage);

		const { container } = renderWithEnv(
			<HomePageDesktop
				inTransition={true}
				location={{ query: { lang: 'en' } }}
			/>,
			{
				initialState,
				initialRoute: {
					pathname: '/',
					query: {},
				},
			},
		);

		expect(container).toBeEmptyDOMElement();
	});

	it('non english view all link for top cities and top collections', async () => {
		const initialState = cloneDeep(initialStateHomePage);

		const { container } = renderWithEnv(
			<HomePageDesktop location={{ query: { lang: 'es' } }} />,
			{
				initialState,
				initialRoute: {
					pathname: '/',
					query: {},
				},
			},
		);

		const seeAllCtas = container.querySelectorAll(
			'[data-testid="view-all-link-cta"]',
		);
		expect(seeAllCtas[0]).toHaveAttribute('href', '/es/cities');
		expect(
			[...seeAllCtas].some(
				cta => cta.getAttribute('href') === '/es/collections',
			),
		).toBe(true);
	});

	describe('Accessibility Tests', () => {
		afterEach(() => {
			cleanup();
		});

		it('should have no accessibility violations on the entire page', async () => {
			const initialState = cloneDeep(initialStateHomePage);

			const { container } = renderWithEnv(
				<HomePageDesktop location={{ query: { lang: 'en' } }} />,
				{
					initialState,
					initialRoute: {
						pathname: '/',
						query: {},
					},
				},
			);

			const results = await axe(container, {
				rules: { 'duplicate-id': { enabled: false } },
			});
			expect(results).toHaveNoViolations();
		}, 60000);

		it('should have no accessibility violations on non-English page', async () => {
			const initialState = cloneDeep(initialStateHomePage);

			const { container } = renderWithEnv(
				<HomePageDesktop location={{ query: { lang: 'es' } }} />,
				{
					initialState,
					initialRoute: {
						pathname: '/',
						query: {},
					},
				},
			);

			const results = await axe(container, {
				rules: { 'duplicate-id': { enabled: false } },
			});
			expect(results).toHaveNoViolations();
		}, 60000);

		it('should have accessible images with proper alt text or decorative markup', async () => {
			const initialState = cloneDeep(initialStateHomePage);

			const { container } = renderWithEnv(
				<HomePageDesktop location={{ query: { lang: 'en' } }} />,
				{
					initialState,
					initialRoute: {
						pathname: '/',
						query: {},
					},
				},
			);

			// All images should have alt attribute (empty string is valid for decorative images)
			const images = container.querySelectorAll('img');
			images.forEach(img => {
				const hasAlt = img.hasAttribute('alt');
				const isDecorative =
					img.getAttribute('role') === 'presentation' ||
					img.getAttribute('aria-hidden') === 'true';

				// Images must have alt attribute OR be marked as decorative
				expect(hasAlt || isDecorative).toBeTruthy();
			});
		});
	});
});
