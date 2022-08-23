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

class TopAttractionCarouselElement extends React.Component {
	render() {
		const { currentCollectionId, isCategoryPage, subCategoryId, city } =
			this.props;
		let { collectionIds } = this.props;
		if (
			isCategoryPage &&
			Number(subCategoryId) === TICKETS_SUBCATEGORY_ID &&
			city?.id === DUBAI_CITY_ID
		) {
			collectionIds = sortCollectionIdsForDubaiThemeParks(collectionIds);
		}
		const isCardsArrowsRequired = collectionIds.length > 6;
		const collectionCards = collectionIds
			.filter(collectionId => currentCollectionId !== collectionId)
			.map((collectionId, index) => (
				<CollectionCard
					key={collectionId}
					collectionNamePrefix={isCategoryPage ? index + 1 : null}
					id={collectionId}
				/>
			))
			.splice(0, TOP_ATTRACTIONS_COUNT);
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
	}
}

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
};

TopAttractionCarousel.defaultProps = {
	renderImagesInServer: false,
	showAllCards: false,
};

export default TopAttractionCarousel;
