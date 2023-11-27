import React, { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import classNames from 'classnames';
import styled from 'styled-components';

import LazyComponent from 'Components/common/lazyComponent';
import LoadingButton from 'Components/common/loadingButton';

import { trackEvent } from 'Utils/analytics';
import {
	getQueryObject,
	getStringifiedQueryFromObject,
	keepKeysBasedOnConstant,
	replacePageQuery,
} from 'Utils/urlUtils';

import {
	CATEGORY_PAGE_DEFAULT_SORTING_PARAMS,
	NEXT_NEW_PRODUCTS_PAGINATION,
	PERSONA_PAGE_FILTER_AND_PAGINATION_KEYS,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

const ProductCard = dynamic(
	() => import('Components/common/productCardComponent'),
);

const ConditionallyViewable = styled.div<{ $shouldShow?: boolean }>`
	${({ $shouldShow = true }) => !$shouldShow && 'display: none;'}
`;

type ProductCardGridProps = {
	/** Note:
	 * `[key: string]: any` is for any unmapped types.
	 * Ideally, they should be added with the corresponding type(s).
	 */
	[key: string]: any;
	cityCode: string;
	categoryId?: number;
	location: Record<string, any>;
	nextOffset?: number;
	showMoreItem?: any;
	isLoading?: boolean;
	productIds: number[];
	showCityName?: boolean;
	pageSortingParams?: string;
	showMoreClickCallback: (...args: any) => void;
	isMobile?: boolean;
	setPageSortingParams: (...args: any) => void;
	collectionId?: number;
	isCollectionGrid?: boolean;
	totalItems: number;
	isFilterPage?: boolean;
	eagerLoadFirstImage?: boolean;
	parentIdentifier?: string;
	personaAffinityId?: number;
	/**
	 * The number of products which are only for interlinking
	 * and are not actually shown to the user, total number
	 * of items - numberOfOnlyIndexableProducts = number of
	 * products actually shown to the user
	 */
	numberOfOnlyIndexableProducts?: number;
};

const ProductCardGrid = (props: ProductCardGridProps) => {
	const {
		cityCode,
		categoryId,
		location,
		nextOffset,
		showMoreItem,
		isLoading,
		productIds: latestProductIds,
		showCityName,
		pageSortingParams,
		showMoreClickCallback,
		isMobile,
		setPageSortingParams,
		isCollectionGrid,
		totalItems,
		isFilterPage,
		eagerLoadFirstImage = false,
		parentIdentifier = 'product-card-grid',
		personaAffinityId,
		numberOfOnlyIndexableProducts = 0,
	} = props;

	const [currentProductIds, setCurrentProductIds] =
		useState<number[]>(latestProductIds);

	useEffect(() => {
		setCurrentProductIds(
			latestProductIds.length === 0
				? currentProductIds
				: latestProductIds,
		);
	}, [latestProductIds]);

	const getProductCards = () =>
		currentProductIds?.map((productId: number, i: number) => {
			const props = {
				id: productId,
				className: 'product-card-v2',
				showCityName,
			};

			const shouldShowCard = !(
				!!nextOffset &&
				numberOfOnlyIndexableProducts !== 0 &&
				i >= nextOffset - numberOfOnlyIndexableProducts
			);

			const isLazyLoadApplicable = isMobile ? i > 3 : i > 7; // Lazy Load on mWeb 4th Card Onwards, Lazy Load on dWeb 8th card Onwards.

			return (
				<LazyComponent
					target={isLazyLoadApplicable ? 'USER' : 'NONE'}
					key={productId}
				>
					<ConditionallyViewable $shouldShow={shouldShowCard}>
						<ProductCard
							cardIndex={i}
							priority={eagerLoadFirstImage && i === 0}
							fullWidthCards={isMobile}
							verticalGapBetweenCard
							parentIdentifier={parentIdentifier}
							{...props}
						/>
					</ConditionallyViewable>
				</LazyComponent>
			);
		});

	const {
		href,
		query: { lang },
	} = location;
	const query = keepKeysBasedOnConstant(
		getQueryObject({
			search: pageSortingParams,
		}),
		personaAffinityId
			? PERSONA_PAGE_FILTER_AND_PAGINATION_KEYS
			: CATEGORY_PAGE_DEFAULT_SORTING_PARAMS,
	);
	// @ts-expect-error TS(2339): Property 'limit' does not exist on type '{}'.
	const { limit = NEXT_NEW_PRODUCTS_PAGINATION } = query;
	const nextPageLimit = limit
		? Number(limit) + NEXT_NEW_PRODUCTS_PAGINATION
		: NEXT_NEW_PRODUCTS_PAGINATION;
	const nextPageAPIQueryObj = Object.assign({}, query, {
		offset: 0,
		limit: nextPageLimit,
	});
	const nextPageAPIQueryObjForBot = Object.assign({}, query, {
		offset: nextPageLimit - NEXT_NEW_PRODUCTS_PAGINATION,
		limit: nextPageLimit,
	});
	const nextPageAPIQuery = getStringifiedQueryFromObject(nextPageAPIQueryObj);
	const nextPageAPIQueryForBot = getStringifiedQueryFromObject(
		nextPageAPIQueryObjForBot,
	);
	const nextPageUrlForBot = `${href}?${nextPageAPIQueryForBot}`;
	const onShowMoreClick = (e: MouseEvent) => {
		e.preventDefault();
		setPageSortingParams(nextPageAPIQuery);

		if (personaAffinityId) {
			showMoreClickCallback(nextPageAPIQueryObj);
		} else
			showMoreClickCallback({
				cityCode,
				queryParams: nextPageAPIQuery,
				limit: nextPageLimit,
				nextPageUrl: null,
				categoryId,
			});

		trackEvent({
			eventName: 'Pagination Clicked',
			Type: 'Show More',
			'Next Items Count':
				nextPageLimit > totalItems
					? Math.max(
							totalItems - limit + numberOfOnlyIndexableProducts,
							0,
					  )
					: NEXT_NEW_PRODUCTS_PAGINATION,
		});
		// Remove this after final testing
		// @ts-expect-error TS(2554): Expected 3 arguments, but got 2.
		replacePageQuery(nextPageAPIQueryObj, false);
	};
	const productListWrapperClass = classNames({
		'product-list-wrapper': true,
		'mobile-list-wrapper': isMobile,
	});
	const productGridWrapperClass = classNames({
		'product-grid-wrapper': true,
		'mobile-grid-wrapper': isMobile,
	});
	const loadingButtonClass = classNames({
		'margin-adjust': isFilterPage,
		'loading-state': isLoading && !isMobile,
		'loader-button-container': true,
		'is-mobile-loading-button': isMobile,
		'collection-grid-show-more': isMobile && isCollectionGrid,
	});
	return (
		<div className={productListWrapperClass}>
			<div className={productGridWrapperClass}>{getProductCards()}</div>
			{!showMoreItem && (
				<div className='display-flex'>
					{(!!nextOffset && nextOffset > 0) || isLoading ? (
						<LoadingButton
							text={strings.SHOW_MORE}
							isLoading={isLoading}
							nextPageUrl={nextPageUrlForBot}
							onClick={onShowMoreClick}
							classNames={loadingButtonClass}
							// @ts-expect-error TS(2322): Type '{ text: any; isLoading: any; nextPageUrl: st... Remove this comment to see the full error message
							isMobile={isMobile}
						/>
					) : null}
				</div>
			)}
		</div>
	);
};

export default ProductCardGrid;
