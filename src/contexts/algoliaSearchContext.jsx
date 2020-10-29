/* Node Modules */
import React, { createContext, Component } from 'react';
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
		const { SEARCH_API, APPLICATION_ID } = getAlgoliaConfig();
		const algoliaClient = isBookingPage
			? null
			: algoliasearch(APPLICATION_ID, SEARCH_API);
		this.setState({
			algoliaClient,
		});
	}

	getAllAlgoliaIndexes = (searchIndexes, algoliaClient) => {
		const initiatedSearchIndexes = {};
		Object.keys(searchIndexes).forEach(
			searchIndex =>
				(initiatedSearchIndexes[searchIndex] = algoliaClient?.initIndex(
					`${searchIndexes[searchIndex]}`,
				)),
		);
		return initiatedSearchIndexes;
	};

	render() {
		const { children, searchIndexes } = this.props;
		const { algoliaClient } = this.state;
		const algoliaSearchIndexes = this.getAllAlgoliaIndexes(
			searchIndexes,
			algoliaClient,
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
