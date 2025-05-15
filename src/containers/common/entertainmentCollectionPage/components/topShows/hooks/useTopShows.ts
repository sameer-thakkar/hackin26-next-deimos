import { useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/router';

import { type TProduct } from '@headout/espeon/types';

import type { TUseTopShowsProps } from 'Containers/common/entertainmentCollectionPage/components/topShows/types';
import {
	ENTERTAINMENT_COLLECTION_PAGE_TOP_SHOWS_DEFAULT_CARDS_TO_FETCH,
	ENTERTAINMENT_COLLECTION_PAGE_TOP_SHOWS_DEFAULT_LIMIT,
	ENTERTAINMENT_COLLECTION_PAGE_TOP_SHOWS_DEFAULT_OFFSET,
	ENTERTAINMENT_COLLECTION_PAGE_TOP_SHOWS_PRODUCT_LIST_IDENTIFIER,
} from 'Containers/common/entertainmentCollectionPage/constants';

import { getProductFeedSortKey } from 'Utils/productUtils';
import {
	getProductCardV2,
	getProductsByCollectionId,
} from 'Utils/stateUtils';

import { bulkFetchProductExtendedMedia } from 'Thunks/product';
import { fetchProductCardsByCollectionId } from 'Thunks/productList';

import { SORT_MODE_KEY } from 'Constants/constants';

export const useTopShows = ({
	collectionId,
	isMobile = false,
	isBot = false,
}: TUseTopShowsProps) => {
	const router = useRouter();
	const dispatch = useDispatch();

	const defaultLimit =
		ENTERTAINMENT_COLLECTION_PAGE_TOP_SHOWS_DEFAULT_LIMIT[
			isMobile ? 'mweb' : 'dweb'
		];
	const defaultOffset =
		ENTERTAINMENT_COLLECTION_PAGE_TOP_SHOWS_DEFAULT_OFFSET[
			isMobile ? 'mweb' : 'dweb'
		];
	const cardsToFetch =
		ENTERTAINMENT_COLLECTION_PAGE_TOP_SHOWS_DEFAULT_CARDS_TO_FETCH[
			isMobile ? 'mweb' : 'dweb'
		];

	const {
		limit: queryLimit = defaultLimit,
		offset: queryOffset = defaultOffset,
	} = router.query;

	const paramKey = useMemo(
		() =>
			getProductFeedSortKey({
				sortType: SORT_MODE_KEY.POPULARITY,
				ids: [
					ENTERTAINMENT_COLLECTION_PAGE_TOP_SHOWS_PRODUCT_LIST_IDENTIFIER,
				],
			}),
		[],
	);

	const productListData = useSelector(state =>
		getProductsByCollectionId(state, collectionId, paramKey),
	);

	const {
		productIdList: productCardTGIDList,
		total: productListTotal,
		nextUrl,
	} = productListData || {};

	const productCardsDataRedux: Array<TProduct> = useSelector(state => {
		return productCardTGIDList?.map((id: string) =>
			getProductCardV2(state, id),
		);
	});

	const [limit, setLimit] = useState(!isBot ? defaultLimit : queryLimit);
	const [offset, setOffset] = useState(!isBot ? defaultOffset : queryOffset);
	const [productCardsData, setProductCardsData] = useState<Array<TProduct>>(
		productCardsDataRedux,
	);
	const [isFetching, setIsFetching] = useState(false);
	const [shouldFetchExtendedMedia, setShouldFetchExtendedMedia] =
		useState(false);
	const [enableScrollTo, setEnableScrollTo] = useState(false);
	const lastFetchedProductCardIndex = useRef<number>(0);

	const getNextOffset = () => {
		return Number(offset) + Number(limit);
	};

	const getNextLimit = () => {
		return Number(cardsToFetch);
	};

	const fetchMoreProducts = async () => {
		setIsFetching(true);
		const newOffset = getNextOffset();
		setOffset(newOffset);
		const newLimit = getNextLimit();
		setLimit(newLimit);
		lastFetchedProductCardIndex.current = productCardsData.length - 1;
		setEnableScrollTo(true);

		await dispatch(
			fetchProductCardsByCollectionId({
				collectionId,
				limit: Number(newLimit),
				offset: Number(newOffset),
				productFeedKeyIdentifier:
					ENTERTAINMENT_COLLECTION_PAGE_TOP_SHOWS_PRODUCT_LIST_IDENTIFIER,
				nextPage: true,
			}),
		);
		setShouldFetchExtendedMedia(true);
	};

	const fetchExtendedMedia = async () => {
		if (productCardTGIDList?.length > 0 && shouldFetchExtendedMedia) {
			const newTgids = productCardTGIDList.filter(
				(id: string) =>
					!productCardsData
						.map(product => Number(product.id))
						.includes(Number(id)),
			);
			if (newTgids.length > 0) {
				await dispatch(
					bulkFetchProductExtendedMedia({
						productIds: newTgids,
					}),
				);
			}
		}
		setShouldFetchExtendedMedia(false);
		setTimeout(() => {
			// allows for smooth transition -> between having verticalImage and before that
			setIsFetching(false);
			setProductCardsData([...productCardsDataRedux]);
		}, 0);
	};

	const getProductIDToScrollTo = () => {
		const index = Math.min(
			lastFetchedProductCardIndex.current + 1,
			productCardsData.length - 1,
		);
		return productCardsData[index]?.id;
	};

	useEffect(() => {
		fetchExtendedMedia();
	}, [shouldFetchExtendedMedia]);

	return {
		productCardsData,
		isFetching,
		fetchMoreProducts,
		total: productListTotal,
		remainingProductsCount: productListTotal - productCardsData.length,
		canFetchMore: !!nextUrl,
		scrollToProductId: getProductIDToScrollTo(),
		limit: isBot ? getNextLimit() : limit,
		offset: isBot ? getNextOffset() : offset,
		enableScrollTo,
	};
};
