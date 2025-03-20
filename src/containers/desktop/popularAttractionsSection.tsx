import { useRef } from 'react';
import { useSelector } from 'react-redux';
import dynamic from 'next/dynamic';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import type { TSwiperRefActions } from '@headout/espeon/components/common/CustomSwiper';

import Conditional from 'Components/common/conditional';
import FeedSectionHeader from 'Components/common/feedSectionHeader';
import TopAttractionCarousel from 'Components/desktop/topAttractionCarousel';

import { useSwiperArrows } from 'Hooks/useSwiperArrows';
import { getCurrentCityCode, getCurrentLanguageCode } from 'Utils/stateUtils';

import { strings } from 'Constants/strings';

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

	const { lang, cityCode } = useSelector(state => ({
		lang: getCurrentLanguageCode(state),
		cityCode: getCurrentCityCode(state),
	}));

	return (
		<TopAttractionsWrapper>
			<FeedSectionHeader
				headingType='h2'
				title={strings.POPULAR_THINGS_TO_DO}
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
