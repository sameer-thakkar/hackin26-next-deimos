import React, { useEffect, useMemo, useRef } from 'react';
import classNames from 'classnames';
import { getCurrentCityCode as getZCurrentCityCode } from 'Zustand/slices/cities/utils';
import type { TStoreState } from 'Zustand/type';
import { useZStore } from 'Zustand/ZustandProvider';

import { Text } from '@headout/eevee';
import { css } from '@headout/pixie/css';

import DummyProductCard from 'Components/common/dummyProductCard';
import Heading from 'Components/common/heading';
import ProductCardComponent from 'Components/common/productCardComponent';
import { TrackScrollIntoView } from 'Components/common/trackInViewWrapper';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import { trackEvent } from 'Utils/analytics';
import { createSanitisedIdentifer } from 'Utils/gen';
import { getProductCard, getRecentlyViewedProductIds } from 'Utils/stateUtils';
import { getHumanReadableStringFromSanitizedIdentifier } from 'Utils/stringUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { fetchRecentProductIdList } from 'Thunks/productList';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { GLOBAL_CITY_CODE } from 'Constants/constants';

const headingStyles = css({
	marginBlockStart: '[0]!',
});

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
}: Props) => {
	const intl = useIntlAdapter();
	const productListRef = useRef(null);

	useEffect(() => {
		fetchProductIdListFromLocal(currentCityCode, lang);
	}, [currentCityCode, lang, fetchProductIdListFromLocal]);

	if (!productIds.length) return null;

	const productGripWrapperClass = classNames({
		'product-grid-wrapper': true,
		'vertical-list': showAsVerticalList,
	});

	const pageHeading = intl.t('CONTINUE_BOOKING');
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
					className={`feed-elements-heading ${headingStyles}`}
				>
					<Text as='h2' textStyle='heading.regular'>
						{pageHeading}
					</Text>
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
								<DummyProductCard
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
const mapStateToProps = (state: any, ownProps: any) => {
	const zState = ownProps?.zState ?? {};
	const cityCode = getZCurrentCityCode(zState);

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
				lang,
				cityCode,
			}),
		);
	},
});

const selectRecentlyViewedListWrapperZState = (state: TStoreState) => ({
	currentCityCode: getZCurrentCityCode(state),
});

const ConnectedRecentlyViewedListWrapper = (ownProps: any) => {
	const zState = useZStore(selectRecentlyViewedListWrapperZState);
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
