/* Node Modules */
import React, { Component, createContext } from 'react';
import algoliasearch from 'algoliasearch/lite';

/* Utils */
import { getAlgoliaConfig } from 'Utils/keyUtils';

export const AlgoliaSearchContext = createContext(null);

class AlgoliaSearchContextProvider extends Component {
	state = {
		algoliaClient: null,
	};

	componentDidMount() {
		const { isBookingPage } = this.props;
		const { APPLICATION_ID, SEARCH_API } = getAlgoliaConfig();
		const algoliaClient = isBookingPage
			? null
			: algoliasearch(APPLICATION_ID, SEARCH_API);
		this.setState({
			algoliaClient,
		});
	}

	getAllAlgoliaIndexes = (searchIndexes, algoliaClient, lang) => {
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

	render() {
		const { children, searchIndexes, lang } = this.props;
		const { algoliaClient } = this.state;
		const algoliaSearchIndexes = this.getAllAlgoliaIndexes(
			searchIndexes,
			algoliaClient,
			lang,
		);
		return (
			<AlgoliaSearchContext.Provider
				value={{
					...algoliaSearchIndexes,
				}}
			>
				{children}
			</AlgoliaSearchContext.Provider>
		);
	}
}

export default AlgoliaSearchContextProvider;
