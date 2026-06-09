import { useCallback, useEffect, useMemo, useRef } from 'react';

import { ItemCarouselSection } from '@headout/espeon/components/ItemCarouselSection';

import LazyComponent from 'Components/common/lazyComponent';
import { ProductCardComponentV2 } from 'Components/common/productCardComponent';
import { TrackScrollIntoView } from 'Components/common/trackInViewWrapper';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import { trackEvent, trackSectionViews } from 'Utils/analytics';
import { createSanitisedIdentifer } from 'Utils/gen';
import { getProductFeedSortKey } from 'Utils/productUtils';
import {
	getProductCardV2,
	getProductListDataByCityCode,
} from 'Utils/stateUtils';
import { capitalizeOnlyFirstLetter } from 'Utils/stringUtils';
import { getWebPathString } from 'Utils/urlUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { fetchProductCardsByCityCode } from 'Thunks/productList';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';

import { ELEMENTS_TO_SHOW, PRODUCT_CARD_WIDTH } from './constants';
import {
	rootStyles,
	swiperSlidesOverrideStyles,
	swiperWrapperOverrideStyles,
} from './styles';
import type { TExperiencesSectionProps } from './types';

const ExperiencesSection = ({
	cityCode,
	lang,
	filterType,
	sortType,
	sectionTitle,
	sectionAnalyticsKey,
	minProductsToDisplay,
	className,
	showSeeAll = true,
	dataQaMarker,
	limit,
}: TExperiencesSectionProps) => {
	const intl = useIntlAdapter();
	const dispatch = useAppDispatch();
	const hasFetchedRef = useRef(false);

	const paramKey = getProductFeedSortKey({
		sortType,
		ids: [filterType],
	});

	const productListData = useAppSelector(state =>
		getProductListDataByCityCode(state, cityCode, paramKey),
	);
	const productIdList: number[] = productListData?.productIdList ?? [];

	const availableProductIds = useAppSelector(state =>
		productIdList.filter(
			(id: number) => getProductCardV2(state, id)?.listingPrice,
		),
	);

	// Reset fetch guard when city or filter combination changes
	useEffect(() => {
		hasFetchedRef.current = false;
	}, [cityCode, filterType, sortType]);

	useEffect(() => {
		if (!cityCode || productIdList.length > 0 || hasFetchedRef.current)
			return;
		hasFetchedRef.current = true;
		dispatch(
			fetchProductCardsByCityCode({
				cityCode,
				sortType,
				filterType,
				limit,
			}),
		);
	}, [cityCode, lang, productIdList.length, dispatch, sortType, filterType]);

	const toursLink = `${
		lang && lang !== 'en' ? `/${lang}` : ''
	}/tours/${getWebPathString(cityCode)}`;

	const parentIdentifier = createSanitisedIdentifer(sectionTitle);

	const handleSeeAllClick = useCallback(() => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.CITY_PAGE.SEE_ALL_CLICKED,
			[ANALYTICS_PROPERTIES.SECTION]: sectionAnalyticsKey,
		});
		window.open(toursLink, '_blank');
	}, [sectionAnalyticsKey, toursLink]);

	const handleArrowClick = useCallback(
		(direction: 'left' | 'right') => {
			trackEvent({
				eventName: ANALYTICS_EVENTS.CAROUSEL.CHEVRON_CLICKED,
				[ANALYTICS_PROPERTIES.DIRECTION]: capitalizeOnlyFirstLetter(
					direction === 'left' ? 'backward' : 'forward',
				),
				[ANALYTICS_PROPERTIES.SECTION]: sectionAnalyticsKey,
			});
		},
		[sectionAnalyticsKey],
	);

	const items = useMemo(
		() =>
			availableProductIds.map((productId: number, index: number) => (
				<LazyComponent
					target={index > 7 ? 'USER' : 'NONE'}
					key={productId}
				>
					<ProductCardComponentV2
						id={productId}
						className='product-card-v2'
						isProductPage={false}
						cardIndex={index}
						parentIdentifier={parentIdentifier}
					/>
				</LazyComponent>
			)),
		[availableProductIds, parentIdentifier],
	);

	if (availableProductIds.length < minProductsToDisplay) {
		return null;
	}

	return (
		<div
			className={`core-column-container ${className ?? ''}`}
			data-qa-marker={dataQaMarker}
		>
			<TrackScrollIntoView
				callback={trackSectionViews(
					ANALYTICS_EVENTS.CITY_PAGE.SECTION_VIEWED,
					sectionAnalyticsKey,
				)}
			>
				<ItemCarouselSection
					className='core-section-header-container'
					sectionTitle={sectionTitle}
					sectionTitleAs='h2'
					items={items}
					slidesToShow={ELEMENTS_TO_SHOW}
					slidesToScrollBy={ELEMENTS_TO_SHOW}
					overrideStyles={{
						root: rootStyles,
						swiperOverrideStyles: {
							wrapper: swiperWrapperOverrideStyles,
							slide: swiperSlidesOverrideStyles,
						},
					}}
					slideWidth={PRODUCT_CARD_WIDTH}
					showScrollArrows={
						availableProductIds.length > ELEMENTS_TO_SHOW
					}
					showSeeAll={
						showSeeAll &&
						availableProductIds.length > ELEMENTS_TO_SHOW
					}
					onSeeAllClick={handleSeeAllClick}
					labels={{
						seeAll: intl.t('CMN_SEE_ALL'),
					}}
					trackingContext={{
						onArrowClick: handleArrowClick,
					}}
				/>
			</TrackScrollIntoView>
		</div>
	);
};

export default ExperiencesSection;
