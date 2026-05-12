import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { mockAPICall, renderWithEnv } from 'Tests/helper';

import {
	initialStateForSelectMultiDate,
	initialStateForUnlimitedInventory,
} from 'Constants/mocks/booking';

import SelectPaxPage from './selectPaxScreen';

jest.mock('I18n/useIntlAdapter', () => {
	const { createIntlAdapter } = require('I18n/createIntlAdapter');
	return {
		useIntlAdapter: () =>
			createIntlAdapter(require('../../i18n/messages/en.json')),
	};
});

beforeAll(() => {
	global.ResizeObserver = class ResizeObserver {
		observe() {}
		unobserve() {}
		disconnect() {}
	};
});

describe('mobile >> personSelection', () => {
	const productId = '9379';
	const setupTest = (overrides: any = {}) => {
		const defaultProps = {};

		const defaultState = {
			...initialStateForSelectMultiDate,
			...initialStateForUnlimitedInventory,
		};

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

	it('render all person profiles', () => {
		const { container } = setupTest();
		expect(container).toBeInTheDocument();
		expect(container.querySelectorAll('div.person-profile')).toHaveLength(
			2,
		);
	});

	it('render relevent details for all pax types', () => {
		const { container } = setupTest();
		expect(container).toBeInTheDocument();
		const allPersonProfiles =
			container.querySelectorAll('div.person-profile');
		expect(allPersonProfiles).toHaveLength(2);
		allPersonProfiles.forEach(personProfile => {
			// pax type decription
			expect(
				personProfile.querySelector('.profile-type'),
			).toBeInTheDocument();
			expect(
				personProfile.querySelector('.profile-text'),
			).toBeInTheDocument();

			// number picker
			expect(
				personProfile.querySelector('.core-number-picker'),
			).toBeInTheDocument();

			// profile price
			expect(
				personProfile.querySelector('.profile-price'),
			).toBeInTheDocument();
		});
	});

	it('should render breakup price for non-cross-sell', () => {
		const { container } = setupTest();

		// when breakup api is not called
		expect(
			container.querySelector(
				'[data-qa-marker="person-selection-breakup"]',
			),
		).not.toBeInTheDocument();

		mockAPICall({
			method: 'get',
			url: `${process.env.API_BASE_URL_INTERNAL}/api/v5/booking/breakup/`,
			status: 200,
			response: {},
		});

		// after breakup api is called
		setTimeout(() => {
			expect(
				container.querySelector(
					'[data-qa-marker="person-selection-breakup"]',
				),
			).toBeInTheDocument();
		}, 5000);
	});

	it('should have initial pax default value', async () => {
		const { container } = setupTest();
		const personProfile = container.querySelectorAll(
			'div.person-profile',
		)[0] as any;

		expect(personProfile.querySelector('p.value')).toHaveTextContent('1');
	});

	it('should increase pax on increment', async () => {
		const { container } = setupTest();
		const personProfile = container.querySelectorAll(
			'div.person-profile',
		)[0] as any;

		expect(
			personProfile.querySelector('[data-qa-marker="list-price"]'),
		).toHaveTextContent('1,055.36');

		await userEvent.click(
			personProfile.querySelector(
				'button[data-qa-marker="increment-button"]',
			),
		);

		expect(
			personProfile.querySelector('[data-qa-marker="list-price"]'),
		).toHaveTextContent('2,110.72');

		expect(personProfile.querySelector('p.value')).toHaveTextContent('2');
	});

	it('should decrease pax on decrement', async () => {
		const { container } = setupTest();
		const personProfile = container.querySelectorAll(
			'div.person-profile',
		)[0] as any;

		await userEvent.click(
			personProfile.querySelector(
				'button[data-qa-marker="increment-button"]',
			),
		);

		expect(personProfile.querySelector('p.value')).toHaveTextContent('2');

		await userEvent.click(
			personProfile.querySelector(
				'button[data-qa-marker="decrement-button"]',
			),
		);

		expect(personProfile.querySelector('p.value')).toHaveTextContent('1');
	});

	it('should show error message when greater then max selection is attempted', async () => {
		const { container } = setupTest();
		const personProfile = container.querySelectorAll(
			'div.person-profile',
		)[0] as any;

		for (let i = 0; i < 10; i++) {
			await userEvent.click(
				personProfile.querySelector(
					'button[data-qa-marker="increment-button"]',
				),
			);
		}

		setTimeout(() => {
			expect(
				screen.getByText(
					'Sorry, you can only book up to 10 tickets for this experience',
				),
			).toBeInTheDocument();
		}, 1000);
	});
});
