import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import SearchProductCard from './searchProductCard';
import { getCityDisplayName } from 'Utils/cityUtils';
import { trackEvent } from 'Utils/analytics';
import { getCitiesMap } from 'Utils/stateUtils';
import { DownArrowSvg } from 'Assets/svg/product';
import { ANALYTICS_EVENTS } from 'Constants/analytics';

class SearchCardGridElements extends React.PureComponent {
	static propTypes = {
		citiesMap: PropTypes.object,
		className: PropTypes.string,
		products: PropTypes.object,
		showMoreText: PropTypes.string,
		showMoreClickCallback: PropTypes.func,
		showCityName: PropTypes.bool,
		showShowMore: PropTypes.bool,
	};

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
			const cityName =
				cityCode !== '' ? getCityDisplayName(citiesMap, cityCode) : '';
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

	showMoreClickCallback = () => {
		this.props.showMoreClickCallback();
	};

	render = () => {
		const { showShowMore, className } = this.props;
		const searchCards = this.getProcessedCards();
		const showMoreButton = showShowMore ? (
			<div
				className='scroll-indicator'
				onClick={this.showMoreClickCallback}
			>
				<div className='scroll-indicator-inner'>
					<DownArrowSvg />
				</div>
			</div>
		) : null;
		return (
			<div className={`search-wrapper ${className || ''}`}>
				<div className='search-grid-wrapper'>{searchCards}</div>
				{showMoreButton}
			</div>
		);
	};
}

const mapStateToProps = state => ({
	citiesMap: getCitiesMap(state),
});

const SearchCardGrid = connect(mapStateToProps)(SearchCardGridElements);

export default SearchCardGrid;
