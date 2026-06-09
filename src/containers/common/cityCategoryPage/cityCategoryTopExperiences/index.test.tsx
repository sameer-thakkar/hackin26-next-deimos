import type { ReactNode } from 'react';
import { render, screen, waitFor } from '@testing-library/react';

import CityCategoryTopExperiences from './index';

const mockDispatch = jest.fn();
const mockFetchProductListByCategoryId = jest.fn((params: any) => ({
	type: 'FETCH_PRODUCT_LIST_BY_CATEGORY_ID',
	payload: params,
}));
const mockFetchProductListBySubCategoryId = jest.fn((params: any) => ({
	type: 'FETCH_PRODUCT_LIST_BY_SUB_CATEGORY_ID',
	payload: params,
}));

jest.mock('next/dynamic', () => () => {
	const DynamicComponent = () => null;

	return DynamicComponent;
});

jest.mock('@headout/eevee', () => {
	const React = require('react');

	return {
		Text: ({
			as: Component = 'span',
			children,
			...props
		}: {
			as?: string;
			children?: ReactNode;
		}) => React.createElement(Component, props, children),
	};
});

jest.mock(
	'Containers/common/cityCategoryPage/cityCategoryTopExperiences/styles',
	() => {
		const React = require('react');

		return {
			StyledCityCategoryTopExperiences: ({
				children,
				...props
			}: {
				children?: ReactNode;
				[key: string]: any;
			}) => {
				const { $noFiltersShown: _noFiltersShown, ...domProps } = props;

				return React.createElement('section', domProps, children);
			},
		};
	},
);

jest.mock('Containers/common/personaAffinity/filterBox/styles', () => {
	const React = require('react');

	return {
		DummyGrid: ({ children }: { children?: ReactNode }) =>
			React.createElement('div', {}, children),
	};
});

jest.mock('Components/common/productCardGrid', () => {
	const React = require('react');

	return {
		__esModule: true,
		default: ({ location }: { location: { pathname: string } }) =>
			React.createElement('div', {
				'data-testid': 'product-card-grid',
				'data-pathname': location.pathname,
			}),
	};
});

jest.mock('Hooks/useAppDispatch', () => ({
	useAppDispatch: () => mockDispatch,
}));

jest.mock('Hooks/useAppSelector', () => ({
	useAppSelector: (selector: (state: any) => unknown) => selector({}),
}));

jest.mock('Utils/analytics', () => ({
	trackEvent: jest.fn(),
}));

jest.mock('Utils/imageUtils', () => ({
	getCategoryIconUrl: jest.fn(() => ''),
}));

jest.mock('Utils/stateUtils', () => ({
	getCurrentLanguageCode: jest.fn(() => 'it'),
	getProductListByCategoryIdWithSubCategoryFilter: jest.fn(() => ({
		isLoading: false,
		nextOffset: undefined,
		productIds: [],
		totalItems: 0,
	})),
	getProductListBySubCategoryId: jest.fn(() => ({
		isLoading: false,
		nextOffset: undefined,
		productIds: [],
		totalItems: 0,
	})),
	getSubCategoryFiltersDataByCategoryId: jest.fn(() => []),
}));

jest.mock('I18n/useIntlAdapter', () => ({
	useIntlAdapter: () => ({
		formatMessage: (key: string, value: string) => `${key}:${value}`,
		t: (key: string) => key,
	}),
}));

jest.mock('Thunks/productList', () => ({
	fetchProductListByCategoryId: (params: any) =>
		mockFetchProductListByCategoryId(params),
	fetchProductListBySubCategoryId: (params: any) =>
		mockFetchProductListBySubCategoryId(params),
}));

const renderComponent = () =>
	render(
		<CityCategoryTopExperiences
			cityCode='ROME'
			categoryId='2'
			pageSortingParams=''
			setPageSortingParams={jest.fn()}
			isDesktop
			cityDisplayName='Rome'
			productListLimit={12}
		/>,
	);

describe('CityCategoryTopExperiences', () => {
	beforeEach(() => {
		mockDispatch.mockClear();
		mockFetchProductListByCategoryId.mockClear();
		mockFetchProductListBySubCategoryId.mockClear();
	});

	it('uses a stable empty location while route location is unavailable', async () => {
		renderComponent();

		expect(screen.getByTestId('product-card-grid')).toHaveAttribute(
			'data-pathname',
			'',
		);

		await waitFor(() => {
			expect(mockFetchProductListByCategoryId).toHaveBeenCalledWith(
				expect.objectContaining({
					categoryId: '2',
					cityCode: 'ROME',
					lang: 'it',
					limit: 12,
					params: '',
					subCategoryIds: [],
				}),
			);
		});
	});
});
