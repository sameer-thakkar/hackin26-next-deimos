import React from 'react';
import { connect } from 'react-redux';

import withCookies from 'HOC/withCookies';

import Conditional from 'Components/common/conditional';
import UniversalSearch from 'Components/desktop/universalSearch';

import { AlgoliaSearchContext } from 'Contexts/algoliaSearchContext';
import { getDomainConfig } from 'Utils/stateUtils';

const UniversalSearchStrip = ({
	// @ts-expect-error TS(7031): Binding element 'searchLocation' implicitly has an... Remove this comment to see the full error message
	searchLocation,
	// @ts-expect-error TS(7031): Binding element 'onCityChange' implicitly has an '... Remove this comment to see the full error message
	onCityChange,
	// @ts-expect-error TS(7031): Binding element 'shallNotTransit' implicitly has a... Remove this comment to see the full error message
	shallNotTransit,
	// @ts-expect-error TS(7031): Binding element 'showCitiesList' implicitly has an... Remove this comment to see the full error message
	showCitiesList,
	// @ts-expect-error TS(7031): Binding element 'handleSearchBarDropdown' implicit... Remove this comment to see the full error message
	handleSearchBarDropdown,
	// @ts-expect-error TS(7031): Binding element 'searchBarDropdownStatus' implicit... Remove this comment to see the full error message
	searchBarDropdownStatus,
	// @ts-expect-error TS(7031): Binding element 'cookies' implicitly has an 'any' ... Remove this comment to see the full error message
	cookies,
	...props
}) => {
	const onCitySelected = (nextCityCode: any) => {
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
						// @ts-expect-error TS(2698): Spread types may only be created from object types... Remove this comment to see the full error message
						{...algoliaSearchIndexes}
					/>
				</Conditional>
			)}
		</AlgoliaSearchContext.Consumer>
	);
};

const mapStateToProps = (state: any) => ({
	showCitiesList: getDomainConfig(state)?.['showCitiesList'],
});

export default withCookies(
	connect(mapStateToProps, null)(UniversalSearchStrip),
);
