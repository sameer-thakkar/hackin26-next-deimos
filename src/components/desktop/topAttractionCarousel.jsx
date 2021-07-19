/* Node Dependencies */
import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import classNames from 'classnames';

/* Components/Containers */
import CollectionCard from 'Components/desktop/collectionCard';
import CircularList from 'Components/common/circularList';
import ArrowButtonList from 'Components/common/arrowButtonList';
import Conditional from 'Components/common/conditional';

/* Utilities */
import { getCollectionCardIdsByCityCode } from 'Utils/stateUtils';

/* Constants */
import { TOP_ATTRACTIONS_COUNT } from 'Constants/constants';

class TopAttractionCarouselElement extends React.Component {
	onNext = () => {
		if (this.nextCallback) {
			this.nextCallback();
		}
	};

	onPrev = () => {
		if (this.prevCallback) {
			this.prevCallback();
		}
	};

	registerNext = func => {
		this.nextCallback = func;
	};

	registerPrev = func => {
		this.prevCallback = func;
	};

	render() {
		const { collectionIds } = this.props;
		const isCardsArrowsRequired = collectionIds.size > 6;
		const collectionCards = collectionIds
			.map(collectionId => (
				<CollectionCard key={collectionId} id={collectionId} />
			))
			.toArray()
			.splice(0, TOP_ATTRACTIONS_COUNT);
		const settings = {
			className: 'cities-card-list',
			elementsToSlide: 2,
			elementsToShow: 6,
			registerNext: this.registerNext,
			registerPrev: this.registerPrev,
		};
		const containerClass = classNames({
			'horizontal-scroll-wrapper': true,
			'cities-list-v2-scroll-wrapper': true,
			'no-arrow-button-city-search': !isCardsArrowsRequired,
		});
		return (
			<div className={containerClass}>
				<Conditional if={isCardsArrowsRequired}>
					<ArrowButtonList
						onNext={this.onNext}
						onPrev={this.onPrev}
						isCollectionCarousel
					>
						<CircularList {...settings}>
							{collectionCards}
						</CircularList>
					</ArrowButtonList>
				</Conditional>
				<Conditional if={!isCardsArrowsRequired}>
					<CircularList {...settings}>{collectionCards}</CircularList>
				</Conditional>
			</div>
		);
	}
}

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
};

TopAttractionCarousel.defaultProps = {
	renderImagesInServer: false,
	showAllCards: false,
};

export default TopAttractionCarousel;
