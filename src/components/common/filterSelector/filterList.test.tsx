import { renderWithEnv } from 'Tests/helper';

import { initialStateForGuidedTour } from 'Constants/mocks/tourFilterState';

import { FilterSelectorWrapper } from './selectorWrapper';

describe('desktop >> guidedTourLanguageList', () => {
	const productId = '9179';
	const onClosestAvailableClick = jest.fn();

	const setupTest = (overrides: any = {}) => {
		const defaultProps = {
			id: productId,
			onClosestAvailableClick,
			filterSelected: 'EN',
			showLoading: false,
			toggleAutoScrollTimeEl: null,
			datePickerRef: null,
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
		const { container } = setupTest({ props: { filterSelected: null } });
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
		expect(selectedItem).toHaveTextContent('Choose language');
	});
	it('should close the filter list when default language is selected', async () => {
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
		expect(selectedItem).toHaveTextContent('Choose language');
		const firstLanguageListItem = container.querySelector(
			'[data-qa-marker="language-list-item"]',
		) as any;
		expect(firstLanguageListItem).toBeInTheDocument();
		await firstLanguageListItem?.click();
		setTimeout(() => {
			expect(selectedItem).toHaveTextContent('English');
			const languageListItems = container.querySelectorAll(
				'[data-qa-marker="language-list-item"]',
			);
			expect(languageListItems.length).toBe(0);
		}, 100);
	});
});
