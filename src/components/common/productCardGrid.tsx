
import React from 'react';
import classNames from 'classnames';

import LoadingButton from 'Components/common/loadingButton';
/* Components/common/ */
import ProductCard from 'Components/common/productCardComponent';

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
	OLD_LAYOUT_COLLECTION_IDS,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

const ProductCardGrid = (props: any) => {
	const {
		cityCode,
		categoryId,
		location,
		nextOffset,
		showMoreItem,
		isLoading,
		productIds: inputProductIds,
		showCityName,
		pageSortingParams,
		showMoreClickCallback,
		isMobile,
		setPageSortingParams,
		collectionId,
		isCollectionGrid,
		totalItems,
		isFilterPage,
		eagerLoadFirstImage = false,
	} = props;
	const [stateProductIds, setStateProductIds] =
		React.useState(inputProductIds);
	React.useEffect(() => {
		setStateProductIds(
			inputProductIds.length === 0 ? stateProductIds : inputProductIds,
		);
	}, [inputProductIds]);
	const getProductCards = () => {
		return stateProductIds?.map((productId: any, i: any) => {
			const props = {
				id: productId,
				className: 'product-card-v2',
				showCityName,
			};
			return (
				<ProductCard
					key={productId}
					cardIndex={i}
					priority={eagerLoadFirstImage && i === 0}
					{...props}
					// @ts-expect-error TS(2769): No overload matches this call.
					fullWidthCards={isMobile}
					renderImageInServer={false}
					verticalGapBetweenCard
				/>
			);
		});
	};
	const {
		href,
		query: { lang },
	} = location;
	const query = keepKeysBasedOnConstant(
		getQueryObject({
			search: pageSortingParams,
		}),
		CATEGORY_PAGE_DEFAULT_SORTING_PARAMS,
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
	const onShowMoreClick = (e: any) => {
		e.preventDefault();
		setPageSortingParams(nextPageAPIQuery);

		let isOldLayoutCollection;
		if (collectionId) {
			isOldLayoutCollection = OLD_LAYOUT_COLLECTION_IDS.includes(
				Number(collectionId),
			);
		}

		!isCollectionGrid
			? showMoreClickCallback({
					cityCode,
					queryParams: nextPageAPIQuery,
					limit: nextPageLimit,
					nextPageUrl: null,
					categoryId,
			  })
			: showMoreClickCallback({
					id: collectionId,
					lang,
					params: nextPageAPIQuery,
					...(isOldLayoutCollection && {
						includeUnavailable: true,
						includeCarouselSections: true,
					}),
			  });
		trackEvent({
			eventName: 'Pagination Clicked',
			Type: 'Show More',
			'Next Items Count':
				nextPageLimit > totalItems
					? totalItems - limit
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
			{showMoreItem ? null : (
				<div className='display-flex'>
					{(nextOffset !== null && nextOffset > 0) || isLoading ? (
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
