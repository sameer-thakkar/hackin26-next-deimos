import React, { useRef } from 'react';
import { connect } from 'react-redux';
import styled from 'styled-components';

import Conditional from 'Components/common/conditional';
import { SwiperRefActions } from 'Components/common/customSwiper/interface';
import FeedSectionHeader from 'Components/common/feedSectionHeader';
import ProductCardList from 'Components/common/productCardList';
import NavigationButtons from 'Components/desktop/navigationButtons';
import ViewAllLink from 'Components/desktop/viewAllLink';

import { useSwiperArrows } from 'Hooks/useSwiperArrows';
import { getCategoryUrlAsPath } from 'Utils/collectionsUtils';
import { createSanitisedIdentifer } from 'Utils/gen';
import { getCityIdByCityCode } from 'Utils/stateUtils';

import { SECTION_CONSTRUCTOR_PREFIX } from 'Constants/constants';
import { strings } from 'Constants/strings';

const HeaderLeftContainer = styled.div`
	display: flex;
	align-items: center;
`;

const ExpandedCategoryViewElements = ({
	lang,
	cityDisplayName,
	section,
	onScrollIntoView,
}: any) => {
	const { showLeftArrow, showRightArrow, onSlideChanged } = useSwiperArrows();
	const productCarouselRef = useRef<SwiperRefActions>(null);

	const { title, urlSlugs, tourGroups } = section;
	// @ts-expect-error TS(7031): Binding element 'id' implicitly has an 'any' type.
	const productIds = tourGroups.map(({ id }) => id);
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
	const feedSectionHeader = title
		? `${title} ${
				cityDisplayName ? `${strings.IN} ${cityDisplayName}` : ''
		  }`
		: '';

	return (
		<div className='expanded-sub-category' id={constructorId}>
			<FeedSectionHeader
				title={feedSectionHeader}
				onScrollIntoView={onScrollIntoView}
			>
				<Conditional if={productIds.length > 4}>
					<HeaderLeftContainer>
						<ViewAllLink to={categoryUrlAsPath} />
						<NavigationButtons
							showLeftArrow={showLeftArrow}
							showRightArrow={showRightArrow}
							prevSlide={productCarouselRef.current?.prevSlide}
							nextSlide={productCarouselRef.current?.nextSlide}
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
