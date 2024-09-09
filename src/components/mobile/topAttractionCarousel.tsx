// @ts-nocheck
import React from 'react';
import { connect } from 'react-redux';
import PropTypes from 'prop-types';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import CollectionCard from 'Components/mobile/collectionCard';

import {
	getCollectionCardIdsByCategoryId,
	getCollectionCardIdsByCityCode,
	getCollectionCardIdsByPersonaId,
	getCollectionCardIdsBySubcategoryId,
} from 'Utils/stateUtils';

import { TOP_ATTRACTIONS_COUNT } from 'Constants/constants';

const TopAttractionCarouselWrapper = styled.div`
	display: flex;
	overflow: scroll;
	${({ isCategoriesPage }) =>
		isCategoriesPage
			? `margin-bottom: 1.5rem;`
			: `margin-bottom: 1.25rem;`};
	padding: 0 1rem;

	&::-webkit-scrollbar {
		display: none;
		height: 0;
	}
`;

const TopAttractionCarouselElement = ({
	isCategoriesPage,
	currentCollectionId,
	isCategoryPage,
	showPrice = true,
	collectionIds,
	showAllCards = false,
	attractionsCountLimit,
	parentIdentifier,
}) => {
	let collectionCards = collectionIds
		.filter(collectionId => collectionId !== currentCollectionId)
		.map((collectionId, index) => (
			<CollectionCard
				collectionNamePrefix={isCategoryPage && index + 1}
				key={collectionId}
				id={collectionId}
				showPrice={showPrice}
				index={index}
				parentIdentifier={parentIdentifier}
			/>
		));

	if (!showAllCards) {
		collectionCards = collectionCards.slice(
			0,
			attractionsCountLimit ?? TOP_ATTRACTIONS_COUNT,
		);
	}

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
	const { categoryId, subCategoryId, cityCode, personaId } = ownProps;
	let collectionIds;

	if (subCategoryId)
		collectionIds = getCollectionCardIdsBySubcategoryId(
			state,
			subCategoryId,
		);
	else if (categoryId)
		collectionIds = getCollectionCardIdsByCategoryId(state, categoryId);
	else if (personaId)
		collectionIds = getCollectionCardIdsByPersonaId(
			state,
			cityCode,
			personaId,
		);
	else collectionIds = getCollectionCardIdsByCityCode(state, cityCode);

	return { collectionIds };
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
	parentIdentifier: PropTypes.string,
};

TopAttractionCarousel.defaultProps = {
	renderImagesInServer: false,
	showAllCards: false,
};

export default TopAttractionCarousel;
