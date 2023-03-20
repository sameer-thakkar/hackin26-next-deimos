/* Node Dependencies */
import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import classNames from 'classnames';

/* Components/Containers */
import CollectionCard from 'Components/desktop/collectionCard';
import LateralCarousel from 'Components/common/lateralCarousel';
import Conditional from 'Components/common/conditional';

/* Utilities */
import {
	getCollectionCardIdsByCategoryId,
	getCollectionCardIdsByCityCode,
	getCollectionCardIdsBySubcategoryId,
} from 'Utils/stateUtils';

/* Constants */
import { TOP_ATTRACTIONS_COUNT } from 'Constants/constants';

const TopAttractionCarouselElement = ({
	currentCollectionId,
	isCategoryPage,
	showPrice,
	collectionIds,
	showAllCards,
}) => {
	const isCardsArrowsRequired = collectionIds.length > 6;
	let collectionCards = collectionIds
		.filter(collectionId => currentCollectionId !== collectionId)
		.map((collectionId, index) => (
			<CollectionCard
				key={collectionId}
				collectionNamePrefix={isCategoryPage && index + 1}
				id={collectionId}
				showPrice={showPrice}
			/>
		));

	if (!showAllCards) {
		collectionCards = collectionCards.slice(0, TOP_ATTRACTIONS_COUNT);
	}

	const settings = {
		className: 'cities-card-list',
		elementsToSlide: 5,
		elementsToShow: 6,
	};
	const containerClass = classNames({
		'horizontal-scroll-wrapper': true,
		'cities-list-v2-scroll-wrapper': true,
		'no-arrow-button-city-search': !isCardsArrowsRequired,
	});

	return (
		<div className={containerClass}>
			<Conditional if={isCardsArrowsRequired}>
				<LateralCarousel isCollectionCarousel {...settings}>
					{collectionCards}
				</LateralCarousel>
			</Conditional>
			<Conditional if={!isCardsArrowsRequired}>
				<LateralCarousel {...settings}>
					{collectionCards}
				</LateralCarousel>
			</Conditional>
		</div>
	);
};

const mapStateToProps = (state, ownProps) => {
	const { categoryId, subCategoryId, cityCode } = ownProps;
	let collectionIds;

	if (subCategoryId)
		collectionIds = getCollectionCardIdsBySubcategoryId(
			state,
			subCategoryId,
		);
	else if (categoryId)
		collectionIds = getCollectionCardIdsByCategoryId(state, categoryId);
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
};

TopAttractionCarousel.defaultProps = {
	renderImagesInServer: false,
	showAllCards: false,
	showPrice: true,
};

export default TopAttractionCarousel;
