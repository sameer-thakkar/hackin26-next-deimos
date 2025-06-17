import { useEffect, useMemo, useRef } from 'react';
import Marquee from 'react-light-marquee';
import { useDispatch, useSelector } from 'react-redux';

import { Text } from '@headout/eevee';

import { TrackScrollIntoView } from 'Components/common/trackInViewWrapper';

import StarIcon from 'Assets/svg/starIcon';

import useOnScreen from 'Hooks/useOnScreen';
import { getProductFeedSortKey } from 'Utils/productUtils';
import {
	getCurrentCityCode,
	getProductCardV2,
	getProductIdListByCityCode,
} from 'Utils/stateUtils';

import { fetchProductCardsByCityCode } from 'Thunks/productList';

import {
	CITY_FILTER_TYPE,
	PRODUCT_CARD_TYPE,
	SORT_TYPE,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import type { TProductCardDataV2 } from '../miniProductCard/types';
import MiniVerticalCard from '../miniProductCard/verticalCard';
import MobileCarousel from '../mobileCarousel';

import { sectionStyles } from './styles';

const TopOffers = ({
	onScrollIntoView,
}: {
	onScrollIntoView?: (ref: any) => void;
}) => {
	const offerLabels = [
		strings.SAVE_AT_LEAST_10,
		strings.TOP_OFFERS,
		strings.GUARANTEED_SAVINGS,
	];
	const styles = sectionStyles();
	const cityCode = useSelector(state => getCurrentCityCode(state));
	const paramKey = getProductFeedSortKey({
		sortType: SORT_TYPE.POPULARITY,
		ids: [CITY_FILTER_TYPE.CITY_TOP_OFFERS],
	});
	const productCardsData: TProductCardDataV2[] = useSelector(
		state =>
			getProductIdListByCityCode(state, cityCode, paramKey)?.map(
				(id: number) => getProductCardV2(state, id),
			) || [],
	);
	const wrapperRef = useRef<HTMLDivElement | null>(null);
	const isOnScreen = useOnScreen({
		ref: wrapperRef,
		options: { threshold: 1 },
	});
	const dispatch = useDispatch();
	useEffect(() => {
		if (!productCardsData?.length) {
			dispatch(
				fetchProductCardsByCityCode({
					limit: 6,
					offset: 0,
					cityCode,
					filterType: CITY_FILTER_TYPE.CITY_TOP_OFFERS,
				}),
			);
		}
	}, [productCardsData]);

	const memoizedProductCardsData = useMemo(() => {
		return productCardsData
			?.slice(0, 6)
			?.filter(
				productCardData => productCardData.listingPrice.bestDiscount,
			);
	}, [productCardsData]);

	return (
		<div className={styles.container}>
			<TrackScrollIntoView callback={onScrollIntoView}>
				<h2 className={styles.title + ' core-section-header-container'}>
					{strings.DEAL_OR_NO_DEAL}
				</h2>
			</TrackScrollIntoView>
			<MobileCarousel gridSpace='small'>
				{memoizedProductCardsData?.map((productCardData, index) => (
					<MiniVerticalCard
						index={index}
						key={index}
						parentIdenfitier='Top Offers'
						cardType={PRODUCT_CARD_TYPE.TOP_OFFERS}
						{...productCardData}
					/>
				))}
			</MobileCarousel>
			<div ref={wrapperRef} className={styles.marqueeContainer}>
				<Marquee
					id='topoffers'
					direction='left'
					play={isOnScreen}
					initialSlideIndex={0}
				>
					{offerLabels.map((label, index) => (
						<div
							key={index}
							className={styles.marqueeLabelContainer}
						>
							<Text
								key={index}
								as='span'
								color='semantic.text.white'
								textStyle={'ui.label.small.heavy'}
								className={styles.marqueeLabel}
							>
								{label}
							</Text>
							<StarIcon />
						</div>
					))}
				</Marquee>
			</div>
		</div>
	);
};

export default TopOffers;
