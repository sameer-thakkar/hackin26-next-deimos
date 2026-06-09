import { useEffect, useMemo, useRef } from 'react';
import classNames from 'classnames';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';
import type { TWithZustandStoreProps } from 'Zustand/hocs/withZustandStore';
import { getCurrentCityCode } from 'Zustand/slices/cities/utils';
import { useZStore } from 'Zustand/ZustandProvider';

import {
	Swiper,
	type TSwiperProps,
	type TSwiperRefActions,
} from '@headout/espeon/components/common/CustomSwiper';

import Conditional from 'Components/common/conditional';
import DummyProductCard from 'Components/common/dummyProductCard';
import FeedSectionHeader from 'Components/common/feedSectionHeader';
import ProductCardComponent from 'Components/common/productCardComponent';
import NavigationButtons from 'Components/desktop/navigationButtons';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import { useSwiperArrows } from 'Hooks/useSwiperArrows';
import { trackEvent } from 'Utils/analytics';
import { createSanitisedIdentifer } from 'Utils/gen';
import { getProductCard, getRecentlyViewedProductIds } from 'Utils/stateUtils';
import { capitalizeOnlyFirstLetter } from 'Utils/stringUtils';

import { fetchRecentProductIdList } from 'Thunks/productList';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { GLOBAL_CITY_CODE } from 'Constants/constants';

const ListWrapper = styled.div`
	width: calc(100% + 1.5rem);
	transform: translateX(-0.75rem);
	height: 100%;
	overflow: visible;
	margin-top: 1.25rem;
`;

type Props = {
	onScrollIntoView: any;
	className?: string;
	elementsToShow?: number;
	elementsToSlide?: number;
	lang?: string;
	title: string;
	currentCityCode: string;
	productIds: any[];
	fullWidthCards?: boolean;
	fetchProductIdListFromLocal: (cityCode?: string, lang?: string) => void;
} & TWithZustandStoreProps<string | null>;
const RecentlyViewedListWrapper = ({
	elementsToShow = 4,
	elementsToSlide = 2,
	onScrollIntoView,
	title,
	currentCityCode,
	fetchProductIdListFromLocal,
	productIds,
	lang,
}: Props) => {
	const recentlyViewedCarouselRef = useRef<TSwiperRefActions>(null);
	const { showLeftArrow, showRightArrow, onSlideChanged } = useSwiperArrows();

	useEffect(() => {
		fetchProductIdListFromLocal(currentCityCode, lang);
	}, [currentCityCode, lang, fetchProductIdListFromLocal]);

	if (!productIds.length) return null;

	const swiperSettings: Omit<TSwiperProps, 'children'> = {
		slidesToShow: elementsToShow,
		slidesToScrollBy: elementsToSlide,
		swiperRef: recentlyViewedCarouselRef,
		nextPrevControls: 'hide',
		onSlideChanged: onSlideChanged,
		ariaLabel: `Continue booking carousel. Use left and right arrow keys to navigate through experiences.`,
		slideFocusable: false,
	};

	const handlePrev = () => {
		recentlyViewedCarouselRef.current?.prevSlide();
		trackSwiperArrowClick('backward');
	};

	const handleNext = () => {
		recentlyViewedCarouselRef.current?.nextSlide();
		trackSwiperArrowClick('forward');
	};

	const trackSwiperArrowClick = (direction: 'forward' | 'backward') => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.CAROUSEL.CHEVRON_CLICKED,
			[ANALYTICS_PROPERTIES.DIRECTION]:
				capitalizeOnlyFirstLetter(direction),
			[ANALYTICS_PROPERTIES.SECTION]: title,
		});
	};

	return (
		<section
			data-qa-marker='qaid-recently-viewed-list-wrapper'
			className='core-column-container'
		>
			<FeedSectionHeader
				dataQAMarker='qaid-recently-viewed-list-header'
				onScrollIntoView={onScrollIntoView}
				title={title}
			>
				<Conditional if={productIds.length > elementsToShow}>
					<NavigationButtons
						showLeftArrow={showLeftArrow}
						showRightArrow={showRightArrow}
						prevSlide={handlePrev}
						nextSlide={handleNext}
					/>
				</Conditional>
			</FeedSectionHeader>
			<ListWrapper>
				<Swiper {...swiperSettings}>
					{productIds.map((id, index) => {
						const cardClassNames = classNames({
							'product-card-v2': id,
							'dummy-product-card': !id,
							'product-card-on-visible': true,
						});

						return id ? (
							<ProductCardComponent
								dataQAMarker={`qaid-recently-viewed-product-card-${index}`}
								key={id}
								cardIndex={index}
								id={id}
								className={cardClassNames}
								isRecentlyViewed
								parentIdentifier={createSanitisedIdentifer(
									title,
								)}
								isProductPage
							/>
						) : (
							<DummyProductCard
								className='product-card-wrap'
								key={index}
							/>
						);
					})}
				</Swiper>
			</ListWrapper>
		</section>
	);
};

const mapStateToProps = (state: any, ownProps: any) => {
	const cityCode = ownProps?.zState ?? GLOBAL_CITY_CODE;

	let productIds = getRecentlyViewedProductIds(
		state,
		cityCode ?? GLOBAL_CITY_CODE,
	);
	productIds =
		productIds
			?.map((id: any) => getProductCard(state, id))
			?.map((p: any) => p?.id) ?? [];

	return {
		productIds,
		currentCityCode: cityCode ?? GLOBAL_CITY_CODE,
	};
};

const mapDispatchToProps = (dispatch: any) => ({
	fetchProductIdListFromLocal(cityCode = GLOBAL_CITY_CODE, lang = 'en') {
		dispatch(
			fetchRecentProductIdList({
				cityCode,
				lang,
			}),
		);
	},
});

const selectRecentlyViewedListZState = getCurrentCityCode;

const ConnectedRecentlyViewedListWrapper = (ownProps: any) => {
	const zState = useZStore(selectRecentlyViewedListZState);
	const stateProps = useAppSelector((state: any) =>
		mapStateToProps(state, { ...ownProps, zState }),
	);
	const dispatch = useAppDispatch();
	const dispatchProps = useMemo(
		() => mapDispatchToProps(dispatch),
		// eslint-disable-next-line react-hooks/exhaustive-deps
		[dispatch],
	);
	return (
		<RecentlyViewedListWrapper
			{...ownProps}
			{...stateProps}
			{...dispatchProps}
		/>
	);
};

export default ConnectedRecentlyViewedListWrapper;
