// @ts-nocheck
/* Node Dependencies */
import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import { connect } from 'react-redux';

/* Components/Containers */
import CollectionCard from 'Components/mobile/collectionCard';

/* Utilities */
import { getCollectionCardIdsByCityCode } from 'Utils/stateUtils';

/* Constants */
import { TOP_ATTRACTIONS_COUNT } from 'Constants/constants';

/* Styled Components */
const TopAttractionCarouselWrapper = styled.div`
	display: flex;
	overflow: scroll;
	${({ isCategoriesPage }) =>
		isCategoriesPage ? `margin-bottom: 2.4em;` : `margin-bottom: 2em;`};
	padding: 0 1.6em;
	&::-webkit-scrollbar {
		display: none;
		height: 0;
	}
`;

const TopAttractionCarouselElement = ({
	collectionIds,
	isCategoriesPage,
	currentCollectionId,
}) => {
	const collectionCards = collectionIds
		.map(collectionId =>
			currentCollectionId !== collectionId ? (
				<CollectionCard key={collectionId} id={collectionId} />
			) : null,
		)

		.splice(0, TOP_ATTRACTIONS_COUNT);
	return (
		<TopAttractionCarouselWrapper isCategoriesPage={isCategoriesPage}>
			{collectionCards}
		</TopAttractionCarouselWrapper>
	);
};

const mapStateToProps = (state, ownProps) => ({
	collectionIds: getCollectionCardIdsByCityCode(state, ownProps.cityCode),
});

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
