import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import SearchProductCard from './searchProductCard';
import { trackEvent } from 'Utils/analytics';
import { DownArrowSvg } from 'Assets/svg/product';
import { ANALYTICS_EVENTS } from 'Constants/analytics';

class SearchCardGridElements extends React.Component {
	static propTypes = {
		citiesMap: PropTypes.object,
		className: PropTypes.string,
		products: PropTypes.object,
		showMoreClickCallback: PropTypes.func,
		showCityName: PropTypes.bool,
		showMore: PropTypes.bool,
	};

	shouldComponentUpdate = nextProps =>
		nextProps.className !== this.props.className ||
		nextProps.products !== this.props.products ||
		nextProps.showCityName !== this.props.showCityName;

	getProcessedCards = () => {
		const { products, citiesMap, showCityName, query } = this.props;
		return products.map((productSearchResult, index) => {
			const {
				id,
				name,
				neighbourhood,
				cityCode,
				primaryCollection,
				imageUrl,
				listingPrice,
				isHidden,
				resultType,
			} = productSearchResult;
			const cityName = citiesMap?.[cityCode]?.displayName || '';
			if (isHidden || !listingPrice) {
				return null;
			}
			return (
				<SearchProductCard
					name={name}
					neighbourhood={neighbourhood}
					cityName={showCityName ? cityName : ''}
					primaryCollection={primaryCollection}
					imageURL={imageUrl}
					listingPrice={listingPrice}
					clickUrl={`/tour/${id}`}
					key={index}
					clickEvent={() => {
						trackEvent({
							eventName: ANALYTICS_EVENTS.SEARCH.RESULT_CLICKED,
							Query: query,
							'Result Type': resultType,
						});
					}}
				/>
			);
		});
	};

	loadMore = () => {
		const { showMore, showMoreClickCallback } = this.props;
		if (showMore) {
			showMoreClickCallback();
		}
	};

	render() {
		const searchCards = this.getProcessedCards();
		const { showMore } = this.props;
		const showMoreButton = showMore ? (
			<div className='scroll-indicator' onClick={this.loadMore}>
				<div className='scroll-indicator-inner'>
					<DownArrowSvg />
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
	const citiesMap = state?.city?.citiesMap;

	return {
		citiesMap,
	};
};

const SearchCardGrid = connect(mapStateToProps)(SearchCardGridElements);

export default SearchCardGrid;
