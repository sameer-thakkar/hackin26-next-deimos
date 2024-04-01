import React, { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import classNames from 'classnames';

import Conditional from 'Components/common/conditional';
import LazyComponent from 'Components/common/lazyComponent';
import LoadingButton from 'Components/common/loadingButton';

import { trackEvent } from 'Utils/analytics';
import { scrollElementToBelowHeader } from 'Utils/gen';
import {
	getQueryObject,
	getStringifiedQueryFromObject,
	keepKeysBasedOnConstant,
	replacePageQuery,
} from 'Utils/urlUtils';
import { isNumber } from 'Utils/validationUtils';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	CATEGORY_PAGE_DEFAULT_SORTING_PARAMS,
	CITY_CATEGORY_PAGE_FILTER_AND_PAGINATION_KEYS,
	NEXT_NEW_PRODUCTS_PAGINATION,
	PERSONA_PAGE_FILTER_AND_PAGINATION_KEYS,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

const ProductCard = dynamic(
	() => import('Components/common/productCardComponent'),
);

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
	isCityCategoryPage?: boolean;
	selectedSubCategoryIds?: number[];
	showCollapseAllBtn?: boolean;
	autoScrollToLastProductCard?: boolean;
	sectionHeadingHTMLElement?: HTMLElement | null;
	cardsToLoad?: number;
	expandScrollOffset?: number;
	collapseScrollOffset?: number;
};

