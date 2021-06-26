import React from 'react';
import { connect } from 'react-redux';
import { getApiString, getBaseUrl } from 'Utils/urlUtils';
import { getCitiesMap, getProduct } from 'Utils/stateUtils';
import BreadCrumb from 'Components/common/breadCrumb';
import PropTypes from 'prop-types';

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
	const linkTexts = [displayName].concat(
		collectionsFromRoot.map(category => category.get('displayName')).toJS(),
	);
	const linkUrls = [cityFeedLink].concat(
		collectionsFromRoot.map(category => linkUrl(category)).toJS(),
	);
	return (
		<div>
			<BreadCrumb linkTexts={linkTexts} linkUrls={linkUrls} />
		</div>
	);
};

BreadCrumbs.propTypes = {
	product: PropTypes.object.isRequired,
	currentPage: PropTypes.string,
	params: PropTypes.object.isRequired,
	citiesMap: PropTypes.object.isRequired,
};

const mapStateToProps = (state, ownProps) => ({
	product: getProduct(state, ownProps.params.id),
	citiesMap: getCitiesMap(state),
});

const createBreadCrumbsPage = comp => connect(mapStateToProps)(comp);

export default createBreadCrumbsPage(BreadCrumbs);
