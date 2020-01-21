import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import SearchProductCard from './searchProductCard';
import EmbedSvg from 'Components/core/common/embedSVG';
import Analytics from 'Utils/analytics';
import { SEARCH_ENTITY_TYPE, SEARCH_EVENT } from 'Constants/constants';

class SearchCardGridElements extends React.Component {
	static propTypes = {
		citiesMap: PropTypes.object.isRequired,
		className: PropTypes.string,
		products: PropTypes.object,
		showMoreClickCallback: PropTypes.func.isRequired,
		showCityName: PropTypes.bool.isRequired,
		showMore: PropTypes.bool,
	};

	shouldComponentUpdate = nextProps =>
		nextProps.className !== this.props.className ||
		nextProps.products !== this.props.products ||
		nextProps.showCityName !== this.props.showCityName;

	getProcessedCards = () =>
		this.props.products.map((productSearchResult, index) => {
			const {
				id,
				name,
				neighbourhood,
				cityCode,
				primaryCategory,
				imageUrl,
				listingPrice,
				isHidden,
			} = productSearchResult;
			const cityName =
				cityCode !== ''
					? this.props.citiesMap.getIn([cityCode, 'displayName'])
					: '';
			if (isHidden || !listingPrice) {
				return null;
			}
			return (
				<SearchProductCard
					name={name}
					neighbourhood={neighbourhood}
					cityName={this.props.showCityName ? cityName : ''}
					category={primaryCategory}
					imageURL={imageUrl}
					listingPrice={listingPrice}
					clickUrl={`/tour/${id}`}
					key={index}
					clickEvent={() => {
						Analytics.trackEvent({
							eventName: SEARCH_EVENT.SEARCH_RESULTS_CLICKED,
							entityType: SEARCH_ENTITY_TYPE.EXPERIENCE,
							entityId: id,
						});
					}}
				/>
			);
		});

	loadMore = () => {
		const { showMore, showMoreClickCallback } = this.props;
		if (showMore) {
			showMoreClickCallback();
		}
	};

	downArrowSvg = require('../../../static/svg/product.svg');

	render() {
		const searchCards = this.getProcessedCards();
		const { showMore } = this.props;
		const showMoreButton = showMore ? (
			<div className='scroll-indicator' onClick={this.loadMore}>
				<div className='scroll-indicator-inner'>
					<EmbedSvg path={this.downArrowSvg} symbolID='downArrow' />
				</div>
			</div>
		) : null;
		return (
			<div className={`search-wrapper ${this.props.className || ''}`}>
				<div className='search-grid-wrapper'>{searchCards}</div>
				{showMoreButton}
			</div>
		);
	}
}

const mapStateToProps = state => {
	const citiesMap = state.getIn(['city', 'citiesMap']);

	return {
		citiesMap,
	};
};

const SearchCardGrid = connect(mapStateToProps)(SearchCardGridElements);

export default SearchCardGrid;
