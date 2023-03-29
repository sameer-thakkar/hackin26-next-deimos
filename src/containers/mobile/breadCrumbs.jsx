import React from 'react';
import { connect } from 'react-redux';
import PropTypes from 'prop-types';
import styled from 'styled-components';

import BreadCrumb from 'Components/common/breadCrumb';

import {
	getExperiencePageEventCommonProperties,
	trackEvent,
} from 'Utils/analytics';
import { getBreadcrumbsForProductPage } from 'Utils/productUtils';
import { getCitiesMap, getProduct } from 'Utils/stateUtils';

const BreadCrumbWrapper = styled.div`
	margin: 0.8rem 0;

	.bread-crumb-wrapper {
		padding: 0 2.4rem;
	}
`;

const BreadCrumbs = ({ params, product, citiesMap }) => {
	if (!product) return null;

	const {
		city: { code },
	} = product;
	const { lang = 'en' } = params;

	const currentCity = citiesMap?.[code];
	const { linkTexts, linkUrls, linkTitles, linkTypes } =
		getBreadcrumbsForProductPage({
			product,
			city: currentCity,
			lang,
		});

	const trackNavigationBreadcrumbsClick = type => {
		trackEvent({
			eventName: 'Navigation Breadcrumbs Clicked',
			Type: type,
			...getExperiencePageEventCommonProperties(product),
		});
	};

	return (
		<BreadCrumbWrapper className={'bread-crumb-container'}>
			<BreadCrumb
				linkTexts={linkTexts}
				linkUrls={linkUrls}
				linkTitles={linkTitles}
				linkTypes={linkTypes}
				trackNavigationBreadcrumbsClick={
					trackNavigationBreadcrumbsClick
				}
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
