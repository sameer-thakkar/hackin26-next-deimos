import React from 'react';
import { connect } from 'react-redux';
import { getBaseUrl, getCityFeedLink } from 'Utils/urlUtils';
import StateUtils from 'Utils/stateUtils';
import BreadCrumb from 'Components/common/breadCrumb';
import PropTypes from 'prop-types';
import { PAGE_TYPES } from 'Constants/constants';

const BreadCrumbs = ({ params, product, currentPage }) => {
	if (currentPage !== PAGE_TYPES.PRODUCT || !product) return null;
	const {
		categoriesFromRoot,
		city: { code: cityCode, displayName },
	} = product;
	const { lang } = params;
	const cityFeedLink = getCityFeedLink(cityCode);
	const langPrefix = lang ? `/${lang}` : '';
	const linkUrl = category =>
		`${getBaseUrl()}${langPrefix}/category/${category.get(
			'id',
		)}/${category.get('urlSlug')}`;
	const linkTexts = [displayName].concat(
		categoriesFromRoot.map(category => category.get('displayName')).toJS(),
	);
	const linkUrls = [cityFeedLink].concat(
		categoriesFromRoot.map(category => linkUrl(category)).toJS(),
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
};

const mapStateToProps = (state, ownProps) => {
	const id = ownProps.params.id;
	return {
		product: StateUtils.getProduct(state, id),
	};
};

const createBreadCrumbsPage = comp => connect(mapStateToProps)(comp);

export default createBreadCrumbsPage(BreadCrumbs);
