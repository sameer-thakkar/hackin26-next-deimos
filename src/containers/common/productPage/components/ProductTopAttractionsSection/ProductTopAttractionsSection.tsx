import dynamic from 'next/dynamic';

import { DEFAULT_LANGUAGE } from '@headout/espeon/constants/localisation';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import { useFetchQuery } from 'Hooks/useFetchQuery';
import {
	getCollectionCardIdsByCityCode,
	isBot as selectIsBot,
} from 'Utils/stateUtils';

import { fetchCollections } from 'Thunks/collections';

import { ProductTopAttractionsSectionSkeleton } from './components/ProductTopAttractionsSectionSkeleton';
import type { TProductTopAttractionsSectionProps } from './types';

const MobileTopAttractionSection = dynamic(
	() =>
		import(
			/* webpackChunkName: "MobileTopAttractionSection" */ 'Components/mobile/topAttractionSection'
		),
);
const DesktopTopAttractionSection = dynamic(
	() =>
		import(
			/* webpackChunkName: "DesktopTopAttractionSection" */ 'Components/desktop/topAttractionSection'
		),
);

export const ProductTopAttractionsSection = ({
	cityCode,
	cityName,
	currentCollectionId,
	hasTransparentBackground,
	isMobile = false,
	lang = DEFAULT_LANGUAGE,
	showPrice,
}: TProductTopAttractionsSectionProps) => {
	const dispatch = useAppDispatch();
	const isBotRequest = useAppSelector(selectIsBot);
	const collectionIds = useAppSelector(state =>
		cityCode ? getCollectionCardIdsByCityCode(state, cityCode) : undefined,
	);
	const visibleCollectionIds = (collectionIds || []).filter(
		(collectionId: number | string) =>
			String(collectionId) !== String(currentCollectionId),
	);

	const { loading } = useFetchQuery(
		[cityCode, lang],
		() =>
			Promise.resolve(
				dispatch(
					fetchCollections({
						cityCode,
						lang,
						limit: 12,
					}),
				),
			),
		{
			enabled:
				!isBotRequest &&
				Boolean(cityCode) &&
				collectionIds === undefined,
		},
	);

	if (!isBotRequest && (loading || collectionIds === undefined)) {
		return (
			<ProductTopAttractionsSectionSkeleton
				hasTransparentBackground={hasTransparentBackground}
				isMobile={isMobile}
			/>
		);
	}

	if (!visibleCollectionIds.length) {
		return null;
	}

	const Component = isMobile
		? MobileTopAttractionSection
		: DesktopTopAttractionSection;

	return (
		<Component
			cityName={cityName}
			lang={lang}
			cityCode={cityCode}
			currentCollectionId={
				currentCollectionId != null
					? String(currentCollectionId)
					: undefined
			}
			hasTransparentBackground={hasTransparentBackground}
			showPrice={showPrice}
			{...(isMobile
				? {
						overrideStyles: {
							feedSectionHeader: {
								paddingLeft: 0,
								paddingRight: 0,
							},
						},
				  }
				: {})}
		/>
	);
};
