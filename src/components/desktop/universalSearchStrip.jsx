import React from 'react';
import { connect } from 'react-redux';

import withCookies from 'HOC/withCookies';

import Conditional from 'Components/common/conditional';
import UniversalSearch from 'Components/desktop/universalSearch';

import { AlgoliaSearchContext } from 'Contexts/algoliaSearchContext';
import { getDomainConfig } from 'Utils/stateUtils';

const UniversalSearchStrip = ({
	searchLocation,
	onCityChange,
	shallNotTransit,
	showCitiesList,
	handleSearchBarDropdown,
	searchBarDropdownStatus,
	cookies,
	...props
}) => {
	const onCitySelected = nextCityCode => {
		if (onCityChange) {
			onCityChange({ cityCode: nextCityCode, cookies });
		}
	};

	const { lang, location, setFetchNearbyCities, autoScrollOnFocus } = props;
	return (
		<AlgoliaSearchContext.Consumer>
			{algoliaSearchIndexes => (
				<Conditional if={showCitiesList}>
					<UniversalSearch
						onCitySelected={onCitySelected}
						shallNotTransit={shallNotTransit}
						lang={lang}
						location={location}
						searchLocation={searchLocation}
						setFetchNearbyCities={setFetchNearbyCities}
						searchBarDropdownStatus={searchBarDropdownStatus}
						handleSearchBarDropdown={handleSearchBarDropdown}
						autoScrollOnFocus={autoScrollOnFocus}
						{...algoliaSearchIndexes}
					/>
				</Conditional>
			)}
		</AlgoliaSearchContext.Consumer>
	);
};

const mapStateToProps = state => ({
	showCitiesList: getDomainConfig(state)?.['showCitiesList'],
});

export default withCookies(
	connect(mapStateToProps, null)(UniversalSearchStrip),
);
