// @ts-nocheck
/* Node Dependencies */
import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import { connect } from 'react-redux';

/* Components/Containers */
import CollectionCard from 'Components/mobile/collectionCard';

/* Utilities */
import {
	getCity,
	getCollectionCardIdsByCategoryId,
	getCollectionCardIdsByCityCode,
	getCollectionCardIdsBySubcategoryId,
} from 'Utils/stateUtils';
import { sortCollectionIdsForDubaiThemeParks } from 'Utils/categoryUtils';

/* Constants */
import {
	DUBAI_CITY_ID,
	GLOBAL_CITY_CODE,
	TICKETS_SUBCATEGORY_ID,
	TOP_ATTRACTIONS_COUNT,
} from 'Constants/constants';

/* Styled Components */
const TopAttractionCarouselWrapper = styled.div`
	display: flex;
	overflow: scroll;
	${({ isCategoriesPage }) =>
		isCategoriesPage ? `margin-bottom: 2.4em;` : `margin-bottom: 2em;`};
	padding: 0 1.6rem;

	&::-webkit-scrollbar {
		display: none;
		height: 0;
	}
`;

const TopAttractionCarouselElement = ({
	isCategoriesPage,
	currentCollectionId,
	isCategoryPage,
	subCategoryId,
	city,
	showPrice = true,
	...props
}) => {
	let { collectionIds } = props;
	if (
		isCategoryPage &&
		Number(subCategoryId) === TICKETS_SUBCATEGORY_ID &&
		city?.id === DUBAI_CITY_ID
	) {
		collectionIds = sortCollectionIdsForDubaiThemeParks(collectionIds);
	}
	const collectionCards = collectionIds
		.map((collectionId, index) =>
			currentCollectionId !== collectionId ? (
				<CollectionCard
					collectionNamePrefix={isCategoryPage ? index + 1 : null}
					key={collectionId}
					id={collectionId}
					showPrice={showPrice}
				/>
			) : null,
		)

		.splice(0, TOP_ATTRACTIONS_COUNT);
	return (
		<TopAttractionCarouselWrapper
			className={'top-attractions-carousel-wrapper'}
			isCategoriesPage={isCategoriesPage}
		>
			{collectionCards}
		</TopAttractionCarouselWrapper>
	);
};

const mapStateToProps = (state, ownProps) => {
	const { categoryId, subCategoryId, cityCode } = ownProps;
	const city =
		cityCode && cityCode !== GLOBAL_CITY_CODE
			? getCity(state, cityCode)
			: null;
	let collectionIds;

	if (subCategoryId)
		collectionIds = getCollectionCardIdsBySubcategoryId(
			state,
			subCategoryId,
		);
	else if (categoryId)
		collectionIds = getCollectionCardIdsByCategoryId(state, categoryId);
	else collectionIds = getCollectionCardIdsByCityCode(state, cityCode);

	return { collectionIds, city, subCategoryId };
};

const TopAttractionCarousel = connect(mapStateToProps)(
	TopAttractionCarouselElement,
);

TopAttractionCarousel.propTypes = {
	renderImagesInServer: PropTypes.bool,
	showAllCards: PropTypes.bool,
	noOfCards: PropTypes.number,
	showAlphabetically: PropTypes.bool,
	collectionIds: PropTypes.object,
	isCategoriesPage: PropTypes.bool,
};

TopAttractionCarousel.defaultProps = {
	renderImagesInServer: false,
	showAllCards: false,
};

export default TopAttractionCarousel;
