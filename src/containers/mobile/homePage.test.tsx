import { act, screen, waitFor } from '@testing-library/react';
import * as userEvent from '@testing-library/user-event';
// @ts-ignore
import preloadAll from 'jest-next-dynamic';
// @ts-expect-error TS(7016): Could not find a declaration file for module 'loda... Remove this comment to see the full error message
import cloneDeep from 'lodash.clonedeep';
import * as store from 'store';
import { mockAPICall, renderWithEnv } from 'Tests/helper';

import * as dateUtils from 'Utils/dateUtils';
import * as genUtils from 'Utils/gen';
import PlatformUtils from 'Utils/platformUtils';

import {
	initialStateHomePage,
	recentlyViewedEntities,
} from 'Constants/mocks/homePage';

import HomePageMobile from './homePage';

jest.mock('lottie-web');
jest.mock('Components/common/lazyComponent');
jest.mock('Utils/gen', () => ({
	__esModule: true,
	...jest.requireActual('Utils/gen'),
	generateRandomArray: jest.fn(),
}));

jest.mock('Utils/platformUtils', () => ({
	__esModule: true,
	...jest.requireActual('Utils/platformUtils'),
	isDesktop: () => false,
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

	jest.spyOn(PlatformUtils, 'isDesktop').mockImplementation(() => false);

	(store as any).get.mockReturnValue(recentlyViewedEntities);
	(genUtils.generateRandomArray as jest.Mock).mockImplementation(range => {
		return Array.from({ length: range }, (_, i) => i);
	});
	(dateUtils.checkLastVisitedInDays as jest.Mock).mockReturnValue(true);
});

describe('Mobile >> Home Page', () => {
	/**
	 * 	 * Check for following in snapshot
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

		const { container, asFragment } = renderWithEnv(
			<HomePageMobile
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
});
