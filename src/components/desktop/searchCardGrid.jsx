import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import SearchProductCard from './searchProductCard';
import EmbedSvg from '../common/embedSVG';
import CityUtils from 'Utils/cityUtils';
import { trackEvent } from 'Utils/analytics';
import { SEARCH_ENTITY_TYPE, SEARCH_EVENT } from 'Constants/constants';
import StateUtils from 'Utils/stateUtils';

class SearchCardGridElements extends React.PureComponent {
	static propTypes = {
		citiesMap: PropTypes.object.isRequired,
		className: PropTypes.string,
		products: PropTypes.object,
		showMoreText: PropTypes.string.isRequired,
		showMoreClickCallback: PropTypes.func.isRequired,
		showCityName: PropTypes.bool.isRequired,
		showShowMore: PropTypes.bool,
	};

	getProcessedCards = () => {
		const { products, citiesMap, showCityName } = this.props;
		return products
			.map((productSearchResult, index) => {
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
						? CityUtils.getCityDisplayName(citiesMap, cityCode)
						: '';
				if (isHidden || !listingPrice) {
					return null;
				}
				return (
					<SearchProductCard
						name={name}
						neighbourhood={neighbourhood}
						cityName={showCityName ? cityName : ''}
						category={primaryCategory}
						imageURL={imageUrl}
						listingPrice={listingPrice}
						clickUrl={`/tour/${id}`}
						key={index}
						clickEvent={() => {
							trackEvent({
								eventName: SEARCH_EVENT.SEARCH_RESULTS_CLICKED,
								entityType: SEARCH_ENTITY_TYPE.EXPERIENCE,
								entityId: id,
							});
						}}
					/>
				);
			})
			.toArray();
	};

	showMoreClickCallback = () => {
		this.props.showMoreClickCallback();
	};

	downArrowSvg = require('Static/svg/product.svg');

	render = () => {
		const { showShowMore, className } = this.props;
		const searchCards = this.getProcessedCards();
		const showMoreButton = showShowMore ? (
			<div
				className='scroll-indicator'
				onClick={this.showMoreClickCallback}
			>
				<div className='scroll-indicator-inner'>
					<EmbedSvg path={this.downArrowSvg} symbolID='downArrow' />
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
	citiesMap: StateUtils.getCitiesMap(state),
});

const SearchCardGrid = connect(mapStateToProps)(SearchCardGridElements);

export default SearchCardGrid;
