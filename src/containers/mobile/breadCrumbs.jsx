/* Node Dependencies */
import React from 'react';
import { connect } from 'react-redux';
import styled from 'styled-components';
import PropTypes from 'prop-types';

/* Utilities */
import { getApiString, getBaseUrl } from 'Utils/urlUtils';
import { getCitiesMap, getProduct } from 'Utils/stateUtils';

/* Components */
import BreadCrumb from 'Components/common/breadCrumb';

const BreadCrumbWrapper = styled.div`
	padding: 0 2.4em 2.4em 2.4em;
`;

const BreadCrumbs = ({ params, product, citiesMap }) => {
	if (!product) return null;
	const {
		collectionsFromRoot,
		city: { code: cityCode, displayName },
	} = product;
	const { lang = 'en' } = params;

	const apiLang = getApiString(lang);
	const cityFeedLink = citiesMap.getIn([cityCode, 'urlSlugs', apiLang]);
	const linkUrl = category =>
		`${getBaseUrl()}${category.getIn(['urlSlugs', apiLang])}`;
	let linkTexts;
	let linkUrls;
	if (collectionsFromRoot.size > 0) {
		linkTexts = [displayName].concat(
			collectionsFromRoot
				.map(collection => collection.get('displayName'))
				.toJS(),
		);
		linkUrls = [cityFeedLink].concat(
			collectionsFromRoot.map(collection => linkUrl(collection)).toJS(),
		);
	} else {
		const { primaryCategory, primarySubCategory } = product;

		linkTexts = [displayName]
			.concat(primaryCategory.get('displayName'))
			.concat(primarySubCategory.get('displayName'));
		linkUrls = [cityFeedLink]
			.concat(linkUrl(primaryCategory))
			.concat(linkUrl(primarySubCategory));
	}
	return (
		<BreadCrumbWrapper className={'bread-crumb-container'}>
			<BreadCrumb
				linkTexts={linkTexts}
				linkUrls={linkUrls}
				lastUrlClickable
			/>
		</BreadCrumbWrapper>
	);
};

BreadCrumbs.propTypes = {
	product: PropTypes.object,
	currentPage: PropTypes.string,
	params: PropTypes.object,
	citiesMap: PropTypes.object,
};

const mapStateToProps = (state, ownProps) => ({
	product: getProduct(state, ownProps.params.id),
	citiesMap: getCitiesMap(state),
});

const createBreadCrumbsPage = comp => connect(mapStateToProps)(comp);

export default createBreadCrumbsPage(BreadCrumbs);
