import React, { useCallback, useMemo, useRef } from 'react';
import { connect } from 'react-redux';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import type { TSwiperRefActions } from '@headout/espeon/components/common/CustomSwiper';

import Conditional from 'Components/common/conditional';
import FeedSectionHeader from 'Components/common/feedSectionHeader';
import ProductCardList from 'Components/common/productCardList';
import NavigationButtons from 'Components/desktop/navigationButtons';
import ViewAllLink from 'Components/desktop/viewAllLink';

import { useSwiperArrows } from 'Hooks/useSwiperArrows';
import { trackEvent } from 'Utils/analytics';
import { getCategoryUrlAsPath } from 'Utils/collectionsUtils';
import { createSanitisedIdentifer } from 'Utils/gen';
import { getCityIdByCityCode } from 'Utils/stateUtils';
import { capitalizeOnlyFirstLetter } from 'Utils/stringUtils';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { SECTION_CONSTRUCTOR_PREFIX } from 'Constants/constants';

const HeaderLeftContainer = styled.div`
	display: flex;
	align-items: center;
`;

const ExpandedCategoryViewElements = ({
	lang,
	section,
	onScrollIntoView,
	sectionIndex,
}: any) => {
	const { showLeftArrow, showRightArrow, onSlideChanged } = useSwiperArrows();
	const productCarouselRef = useRef<TSwiperRefActions>(null);

	const { title, urlSlugs, tourGroups, heading } = section || {};
	// @ts-expect-error TS(7031): Binding element 'id' implicitly has an 'any' type.
	const productIds = tourGroups?.map(({ id }) => id) || [];
	const sectionDataPayload = useMemo(
		() =>
			sectionIndex !== undefined
				? {
						[ANALYTICS_PROPERTIES.CITY_CATEGORY_RANK]: sectionIndex,
				  }
				: {},
		[sectionIndex],
	);

	const handleSeeAllClick = useCallback(() => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.CITY_PAGE.SEE_ALL_CLICKED,
			[ANALYTICS_PROPERTIES.SECTION]: heading,
		});
	}, [heading]);

	const trackSwiperArrowClick = useCallback(
		(direction: 'forward' | 'backward') => {
			trackEvent({
				eventName: ANALYTICS_EVENTS.CAROUSEL.CHEVRON_CLICKED,
				[ANALYTICS_PROPERTIES.DIRECTION]:
					capitalizeOnlyFirstLetter(direction),
				[ANALYTICS_PROPERTIES.SECTION]: title,
				...sectionDataPayload,
			});
		},
		[title, sectionDataPayload],
	);

	const handlePrev = useCallback(() => {
		productCarouselRef.current?.prevSlide();
		trackSwiperArrowClick('backward');
	}, [trackSwiperArrowClick]);

	const handleNext = useCallback(() => {
		productCarouselRef.current?.nextSlide();
		trackSwiperArrowClick('forward');
	}, [trackSwiperArrowClick]);

	if (!section || productIds.length === 0) {
		return null;
	}
	const categoryUrlAsPath = getCategoryUrlAsPath({
		urlSlugs,
		lang,
	});
	const constructorId = `${SECTION_CONSTRUCTOR_PREFIX}_${title.replace(
		/ /g,
		'_',
	)}`;

	return (
		<div className='expanded-sub-category' id={constructorId}>
			<FeedSectionHeader
				title={heading}
				onScrollIntoView={onScrollIntoView}
			>
				<Conditional if={productIds.length > 4}>
					<HeaderLeftContainer>
						<ViewAllLink
							to={categoryUrlAsPath}
							onClick={handleSeeAllClick}
						/>
						<NavigationButtons
							showLeftArrow={showLeftArrow}
							showRightArrow={showRightArrow}
							prevSlide={handlePrev}
							nextSlide={handleNext}
						/>
					</HeaderLeftContainer>
				</Conditional>
			</FeedSectionHeader>
			<ProductCardList
				productIds={productIds}
				showCityName={false}
				renderImagesInServer={true}
				productCarouselRef={productCarouselRef}
				onSlideChanged={onSlideChanged}
				parentIdentifier={createSanitisedIdentifer(constructorId)}
				sectionDataPayload={sectionDataPayload}
			/>
		</div>
	);
};

const mapStateToProps = (state: any, ownProps: any) => {
	const {
		location: {
			query: { lang },
		},
		cityCode,
	} = ownProps;
	const cityId = getCityIdByCityCode(state, cityCode);
	return {
		lang,
		cityId,
	};
};

const ExpandedCategoryView = connect(mapStateToProps)(
	ExpandedCategoryViewElements,
);

export default ExpandedCategoryView;