let INITIAL_LIMIT_PAGINATION = NEXT_NEW_PRODUCTS_PAGINATION;
let LAST_PRODUCT_CARD_ID: number;
let USE_EXPAND_AUTO_SCROLL_FLAG = false;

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
		isCityCategoryPage,
		selectedSubCategoryIds,
		showCollapseAllBtn,
		autoScrollToLastProductCard,
		cardsToLoad = NEXT_NEW_PRODUCTS_PAGINATION,
		sectionHeadingHTMLElement,
		expandScrollOffset,
		collapseScrollOffset,
	} = props;
	const EXPAND_SCROLL_OFFSET = expandScrollOffset
		? expandScrollOffset
		: isMobile
		? 115
		: 210;
	const COLLAPSE_SCROLL_OFFSET = collapseScrollOffset
		? collapseScrollOffset
		: isMobile
		? 94
		: 112;

	const [currentProductIds, setCurrentProductIds] =
		useState<number[]>(latestProductIds);
	const [hasCollapsed, setHasCollapsed] = useState(false);
	const [hasUsedShowMore, setHasUsedShowMore] = useState(false);
	const [showMoreClickCount, setShowMoreClickCount] = useState(1);

	useEffect(() => {
		setCurrentProductIds(
			latestProductIds.length === 0
				? currentProductIds
				: latestProductIds,
		);
	}, [latestProductIds]);

	useEffect(() => {
		// Resetting click count as soon as the filters change
		setShowMoreClickCount(1);
	}, [selectedSubCategoryIds]);

	useEffect(() => {
		// Auto Focuses on the latest card
		if (
			currentProductIds?.length &&
			autoScrollToLastProductCard &&
			LAST_PRODUCT_CARD_ID &&
			USE_EXPAND_AUTO_SCROLL_FLAG
		) {
			scrollToProductCardById(LAST_PRODUCT_CARD_ID);
		}
		LAST_PRODUCT_CARD_ID = currentProductIds[currentProductIds.length - 1];
		USE_EXPAND_AUTO_SCROLL_FLAG = false;
	}, [currentProductIds]);

	const scrollToProductCardById = (productCardId: number) => {
		const productCardElem = document.getElementById(
			`product-card-container-${productCardId}`,
		);

		const productCardElemBoundingRect =
			productCardElem?.getBoundingClientRect();

		if (productCardElemBoundingRect) {
			setTimeout(() => {
				window.scrollTo({
					top:
						window.scrollY +
						productCardElemBoundingRect.top +
						productCardElemBoundingRect.height -
						EXPAND_SCROLL_OFFSET,

					behavior: 'smooth',
				});
			}, 100);
		}
	};

	const getProductCards = () => {
		return currentProductIds?.map((productId: number, i: number) => {
			const props = {
				id: productId,
				className: 'product-card-v2',
				showCityName,
			};

			const isLazyLoadApplicable = isMobile ? i > 3 : i > 7; // Lazy Load on mWeb 4th Card Onwards, Lazy Load on dWeb 8th card Onwards.

			return (
				<LazyComponent
					target={isLazyLoadApplicable ? 'USER' : 'NONE'}
					key={productId}
					id={`product-card-container-${productId}`}
				>
					<ProductCard
						cardIndex={i}
						priority={eagerLoadFirstImage && i === 0}
						fullWidthCards={isMobile}
						verticalGapBetweenCard
						parentIdentifier={parentIdentifier}
						isOnProductCardGrid
						{...props}
					/>
				</LazyComponent>
			);
		});
	};

	const { href } = location;

	const getConstantQueryParamKeys = () => {
		if (personaAffinityId) {
			return PERSONA_PAGE_FILTER_AND_PAGINATION_KEYS;
		} else if (isCityCategoryPage) {
			return CITY_CATEGORY_PAGE_FILTER_AND_PAGINATION_KEYS;
		} else {
			return CATEGORY_PAGE_DEFAULT_SORTING_PARAMS;
		}
	};

	const query: Record<string, any> = keepKeysBasedOnConstant(
		getQueryObject({
			search: pageSortingParams,
		}),
		getConstantQueryParamKeys(),
	);

	let { limit, offset: pageOffset = 0 } = query;

	if (!isNumber(limit)) {
		limit = cardsToLoad;
	}

	useEffect(() => {
		INITIAL_LIMIT_PAGINATION = limit;
	}, []);

	const nextPageLimit = limit ? Number(limit) + cardsToLoad : cardsToLoad;
	const nextPageOffsetForBots = Number(pageOffset) + cardsToLoad;
	const nextPageAPIQueryObj = Object.assign({}, query, {
		offset: 0,
		limit: nextPageLimit,
	});
	const nextPageAPIQueryObjForBot = Object.assign({}, query, {
		offset: nextPageOffsetForBots,
		limit: cardsToLoad,
	});
	const nextPageAPIQuery = getStringifiedQueryFromObject(nextPageAPIQueryObj);
	const nextPageAPIQueryForBot = getStringifiedQueryFromObject(
		nextPageAPIQueryObjForBot,
	);
	const nextPageUrlForBot = `${href}?${nextPageAPIQueryForBot}`;

	const onShowMoreClick = (e: MouseEvent) => {
		e.preventDefault();
		setPageSortingParams(nextPageAPIQuery);
		setHasCollapsed(false);
		setHasUsedShowMore(true);
		USE_EXPAND_AUTO_SCROLL_FLAG = true;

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
			eventName: ANALYTICS_EVENTS.PAGINATION_CLICKED,
			[ANALYTICS_PROPERTIES.TYPE]: 'Show More',
			'Next Items Count':
				nextPageLimit > totalItems
					? Math.max(totalItems - limit, 0)
					: cardsToLoad,
			[ANALYTICS_PROPERTIES.CLICK_COUNT]: showMoreClickCount,
		});
		setShowMoreClickCount(prevCount => prevCount + 1);
		let finalPageQueryObj: Record<string, any> = {
			...nextPageAPIQueryObj,
		};
		if (isCityCategoryPage && selectedSubCategoryIds?.length) {
			finalPageQueryObj = {
				...finalPageQueryObj,
				subCategoryIds: selectedSubCategoryIds.join(', '),
			};
		}

		replacePageQuery(finalPageQueryObj, false, {});
	};

	const onCollapseAllClick = (e: MouseEvent) => {
		e.preventDefault();
		let initialPageAPIQueryObj: Record<string, any> = {
			...nextPageAPIQueryObj,
			offset: 0,
			limit: INITIAL_LIMIT_PAGINATION,
		};
		const initialPageAPIQuery = getStringifiedQueryFromObject(
			initialPageAPIQueryObj,
		);
		setPageSortingParams(initialPageAPIQuery);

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

		if (isCityCategoryPage && selectedSubCategoryIds?.length) {
			initialPageAPIQueryObj = {
				...initialPageAPIQueryObj,
				subCategoryIds: selectedSubCategoryIds.join(', '),
			};
		}
		setHasCollapsed(true);
		setShowMoreClickCount(1);
		trackEvent({
			eventName: ANALYTICS_EVENTS.PAGINATION_CLICKED,
			[ANALYTICS_PROPERTIES.TYPE]: 'Collapse All',
		});

		if (autoScrollToLastProductCard && sectionHeadingHTMLElement) {
			scrollElementToBelowHeader(
				sectionHeadingHTMLElement,
				COLLAPSE_SCROLL_OFFSET,
				isMobile,
			);
		}

		replacePageQuery(initialPageAPIQueryObj, false, {});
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
					{(!!nextOffset && nextOffset > 0) ||
					isLoading ||
					hasCollapsed ? (
						<LoadingButton
							text={strings.SHOW_MORE}
							isLoading={isLoading}
							nextPageUrl={nextPageUrlForBot}
							onClick={onShowMoreClick}
							classNames={loadingButtonClass}
							// @ts-expect-error TS(2322): Type '{ text: any; isLoading: any; nextPageUrl: st... Remove this comment to see the full error message
							isMobile={isMobile}
						/>
					) : (
						<Conditional if={hasUsedShowMore && showCollapseAllBtn}>
							<LoadingButton
								text={strings.COLLAPSE_ALL}
								onClick={onCollapseAllClick}
								classNames={loadingButtonClass}
								// @ts-expect-error TS(2322): Type '{ text: any; isLoading: any; nextPageUrl: st... Remove this comment to see the full error message
								isMobile={isMobile}
							/>
						</Conditional>
					)}
				</div>
			)}
		</div>
	);
};

export default ProductCardGrid;
