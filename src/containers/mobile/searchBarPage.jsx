import React from 'react';

import UniversalSearch from 'Containers/mobile/universalSearch';

import { AlgoliaSearchContext } from 'Contexts/algoliaSearchContext';
import { trackEvent } from 'Utils/analytics';
import HelmetUtilities from 'Utils/helmetUtils';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { SEARCH_LOCATION } from 'Constants/constants';

function SearchBarPage({ helmetFunctions, lang }) {
	const handleSearchBarDropdown = ({ initialState }) => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.SEARCH.STARTED,
			[ANALYTICS_PROPERTIES.INITIAL_STATE]: initialState,
		});
	};
	return (
		<AlgoliaSearchContext.Consumer>
			{algoliaSearchIndexes => (
				<>
					<HelmetUtilities {...helmetFunctions} />
					<UniversalSearch
						lang={lang}
						searchLocation={SEARCH_LOCATION.TOP}
						handleSearchBarDropdown={handleSearchBarDropdown}
						{...algoliaSearchIndexes}
					/>
				</>
			)}
		</AlgoliaSearchContext.Consumer>
	);
}

export default SearchBarPage;
