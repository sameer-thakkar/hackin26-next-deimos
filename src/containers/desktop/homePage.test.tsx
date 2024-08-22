import { act, screen, waitFor } from '@testing-library/react';
import * as userEvent from '@testing-library/user-event';
// @ts-ignore
import preloadAll from 'jest-next-dynamic';
// @ts-expect-error TS(7016): Could not find a declaration file for module 'loda... Remove this comment to see the full error message
import cloneDeep from 'lodash.clonedeep';
import * as store from 'store';
import { mockAPICall, renderWithEnv } from 'Tests/helper';

import * as genUtils from 'Utils/gen';

import {
	initialStateHomePage,
	recentlyViewedEntities,
} from 'Constants/mocks/homePage';

import HomePageDesktop from './homePage';

jest.mock('lottie-web');
jest.mock('Components/common/lazyComponent');
jest.mock('utils/gen', () => ({
	__esModule: true,
	...jest.requireActual('utils/gen'),
	generateRandomArray: jest.fn(),
}));

beforeAll(async () => {
	await preloadAll();
});

describe('Desktop >> Home Page', () => {
	/**
	 * Check for following in snapshot
	 * - Banner Heading
	 * - Search Bar
	 * - Banner Image
	 * - Banner Video
	 *
	 * - MembershipFlowHandler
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
		(store as any).get.mockReturnValue(recentlyViewedEntities);
		(genUtils.generateRandomArray as jest.Mock).mockImplementation(
			range => {
				return Array.from({ length: range }, (_, i) => i);
			},
		);

		const { container, asFragment } = renderWithEnv(
			<HomePageDesktop
				location={{ query: { lang: 'en' } }}
				shouldRunPaxExperiment={false}
			/>,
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
		(store as any).get.mockReturnValue(recentlyViewedEntities);
		(genUtils.generateRandomArray as jest.Mock).mockImplementation(
			range => {
				return Array.from({ length: range }, (_, i) => i);
			},
		);

		const { container } = renderWithEnv(
			<HomePageDesktop
				inTransition={true}
				location={{ query: { lang: 'en' } }}
				shouldRunPaxExperiment={false}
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
		(store as any).get.mockReturnValue(recentlyViewedEntities);
		(genUtils.generateRandomArray as jest.Mock).mockImplementation(
			range => {
				return Array.from({ length: range }, (_, i) => i);
			},
		);

		const { container } = renderWithEnv(
			<HomePageDesktop
				location={{ query: { lang: 'es' } }}
				shouldRunPaxExperiment={false}
			/>,
			{
				initialState,
				initialRoute: {
					pathname: '/',
					query: {},
				},
			},
		);

		const seeAllCtas = container.querySelectorAll('.view-all-link-text');
		expect(seeAllCtas[0].parentElement).toHaveAttribute(
			'href',
			'/es/cities',
		);
		expect(seeAllCtas[1].parentElement).toHaveAttribute(
			'href',
			'/es/collections',
		);
	});
});
