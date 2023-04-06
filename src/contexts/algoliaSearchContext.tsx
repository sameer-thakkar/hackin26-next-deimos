import React, { createContext } from 'react';
import algoliasearch from 'algoliasearch/lite';

import { getAlgoliaConfig } from 'Utils/keyUtils';

export const AlgoliaSearchContext = createContext(null);

const AlgoliaSearchContextProvider = ({
	children,
	searchIndexes,
	lang,
	isBookingPage,
}: any) => {
	const [algoliaClient, setAlgoliaClient] = React.useState(null);

	React.useEffect(() => {
		const { APPLICATION_ID, SEARCH_API } = getAlgoliaConfig();
		const agClient = isBookingPage
			? null
			: algoliasearch(APPLICATION_ID, SEARCH_API);
		// @ts-expect-error TS(2345): Argument of type 'SearchClient | null' is not assi... Remove this comment to see the full error message
		setAlgoliaClient(agClient);
	}, [isBookingPage]);

	const getAllAlgoliaIndexes = ({
		searchIndexes,
		algoliaClient,
		lang,
	}: any) => {
		const initiatedSearchIndexes = {};
		Object.keys(searchIndexes).forEach(
			searchIndex =>
				// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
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
			// @ts-expect-error TS(2322): Type '{}' is not assignable to type 'null'.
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
