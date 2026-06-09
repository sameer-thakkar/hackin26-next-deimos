import React, { useEffect, useMemo } from 'react';
import { shallow } from 'zustand/shallow';
import { getCurrentCityCode } from 'Zustand/slices/cities/utils';
import { useZStore } from 'Zustand/ZustandProvider';

import { PageSection } from '@headout/espeon/components/common/PageSection';
import {
	EOrientation,
	MiniProductCardLoader,
} from '@headout/espeon/components/MiniProductCard';

import { MiniVerticalCardFromId } from 'Components/mobile/miniProductCard/verticalCard';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import { createSanitisedIdentifer } from 'Utils/gen';
import { getProductCard, getRecentlyViewedProductIds } from 'Utils/stateUtils';
import { getHumanReadableStringFromSanitizedIdentifier } from 'Utils/stringUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { fetchRecentProductIdList } from 'Thunks/productList';

import { GLOBAL_CITY_CODE, PRODUCT_CARD_TYPE } from 'Constants/constants';

import {
	pageSectionContentOverrideStyles,
	productListWrapperStyles,
} from './styles';
import type { TRecentlyViewedSectionProps } from './types';

export const RecentlyViewedSection = ({
	onScrollIntoView,
	lang = 'en',
}: TRecentlyViewedSectionProps) => {
	const intl = useIntlAdapter();
	const dispatch = useAppDispatch();
	const cityCode = useZStore(getCurrentCityCode);
	const pageHeading = intl.t('CONTINUE_BOOKING');

	const parentIdentifier = useMemo(
		() => createSanitisedIdentifer(pageHeading),
		[pageHeading],
	);

	const humanReadableParentIdentifier = useMemo(
		() => getHumanReadableStringFromSanitizedIdentifier(parentIdentifier),
		[parentIdentifier],
	);

	let productIds = useAppSelector(
		state =>
			getRecentlyViewedProductIds(state, cityCode || GLOBAL_CITY_CODE)
				?.map((id: string | number) => getProductCard(state, id))
				?.map((p: any) => p?.id),
		shallow,
	);

	useEffect(() => {
		dispatch(
			fetchRecentProductIdList({
				lang,
				cityCode: cityCode || GLOBAL_CITY_CODE,
			}),
		);
	}, [cityCode, lang, dispatch]);

	const productCards = useMemo(
		() =>
			productIds?.map((id: string, index: number) => {
				const numericId = parseInt(id, 10);
				return id && !isNaN(numericId) ? (
					<MiniVerticalCardFromId
						id={numericId}
						key={id}
						parentIdentifier={humanReadableParentIdentifier}
						index={index}
						cardType={PRODUCT_CARD_TYPE.RECENTLY_VIEWED}
						enableProductCardViewEvent={false}
					/>
				) : (
					<MiniProductCardLoader
						key={index}
						orientation={EOrientation.Vertical}
					/>
				);
			}),
		[productIds, humanReadableParentIdentifier],
	);

	const pageSectionTrackingContext = useMemo(
		() => ({ onSectionViewed: onScrollIntoView }),
		[onScrollIntoView],
	);

	if (!productIds?.length) return null;
	return (
		<PageSection
			trackingContext={pageSectionTrackingContext}
			title={pageHeading}
			overrideStyles={{
				content: pageSectionContentOverrideStyles,
			}}
			data-qa-marker='recently-viewed-list-wrapper'
			data-qa-marker-title-container='recently-viewed-list-header'
			data-qa-marker-title='recently-viewed-list-title'
		>
			<div className={productListWrapperStyles}>{productCards}</div>
		</PageSection>
	);
};
