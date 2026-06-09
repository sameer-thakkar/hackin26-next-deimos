import { useCallback, useMemo } from 'react';
import Link from 'next/link';
import { getCurrentCityCode } from 'Zustand/slices/cities/utils';
import { useZStore } from 'Zustand/ZustandProvider';

import { Icon, Text } from '@headout/eevee';
import { PageSection } from '@headout/espeon/components/common/PageSection';
import SvgChevronRight from '@headout/onix/web/ui/chevron/stroke/ChevronRight';

import { getProductListParamKey } from 'Containers/mobile/cityPage/utils';

import { useAppSelector } from 'Hooks/useAppSelector';
import { trackEvent } from 'Utils/analytics';
import { getCurrentLanguageCode } from 'Utils/stateUtils';
import { getWebPathString } from 'Utils/urlUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	ENTITY_TYPE,
} from 'Constants/analytics';
import { PRODUCT_CARD_TYPE } from 'Constants/constants';

import { ProductCardWrapper } from './components/ProductCardWrapper';
import { MIN_EXPERIENCES_REQUIRED_TO_SHOW_SECTION } from './constants';
import {
	chevronRightIcon,
	experiencesSectionProductListStyles,
	pageSectionContentOverrideStyles,
	viewAllLinkStyles,
} from './styles';

type TProps = {
	sectionTitle: string;
	entityType: string;
	entityId: string;
	sortType: string;
	filterType: string;
	enableProductCardViewEvent?: boolean;
	onScrollIntoView?: (ref: any, sectionTitle: string) => void;
};
const ExperiencesSection = ({
	sectionTitle,
	entityType,
	entityId,
	sortType,
	filterType,
	enableProductCardViewEvent = true,
	onScrollIntoView,
}: TProps) => {
	const intl = useIntlAdapter();
	const paramKey = getProductListParamKey({
		entityType,
		entityId,
		sortType,
		filterType,
	});
	const productCardIds = useZStore(
		state => state.productList[paramKey] || [],
	);

	const lang = useAppSelector(getCurrentLanguageCode);

	const cityCode = useZStore(getCurrentCityCode) || '';

	const trackExperienceCardView = useCallback(
		({
			id,
			cardIndex,
			cardData,
		}: {
			id: string | number;
			cardIndex: number;
			cardData: {
				name: string;
				cityCode: string;
				primaryCollection: {
					id: string;
				};
				primaryCategory: {
					id: string;
				};
			};
		}) => {
			trackEvent({
				eventName: ANALYTICS_EVENTS.EXPERIENCE_CARD_VIEWED,
				[ANALYTICS_PROPERTIES.TGID]: id,
				[ANALYTICS_PROPERTIES.EXPERIENCE_NAME]: cardData.name,
				[ANALYTICS_PROPERTIES.SECTION]: sectionTitle,
				[ANALYTICS_PROPERTIES.RANKING]: cardIndex + 1,
				[ANALYTICS_PROPERTIES.CITY]: cardData.cityCode,
				[ANALYTICS_PROPERTIES.CARD_TYPE]: PRODUCT_CARD_TYPE.STANDARD,
				...(entityType === ENTITY_TYPE.COLLECTION
					? {
							[ANALYTICS_PROPERTIES.COLLECTION_ID]: entityId,
					  }
					: {}),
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
		},
		[sectionTitle, entityType, entityId],
	);

	const trackExperienceCardClick = useCallback(
		({
			id,
			cardIndex,
			cardData,
		}: {
			id: string | number;
			cardIndex: number;
			cardData: {
				name: string;
				cityCode: string;
				primaryCollection: {
					id: string;
				};
				primaryCategory: {
					id: string;
				};
			};
		}) => {
			trackEvent({
				eventName: ANALYTICS_EVENTS.EXPERIENCE_CARD_CLICKED,
				[ANALYTICS_PROPERTIES.TGID]: id,
				[ANALYTICS_PROPERTIES.EXPERIENCE_NAME]: cardData.name,
				[ANALYTICS_PROPERTIES.SECTION]: sectionTitle,
				[ANALYTICS_PROPERTIES.RANKING]: cardIndex + 1,
				[ANALYTICS_PROPERTIES.CITY]: cardData.cityCode,
				[ANALYTICS_PROPERTIES.CARD_TYPE]: PRODUCT_CARD_TYPE.STANDARD,
				...(entityType === ENTITY_TYPE.COLLECTION
					? {
							[ANALYTICS_PROPERTIES.COLLECTION_ID]:
								Number(entityId) || entityId,
					  }
					: {}),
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
		},
		[sectionTitle, entityType, entityId],
	);

	const sectionTrackingContext = useMemo(
		() => ({
			onSectionViewed: (ref: any) =>
				onScrollIntoView?.(ref, sectionTitle),
		}),
		[onScrollIntoView, sectionTitle],
	);

	const productCards = useMemo(() => {
		return productCardIds.map((productId: string, index: number) => (
			<ProductCardWrapper
				key={productId}
				id={Number(productId)}
				productCardPosition={index + 1}
				showBooster
				{...(enableProductCardViewEvent && {
					onCardView: data =>
						trackExperienceCardView({
							...data,
							cardIndex: index,
						}),
				})}
				trackCardClick={data =>
					trackExperienceCardClick({
						...data,
						cardIndex: index,
					})
				}
			/>
		));
	}, [
		productCardIds,
		enableProductCardViewEvent,
		trackExperienceCardView,
		trackExperienceCardClick,
	]);

	const toursLink = useMemo(
		() =>
			`${
				lang && lang !== 'en' ? `/${lang}` : ''
			}/tours/${getWebPathString(cityCode)}`,
		[lang, cityCode],
	);

	const showMoreElement = useMemo(
		() => (
			<Link
				prefetch={false}
				href={toursLink}
				className={viewAllLinkStyles}
			>
				<Text as='span'>{intl.t('CMN_SEE_ALL')}</Text>
				<Icon
					svg={SvgChevronRight}
					className={chevronRightIcon}
					width={12}
					height={12}
				/>
			</Link>
		),
		[toursLink, intl],
	);

	if (productCardIds.length < MIN_EXPERIENCES_REQUIRED_TO_SHOW_SECTION) {
		return null;
	}

	return (
		<PageSection
			overrideStyles={{
				content: pageSectionContentOverrideStyles,
			}}
			trackingContext={sectionTrackingContext}
			title={sectionTitle}
			data-qa-marker={`qaid-experiences-section-${sectionTitle}`}
			data-qa-marker-title='qaid-heading-2'
			headingRightElement={showMoreElement}
		>
			<div className={experiencesSectionProductListStyles}>
				{productCards}
			</div>
		</PageSection>
	);
};

export default ExperiencesSection;
