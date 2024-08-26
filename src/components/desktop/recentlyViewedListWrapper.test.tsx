import { act, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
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
import { strings } from 'Constants/strings';

import RecentlyViewedListWrapper from './recentlyViewedListWrapper';

jest.mock('Hooks/useSwiperArrows', () => ({
	useSwiperArrows: () => ({
		showLeftArrow: true,
		showRightArrow: true,
		onSlideChanged: jest.fn(),
	}),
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
	(dateUtils.checkLastVisitedInDays as jest.Mock).mockReturnValue(true);
});

afterEach(() => {
	jest.restoreAllMocks();
});

describe('Desktop >> RecentlyViewedListWrapper', () => {
	it('should render the RecentlyViewedListWrapper successfully', async () => {
		const initialState = cloneDeep(initialStateHomePage);
		(store as any).get.mockReturnValue(recentlyViewedEntities);

		const { container, asFragment } = renderWithEnv(
			<RecentlyViewedListWrapper
				lang='en'
				className='class-name'
				onScrollIntoView={jest.fn}
				title={strings.CTP_CFP_RECENTLY_CHECKED}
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

		const nextBtn = container.querySelector('button[aria-label="Next"]');
		const prevBtn = container.querySelector(
			'button[aria-label="Previous"]',
		);

		expect(nextBtn).toBeInTheDocument();
		expect(prevBtn).toBeInTheDocument();

		expect(nextBtn).not.toBeDisabled();
		expect(prevBtn).not.toBeDisabled();

		await userEvent.click(nextBtn!);
		await userEvent.click(prevBtn!);
	});

	it('should render the null when there is no data', async () => {
		const initialState = cloneDeep(initialStateHomePage);
		(store as any).get.mockReturnValue([]);

		const { container } = renderWithEnv(
			<RecentlyViewedListWrapper
				lang='en'
				className='class-name'
				onScrollIntoView={jest.fn}
				title={strings.CTP_CFP_RECENTLY_CHECKED}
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

	it('should render dummy product card for cards without id', async () => {
		const initialState = cloneDeep(initialStateHomePage);
		(store as any).get.mockReturnValue(
			recentlyViewedEntities
				.filter(({ entityType }) => entityType === 'product')
				.map((entity, index) => {
					return {
						...entity,
						id: index === 0 ? null : entity.id,
					};
				}),
		);

		const { container } = renderWithEnv(
			<RecentlyViewedListWrapper
				className='class-name'
				onScrollIntoView={jest.fn}
				title={strings.CTP_CFP_RECENTLY_CHECKED}
			/>,
			{
				initialState,
				initialRoute: {
					pathname: '/',
					query: {},
				},
			},
		);

		expect(
			container.querySelectorAll(
				'div[data-qa-marker="dummy-product-card"]',
			).length,
		).toEqual(1);
	});
});
