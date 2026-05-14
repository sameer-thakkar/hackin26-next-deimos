import { renderWithEnv } from 'Tests/helper';

import { getSelectedInventory } from 'Utils/bookingUtils';
import { getSharedRemainingAvailabilityText } from 'Utils/pricingUtils';
import { createIntlAdapter } from 'I18n/createIntlAdapter';
import type { TIntlMessages } from 'I18n/types';

import {
	initialStateForGroupedPax,
	initialStateForSelectMultiDate,
} from 'Constants/mocks/booking';

import enMessages from '../../i18n/messages/en.json';

import SelectPaxPage from './selectPaxScreen';

jest.mock('I18n/useIntlAdapter', () => {
	const { createIntlAdapter } = require('I18n/createIntlAdapter');
	return {
		useIntlAdapter: () =>
			createIntlAdapter(require('../../i18n/messages/en.json')),
	};
});

describe('mobile >> PaxList', () => {
	const productId = '9379';
	const setupTest = (overrides: any = {}) => {
		const defaultProps = {
			params: {},
			isOpenDated: false,
			disableBottomBar: false,
			isRouteToRecommendationsPage: false,
			shouldShowRemainingAvailabilityText: true,
			showInFullPage: false,
			isCombo: false,
			mbName: '',
			isInFullPage: true,
		};

		const defaultState = initialStateForSelectMultiDate;

		const defaultRoute = {
			pathname: '/book/[id]/[...slug]',
			query: { id: productId, slug: ['select/pax'] },
		};

		const props = { ...defaultProps, ...overrides.props };

		const state = {
			...defaultState,
			...overrides.state,
		};

		return {
			...renderWithEnv(<SelectPaxPage {...props} />, {
				initialState: state,
				initialRoute: defaultRoute,
			}),
			state,
		};
	};

	it('should render the person selection when profileType is PER_PERSON', () => {
		const { container } = setupTest();
		expect(container).toBeInTheDocument();
		expect(container.querySelectorAll('div.person-profile')).toHaveLength(
			2,
		);
		expect(container).toHaveTextContent('Adult');
		expect(container).toHaveTextContent('Child');
	});

	it('should render remaining pax count for shared inventory', () => {
		const { container, state } = setupTest();

		const inventory = getSelectedInventory(
			state.pricingStore.byProductId['9379'],
			state.bookings['9379'],
		);

		const { paxAvailability } = inventory || {};
		const remainingText = getSharedRemainingAvailabilityText(
			paxAvailability,
			createIntlAdapter(enMessages as unknown as TIntlMessages),
		) as string;

		expect(container).toHaveTextContent(remainingText);
	});

	it('should render the grouped selection when profileType is GROUP', () => {
		const { container } = setupTest({
			state: initialStateForGroupedPax,
		});
		expect(container).toBeInTheDocument();
		expect(
			container.querySelector('div.mobile-group-selection'),
		).toBeInTheDocument();
		expect(
			container.querySelector('div.mobile-group-selection')?.children,
		).toHaveLength(10);
	});

	it('should add additional heading when showing in full page', () => {
		const { container } = setupTest({
			state: initialStateForGroupedPax,
			props: {
				showInFullPage: true,
			},
		});
		expect(container).toBeInTheDocument();
		expect(container).toHaveTextContent(
			(
				createIntlAdapter(enMessages as unknown as TIntlMessages).t as (
					key: string,
				) => string
			)('CP_SELECT_NUMBER_OF_TIX'),
		);
	});

	it('should remove bottombar when disableBottomBar is true', async () => {
		const { container } = setupTest({
			state: initialStateForGroupedPax,
			props: {
				disableBottomBar: true,
			},
		});
		expect(container.querySelector('.bottom-bar')).not.toBeInTheDocument();
	});
});
