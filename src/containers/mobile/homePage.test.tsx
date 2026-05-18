// @ts-ignore
import preloadAll from 'jest-next-dynamic';
// @ts-expect-error TS(7016): Could not find a declaration file for module 'loda... Remove this comment to see the full error message
import cloneDeep from 'lodash.clonedeep';
import * as store from 'store';
import { renderWithEnv } from 'Tests/helper';

import * as dateUtils from 'Utils/dateUtils';
import PlatformUtils from 'Utils/platformUtils';

import {
	initialStateHomePage,
	recentlyViewedEntities,
} from 'Constants/mocks/homePage';

import HomePageMobile from './homePage';

jest.mock('lottie-web');
jest.mock('Components/common/lazyComponent', () => {
	const React = require('react');
	const renderedPlaceholderHeights = new Set(['25rem']);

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

	jest.spyOn(PlatformUtils, 'isDesktop').mockImplementation(() => false);

	(store as any).get.mockReturnValue(recentlyViewedEntities);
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
			<HomePageMobile location={{ query: { lang: 'en' } }} />,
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
});
