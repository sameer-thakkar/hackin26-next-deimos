// @ts-ignore
import { cleanup } from '@testing-library/react';
import { axe, toHaveNoViolations } from 'jest-axe';
import preloadAll from 'jest-next-dynamic';
// @ts-expect-error TS(7016): Could not find a declaration file for module 'loda... Remove this comment to see the full error message
import cloneDeep from 'lodash.clonedeep';
import * as store from 'store';
import { renderWithEnv } from 'Tests/helper';

import * as dateUtils from 'Utils/dateUtils';
import * as genUtils from 'Utils/gen';

import {
	initialStateHomePage,
	recentlyViewedEntities,
} from 'Constants/mocks/homePage';

import HomePageDesktop from './homePage';

expect.extend(toHaveNoViolations);

jest.mock('lottie-web');
jest.mock('Components/common/lazyComponent');
jest.mock('utils/gen', () => ({
	__esModule: true,
	...jest.requireActual('utils/gen'),
	generateRandomArray: jest.fn(),
}));

jest.mock('utils/dateUtils', () => ({
	__esModule: true,
	...jest.requireActual('utils/dateUtils'),
	checkLastVisitedInDays: jest.fn(),
}));

beforeAll(async () => {
	await preloadAll();
});

beforeEach(() => {
	jest.restoreAllMocks();

	(store as any).get.mockReturnValue(recentlyViewedEntities);
	(genUtils.generateRandomArray as jest.Mock).mockImplementation(range => {
		return Array.from({ length: range }, (_, i) => i);
	});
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

		const { container, asFragment } = renderWithEnv(
			<HomePageDesktop location={{ query: { lang: 'en' } }} />,
			{
				initialState,
				initialRoute: {
					pathname: '/',
					query: {},
				},
			},
		);

		expect(asFragment()).toMatchSnapshot();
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
		expect(seeAllCtas[1]).toHaveAttribute('href', '/es/collections');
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

			const results = await axe(container);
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

			const results = await axe(container);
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
