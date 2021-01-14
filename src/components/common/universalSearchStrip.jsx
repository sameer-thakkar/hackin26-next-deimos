/* Node Dependencies */
import React from 'react';
import PropTypes from 'prop-types';
import classNames from 'classnames';
import { connect } from 'react-redux';
import withCookies from 'HOC/withCookies';

/* Components/Containers */
import UniversalSearch from './universalSearch';
import Conditional from './conditional';

/* Constants */
import { SEARCH_LOCATION } from 'Constants/constants';

/* Utilities */
import { getBaseHost } from 'Utils/urlUtils';
import { getDomainConfig } from 'Utils/stateUtils';

/* Context */
import { AlgoliaSearchContext } from 'Contexts/algoliaSearchContext';

class UniversalSearchStrip extends React.Component {
	static propTypes = {
		searchLocation: PropTypes.string.isRequired,
		onCityChange: PropTypes.func,
		shallNotTransit: PropTypes.bool,
		host: PropTypes.string.isRequired,
		showCitiesList: PropTypes.bool.isRequired,
		showSearch: PropTypes.bool.isRequired,
		handleSearchBarDropdown: PropTypes.func.isRequired,
		searchBarDropdownStatus: PropTypes.string.isRequired,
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

	render() {
		const {
			lang,
			location,
			searchLocation,
			shallNotTransit,
			showCitiesList,
			setFetchNearbyCities,
			handleSearchBarDropdown,
			searchBarDropdownStatus,
		} = this.props;
		const universalSearchStripClassName = classNames({
			'universal-search-strip': true,
			'mid-location': searchLocation === SEARCH_LOCATION.MID,
		});
		return (
			<AlgoliaSearchContext.Consumer>
				{algoliaSearchIndexes => (
					<div className={universalSearchStripClassName}>
						<Conditional if={showCitiesList}>
							<UniversalSearch
								onCitySelected={this.onCitySelected}
								shallNotTransit={shallNotTransit}
								lang={lang}
								location={location}
								searchLocation={searchLocation}
								{...algoliaSearchIndexes}
								setFetchNearbyCities={setFetchNearbyCities}
								searchBarDropdownStatus={
									searchBarDropdownStatus
								}
								handleSearchBarDropdown={
									handleSearchBarDropdown
								}
							/>
						</Conditional>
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
	connect(mapStateToProps, null)(UniversalSearchStrip),
);
