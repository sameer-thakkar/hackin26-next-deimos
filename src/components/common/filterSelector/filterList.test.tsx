import { screen } from '@testing-library/react';
import { renderWithEnv } from 'Tests/helper';

import {
	initialStateForGuidedTour,
	initialStateForPropertySelection,
} from 'Constants/mocks/tourFilterState';

import { FilterList } from './filterList';
import { FilterSelectorWrapper } from './selectorWrapper';

describe('desktop >> guidedTourLanguageList', () => {
	const productId = '9179';
	const onClosestAvailableClick = jest.fn();

	const setupTest = (
		overrides: any = {},
		renderFilterList: boolean = false,
	) => {
		const defaultProps = {
			id: overrides.id || productId,
			onClosestAvailableClick,
			filterSelected: 'EN',
			showLoading: false,
			toggleAutoScrollTimeEl: null,
		};

		const defaultState = initialStateForGuidedTour;

		const defaultRoute = {
			pathname: '/book/[id]/[...slug]',
		};

		const props = { ...defaultProps, ...overrides.props };

		const state = {
			...defaultState,
			...overrides.state,
		};

		if (renderFilterList) {
			return {
				...renderWithEnv(<FilterList {...props} />, {
					initialState: state,
				}),
			};
		}

		return {
			...renderWithEnv(<FilterSelectorWrapper {...props} />, {
				initialState: state,
				initialRoute: defaultRoute,
			}),
			state,
		};
	};

	it('should render the language list with preselected language', () => {
		const { container } = setupTest();
		const selectedItem = container.querySelector('.selected-item');
		expect(selectedItem).toBeInTheDocument();
		expect(selectedItem).toHaveTextContent('English');
	});

	it('should render the language list without preselected language', () => {
		const { container } = setupTest({
			state: {
				...initialStateForGuidedTour,
				bookings: {
					'9179': {
						...initialStateForGuidedTour.bookings['9179'],
						filterValue: null,
						isDefaultFilterValue: true,
					},
				},
			},
		});
		const selectedItem = container.querySelector('.selected-item');
		expect(selectedItem).toBeInTheDocument();
		expect(selectedItem).toHaveTextContent('Choose language');
	});

	it('should open the filter list when default language is selected', () => {
		const { container } = setupTest({
			props: { filterSelected: null },
			state: {
				...initialStateForGuidedTour,
				bookings: {
					'9179': {
						...initialStateForGuidedTour.bookings['9179'],
						filterValue: 'EN',
						isDefaultFilterValue: true,
					},
				},
			},
		});
		const selectedItem = container.querySelector('.selected-item');
		expect(selectedItem).toBeInTheDocument();
		expect(selectedItem).toHaveTextContent('English');
	});

	it('should render the filter list with proper availaility visible', () => {
		setupTest(
			{
				state: initialStateForPropertySelection,
				id: '7148',
				showLoading: false,
			},
			true,
		);
		expect(screen.getByText('Colosseum access')).toBeInTheDocument();
		expect(screen.getByText('Colosseum Arena access')).toBeInTheDocument();
		expect(
			screen.getByText('Next available on May 24'),
		).toBeInTheDocument();
		expect(screen.getByText('from')).toBeInTheDocument();
		expect(screen.getByText('€32')).toBeInTheDocument();
		expect(screen.getByText('€49.90')).toBeInTheDocument();
	});
});
