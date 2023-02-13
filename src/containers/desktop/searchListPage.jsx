/* Node Dependencies */
import React from 'react';
import styled from 'styled-components';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import dynamic from 'next/dynamic';
import { getFontDetailsByLabel } from '@headout/aer';

/* Utilities */
import {
	checkSearchListResults,
	hasSearchResults,
	haveSearchResultsLoaded,
	mapDispatchToProps,
	mapStateToProps,
	sendAnalyticsSearchEvents,
} from 'Utils/searchListPage';
import HelmetUtilities from 'Utils/helmetUtils';

/* Components/Containers */
import PageLoader from 'Components/common/pageLoader';
import LH2 from 'Components/common/localizedTags/localizedHeading2';
import Conditional from 'Components/common/conditional';
const ProductCollectionSection = dynamic(() =>
	import('Containers/common/productCollectionSection'),
);
const NoSearchResultFound = dynamic(() =>
	import('Containers/common/noSearchResultFound'),
);

/* Constants */
import { strings } from 'Constants/strings';
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const SearchedQueryHeading = styled.div`
	width: 120rem;
	margin: 2.4rem auto 0;
	h2 {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE)}
		color: ${colors.GREY_DS.G2};
		span.bold-text {
			font-size: inherit;
			font-weight: 500;
		}
	}
`;

class SearchListPageElements extends React.Component {
	state = {
		resultFound: false,
	};

	static propTypes = {
		query: PropTypes.string,
		cityCode: PropTypes.string,
		cityBasedSearchResults: PropTypes.object,
		worldWideSearchResults: PropTypes.object,
		onMountDispatch: PropTypes.func,
		showMorePressed: PropTypes.func,
		onAddWorldWideProduct: PropTypes.func,
		onUrlChange: PropTypes.func,
		citiesMap: PropTypes.object,
		isFetchingCityBasedResults: PropTypes.bool,
		isFetchingWorldWideResults: PropTypes.bool,
	};

	componentDidMount = () => {
		const { query, cityCode, onMountDispatch } = this.props;
		onMountDispatch({ query, cityCode });
	};

	UNSAFE_componentWillUpdate(nextProps) {
		const { cityCode, query, onUrlChange } = this.props;
		if (nextProps.cityCode !== cityCode || nextProps.query !== query) {
			onUrlChange({
				nextCityCode: nextProps.cityCode,
				nextQuery: nextProps.query,
			});
		}
	}

	componentDidUpdate(prevProps) {
		const {
			query,
			onAddWorldWideProduct,
			cityBasedSearchResults,
			worldWideSearchResults,
			isFetchingCityBasedResults,
			isFetchingWorldWideResults,
			cityCode,
		} = this.props;
		if (
			prevProps.isFetchingCityBasedResults &&
			!isFetchingCityBasedResults &&
			!hasSearchResults(worldWideSearchResults)
		) {
			onAddWorldWideProduct({ query });
		}
		if (
			haveSearchResultsLoaded({
				cityBasedSearchResults,
				worldWideSearchResults,
				isFetchingCityBasedResults,
				isFetchingWorldWideResults,
				cityCode,
			})
		) {
			sendAnalyticsSearchEvents(
				query,
				cityBasedSearchResults,
				worldWideSearchResults,
				cityCode,
			);
		}
		const { resultFound } = this.state;
		if (!resultFound) {
			const isResultFound = checkSearchListResults(
				cityBasedSearchResults,
				worldWideSearchResults,
				cityCode,
			);
			if (isResultFound) this.setState({ resultFound: isResultFound });
		}
	}

	render() {
		const {
			cityBasedSearchResults,
			worldWideSearchResults,
			isFetchingCityBasedResults,
			isFetchingWorldWideResults,
			cityCode,
			citiesMap,
			showMorePressed,
			helmetFunctions,
			query,
			params: { lang = 'en' },
		} = this.props;
		const { resultFound } = this.state;

		const isFetching =
			!resultFound &&
			(isFetchingCityBasedResults || isFetchingWorldWideResults);

		if (isFetching) return <PageLoader />;

		if (!resultFound)
			return (
				<NoSearchResultFound
					helmetFunctions={helmetFunctions}
					query={query}
				/>
			);

		return (
			<div className='search-page-wrapper'>
				<HelmetUtilities {...helmetFunctions} />
				<Conditional if={query}>
					<SearchedQueryHeading>
						<LH2>
							{strings.SEARCH_LIST_PAGE.SHOWING_RESULTS}{' '}
							<span className='bold-text'>{query}</span>{' '}
						</LH2>
					</SearchedQueryHeading>
				</Conditional>
				<Conditional if={!!cityBasedSearchResults}>
					<ProductCollectionSection
						searchResults={cityBasedSearchResults}
						isCityBasedSearch={true}
						cityCode={cityCode}
						showMorePressed={showMorePressed}
						query={query}
						citiesMap={citiesMap}
						lang={lang}
						isFetching={isFetchingCityBasedResults}
					/>
				</Conditional>
				<Conditional if={!!worldWideSearchResults}>
					<ProductCollectionSection
						searchResults={worldWideSearchResults}
						isCityBasedSearch={false}
						cityCode={cityCode}
						showMorePressed={showMorePressed}
						query={query}
						citiesMap={citiesMap}
						lang={lang}
						isFetching={isFetchingWorldWideResults}
					/>
				</Conditional>
			</div>
		);
	}
}

const connectSearchListPage = connect(mapStateToProps, mapDispatchToProps);

const SearchListPage = connectSearchListPage(SearchListPageElements);

export default SearchListPage;
