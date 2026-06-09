import { useRef } from 'react';
import dynamic from 'next/dynamic';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';
import { getCurrentCityCode } from 'Zustand/slices/cities/utils';
import { useZStore } from 'Zustand/ZustandProvider';

import type { TSwiperRefActions } from '@headout/espeon/components/common/CustomSwiper';

import Conditional from 'Components/common/conditional';
import FeedSectionHeader from 'Components/common/feedSectionHeader';
import TopAttractionCarousel from 'Components/desktop/topAttractionCarousel';

import { useAppSelector } from 'Hooks/useAppSelector';
import { useSwiperArrows } from 'Hooks/useSwiperArrows';
import { getCurrentLanguageCode } from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

const NavigationButtons = dynamic(
	() => import('Components/desktop/navigationButtons'),
);

const TopAttractionsWrapper = styled.div`
	margin-top: 3rem;
`;

const PopularAttractionSection = ({
	collectionIds,
	categoryId,
	subCategoryId,
}: {
	collectionIds: string[];
	categoryId: string;
	subCategoryId: string;
}) => {
	const collectionsCarouselRef = useRef<TSwiperRefActions>(null);
	const collectionsSwiperProps = useSwiperArrows();

	const lang = useAppSelector(getCurrentLanguageCode);
	const cityCode = useZStore(getCurrentCityCode);
	const intl = useIntlAdapter();

	return (
		<TopAttractionsWrapper>
			<FeedSectionHeader
				headingType='h2'
				title={intl.t('POPULAR_THINGS_TO_DO')}
			>
				<Conditional if={collectionIds?.length > 6}>
					<NavigationButtons
						showLeftArrow={collectionsSwiperProps.showLeftArrow}
						showRightArrow={collectionsSwiperProps.showRightArrow}
						prevSlide={collectionsCarouselRef.current?.prevSlide}
						nextSlide={collectionsCarouselRef.current?.nextSlide}
					/>
				</Conditional>
			</FeedSectionHeader>
			<TopAttractionCarousel
				lang={lang}
				cityCode={cityCode}
				categoryId={categoryId}
				subCategoryId={subCategoryId}
				isCategoryPage
				attractionsCarouselRef={collectionsCarouselRef}
				onSlideChanged={collectionsSwiperProps.onSlideChanged}
			/>
		</TopAttractionsWrapper>
	);
};

export default PopularAttractionSection;
