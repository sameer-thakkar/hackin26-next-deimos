/* Node Modules */
import React, { createContext } from 'react';
import algoliasearch from 'algoliasearch/lite';

/* Utils */
import { getAlgoliaConfig } from 'Utils/keyUtils';

export const AlgoliaSearchContext = createContext(null);

const AlgoliaSearchContextProvider = ({
	children,
	searchIndexes,
	lang,
	isBookingPage,
}) => {
	const [algoliaClient, setAlgoliaClient] = React.useState(null);

	React.useEffect(() => {
		const { APPLICATION_ID, SEARCH_API } = getAlgoliaConfig();
		const agClient = isBookingPage
			? null
			: algoliasearch(APPLICATION_ID, SEARCH_API);
		setAlgoliaClient(agClient);
	}, [isBookingPage]);

	const getAllAlgoliaIndexes = ({ searchIndexes, algoliaClient, lang }) => {
		const initiatedSearchIndexes = {};
		Object.keys(searchIndexes).forEach(
			searchIndex =>
				(initiatedSearchIndexes[searchIndex] = algoliaClient?.initIndex(
					`${searchIndexes[searchIndex]}${
						searchIndex !== 'citySearchIndex' ? `-${lang}` : ''
					}`,
				)),
		);
		return initiatedSearchIndexes;
	};

	return (
		<AlgoliaSearchContext.Provider
			value={getAllAlgoliaIndexes({
				searchIndexes,
				algoliaClient,
				lang,
			})}
		>
			{children}
		</AlgoliaSearchContext.Provider>
	);
};

export default AlgoliaSearchContextProvider;
