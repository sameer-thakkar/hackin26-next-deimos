/* Node Dependencies */
import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import withCookies from 'HOC/withCookies';

/* Components/Containers */
import CitySelector from './citySelector';
import Conditional from './conditional';
import SearchBox from './searchBox';
import LSpan from './localizedTags/localizedSpan';

/* Constants */
import { strings } from 'Constants/strings';

/* Utilities */
import { getBaseHost } from 'Utils/urlUtils';
import { getDomainConfig } from 'Utils/stateUtils';

/* Context */
import { AlgoliaSearchContext } from 'Contexts/algoliaSearchContext';

class CitySelectorSearchStrip extends React.Component {
	static propTypes = {
		searchLocation: PropTypes.string.isRequired,
		onCityChange: PropTypes.func,
		shallNotTransit: PropTypes.bool,
		host: PropTypes.string.isRequired,
		showCitiesList: PropTypes.bool.isRequired,
		showSearch: PropTypes.bool.isRequired,
	};

	static defaultProps = {
		host: getBaseHost(),
	};

	onCitySelected = nextCityCode => {
		const { onCityChange } = this.props;
		const cookies = this.context;
		if (onCityChange) {
			onCityChange({ cityCode: nextCityCode, cookies });
		}
	};

	onSearchClick = () => {
		if (this.onSubmit) {
			this.onSubmit();
		}
	};

	registerOnSubmit = onSubmit => {
		this.onSubmit = onSubmit;
	};

	render() {
		const {
			lang,
			location,
			query,
			searchLocation,
			shallNotTransit,
			showCitiesList,
		} = this.props;
		return (
			<AlgoliaSearchContext.Consumer>
				{algoliaSearchIndexes => (
					<div className='city-selector-search-strip'>
						<Conditional if={showCitiesList}>
							<CitySelector
								onCitySelected={this.onCitySelected}
								shallNotTransit={shallNotTransit}
								lang={lang}
								location={location}
								searchLocation={searchLocation}
								{...algoliaSearchIndexes}
							/>
						</Conditional>
						<SearchBox
							registerOnSubmit={this.registerOnSubmit}
							searchLocation={searchLocation}
							location={location}
							query={query}
							{...algoliaSearchIndexes}
						/>
						<div
							className='search-button main-cta-button'
							onClick={this.onSearchClick}
						>
							<LSpan>{strings.SEARCH_BAR.CTA}</LSpan>
						</div>
					</div>
				)}
			</AlgoliaSearchContext.Consumer>
		);
	}
}

const mapStateToProps = state => ({
	showCitiesList: getDomainConfig(state, ['showCitiesList']),
	showSearch: getDomainConfig(state, ['showSearch']),
});

export default withCookies(
	connect(mapStateToProps, null)(CitySelectorSearchStrip),
);
