import React, { createContext } from 'react';
import algoliasearch, { SearchClient, SearchIndex } from 'algoliasearch/lite';

import { getAlgoliaConfig } from 'Utils/keyUtils';

export const AlgoliaSearchContext = createContext<{
	[key: string]: SearchIndex;
}>({});

const AlgoliaSearchContextProvider = ({
	children,
	searchIndexes,
	lang,
	isBookingPage,
}: any) => {
	const [algoliaClient, setAlgoliaClient] =
		React.useState<SearchClient | null>(null);

	React.useEffect(() => {
		const { APPLICATION_ID, SEARCH_API } = getAlgoliaConfig();
		const agClient = isBookingPage
			? null
			: algoliasearch(APPLICATION_ID, SEARCH_API);
		setAlgoliaClient(agClient);
	}, [isBookingPage]);

	const getAllAlgoliaIndexes = ({
		searchIndexes,
		algoliaClient,
		lang,
	}: {
		searchIndexes: { [key: string]: string };
		algoliaClient: SearchClient | null;
		lang: string;
	}) => {
		const initiatedSearchIndexes: {
			[key: string]: SearchIndex;
		} = {};
		Object.keys(searchIndexes).forEach(
			searchIndex =>
				(initiatedSearchIndexes[searchIndex] = algoliaClient?.initIndex(
					`${searchIndexes[searchIndex]}${
						searchIndex !== 'citySearchIndex' ? `-${lang}` : ''
					}`,
				)!),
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
