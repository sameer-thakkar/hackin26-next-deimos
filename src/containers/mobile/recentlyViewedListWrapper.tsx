import React, { useEffect, useRef } from 'react';
import { connect } from 'react-redux';
import classNames from 'classnames';

import DummyProductCard from 'Components/common/dummyProductCard';
import Heading from 'Components/common/heading';
import LH2 from 'Components/common/localizedTags/localizedHeading2';
import ProductCardComponent from 'Components/common/productCardComponent';
import { TrackScrollIntoView } from 'Components/common/trackInViewWrapper';
import { MiniVerticalCardWithV1Data } from 'Components/mobile/miniProductCard/verticalCard';
import { MiniVerticalProductCardSkeleton } from 'Components/mobile/miniProductCard/verticalCard/skeleton';

import { trackEvent } from 'Utils/analytics';
import { createSanitisedIdentifer } from 'Utils/gen';
import {
	getCurrentCityCode,
	getProductCard,
	getRecentlyViewedProductIds,
} from 'Utils/stateUtils';
import { getHumanReadableStringFromSanitizedIdentifier } from 'Utils/stringUtils';

import { fetchRecentProductIdList } from 'Thunks/productList';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { GLOBAL_CITY_CODE, PRODUCT_CARD_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

type Props = {
	onScrollIntoView: any;
	className?: string;
	showAsVerticalList?: boolean;
	currentCityCode: string;
	fetchProductIdListFromLocal: (cityCode?: string, lang?: string) => void;
	productIds: any[];
	fullWidthCards?: boolean;
	lang?: string;
	showUpdatedProductCard?: boolean;
	showMiniProductCard?: boolean;
};
const RecentlyViewedListWrapper = ({
	onScrollIntoView,
	showAsVerticalList,
	className,
	currentCityCode,
	fetchProductIdListFromLocal,
	productIds,
	fullWidthCards,
	lang = 'en',
	showUpdatedProductCard = false,
	showMiniProductCard = false,
}: Props) => {
	const productListRef = useRef(null);

	useEffect(() => {
		fetchProductIdListFromLocal(currentCityCode, lang);
	}, [currentCityCode, lang, fetchProductIdListFromLocal]);

	if (!productIds.length) return null;

	const productGripWrapperClass = classNames({
		'product-grid-wrapper': true,
		'vertical-list': showAsVerticalList,
		'mini-product-card-list': showMiniProductCard,
	});

	const pageHeading = strings.CTP_CFP_RECENTLY_CHECKED;
	const parentIdentifier = createSanitisedIdentifer(pageHeading);
	const trackViewExperienceCard = ({
		id,
		cardIndex,
		cardData,
	}: {
		id: string | number;
		cardIndex: number;
		cardData: any;
	}) => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.EXPERIENCE_CARD_VIEWED,
			[ANALYTICS_PROPERTIES.TGID]: id,
			[ANALYTICS_PROPERTIES.EXPERIENCE_NAME]: cardData.name,
			[ANALYTICS_PROPERTIES.SECTION]:
				getHumanReadableStringFromSanitizedIdentifier(parentIdentifier),
			[ANALYTICS_PROPERTIES.RANKING]: cardIndex + 1,
			[ANALYTICS_PROPERTIES.CITY]: cardData.cityCode,
			...(cardData.primaryCollection?.id
				? {
						[ANALYTICS_PROPERTIES.COLLECTION_ID]:
							cardData.primaryCollection.id,
				  }
				: {}),
			...(cardData.primaryCategory?.id
				? {
						[ANALYTICS_PROPERTIES.CATEGORY_ID]:
							cardData.primaryCategory.id,
				  }
				: {}),
		});
	};

	return (
		<TrackScrollIntoView callback={onScrollIntoView}>
			<div
				data-qa-marker='recently-viewed-list-wrapper'
				className='feed-container no-top-padding core-section-header-container'
			>
				<Heading
					dataQAMarker='recently-viewed-list-header'
					className='feed-elements-heading '
				>
					<LH2 className={'heading-text'}>{pageHeading}</LH2>
				</Heading>
				<div
					ref={productListRef}
					className={`product-list-wrapper ${className || ''}`}
				>
					<div className={productGripWrapperClass}>
						{productIds.map((id: any, index: any) => {
							const cardClassNames = classNames({
								'product-card-v2': id,
								'dummy-product-card': !id,
								'full-width-mobile-card': fullWidthCards,
								'product-card-on-visible': true,
								'product-card-v3': showUpdatedProductCard,
							});

							return id ? (
								!showMiniProductCard ? (
									<ProductCardComponent
										dataQAMarker={`recently-viewed-product-card-${index}`}
										key={id}
										cardIndex={index}
										id={id}
										className={cardClassNames}
										fullWidthCards={fullWidthCards}
										isRecentlyViewed
										isCardInCarousel
										parentIdentifier={parentIdentifier}
										onCardVisible={trackViewExperienceCard}
										showUpdatedProductCard={
											showUpdatedProductCard
										}
									/>
								) : (
									<MiniVerticalCardWithV1Data
										id={id}
										key={id}
										parentIdenfitier={parentIdentifier}
										index={index}
										cardType={
											PRODUCT_CARD_TYPE.RECENTLY_VIEWED
										}
									/>
								)
							) : !showMiniProductCard ? (
								<DummyProductCard
									className='product-card-wrap'
									key={index}
								/>
							) : (
								<MiniVerticalProductCardSkeleton
									className='product-card-wrap'
									key={index}
								/>
							);
						})}
					</div>
				</div>
			</div>
		</TrackScrollIntoView>
	);
};
const mapStateToProps = (state: any) => {
	const cityCode = getCurrentCityCode(state);

	let productIds = getRecentlyViewedProductIds(
		state,
		cityCode || GLOBAL_CITY_CODE,
	);
	productIds =
		productIds
			?.map((id: any) => getProductCard(state, id))
			?.map((p: any) => p?.id) ?? [];

	return {
		productIds,
		currentCityCode: cityCode || GLOBAL_CITY_CODE,
	};
};

const mapDispatchToProps = (dispatch: any) => ({
	fetchProductIdListFromLocal(cityCode = GLOBAL_CITY_CODE, lang = 'en') {
		dispatch(
			fetchRecentProductIdList({
				lang,
				cityCode,
			}),
		);
	},
});

export default connect(
	mapStateToProps,
	mapDispatchToProps,
)(RecentlyViewedListWrapper);
