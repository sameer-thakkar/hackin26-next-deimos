// @ts-nocheck
import React from 'react';
import { connect } from 'react-redux';
import dynamic from 'next/dynamic';
import PropTypes from 'prop-types';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import CollectionCard from 'Components/mobile/collectionCard';

import {
	getCollectionCardIdsByCategoryId,
	getCollectionCardIdsByCityCode,
	getCollectionCardIdsByCityCodeV2,
	getCollectionCardIdsByPersonaId,
	getCollectionCardIdsBySubcategoryId,
	getSimilarCollectionCards,
} from 'Utils/stateUtils';

import { SORT_TYPE, TOP_ATTRACTIONS_COUNT } from 'Constants/constants';

const CollectionCardV2 = dynamic(
	() =>
		import(
			/* webpackChunkName: "CollectionCardV2" */
			'Components/mobile/collectionCard'
		).then(module => module.CollectionCardV2),
	{
		ssr: false,
	},
);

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

	.collection-card:first-of-type {
		margin-left: 0;
	}
`;

const TopAttractionCarouselElement = ({
	isCategoriesPage,
	currentCollectionId,
	isCategoryPage,
	showPrice = true,
	collectionIds = [],
	showAllCards = false,
	attractionsCountLimit,
	parentIdentifier,
	showNewCollectionCard = false,
	useSimilarCollections = false,
}) => {
	let collectionCards = collectionIds
		?.filter(collectionId => collectionId !== currentCollectionId)
		.map((collectionId, index) =>
			showNewCollectionCard ? (
				<CollectionCardV2
					id={collectionId}
					index={index}
					parentIdentifier={parentIdentifier}
					key={collectionId}
					showPrice={showPrice}
				/>
			) : (
				<CollectionCard
					collectionNamePrefix={isCategoryPage && index + 1}
					key={collectionId}
					id={collectionId}
					showPrice={showPrice}
					index={index}
					parentIdentifier={parentIdentifier}
					showNewCollectionCard={showNewCollectionCard}
					useV2CollectionFormat={useSimilarCollections}
				/>
			),
		);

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
	const {
		categoryId,
		subCategoryId,
		cityCode,
		personaId,
		showNewCollectionCard,
		useSimilarCollections,
		currentCollectionId,
	} = ownProps;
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
	else if (useSimilarCollections && currentCollectionId) {
		collectionIds = getSimilarCollectionCards(state, currentCollectionId);
	} else {
		collectionIds = showNewCollectionCard
			? getCollectionCardIdsByCityCodeV2(
					state,
					cityCode,
					SORT_TYPE.POPULARITY,
			  )
			: getCollectionCardIdsByCityCode(state, cityCode);
	}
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
	useSimilarCollections: PropTypes.bool,
};

TopAttractionCarousel.defaultProps = {
	renderImagesInServer: false,
	showAllCards: false,
};

export default TopAttractionCarousel;
