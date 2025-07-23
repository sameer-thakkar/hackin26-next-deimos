import React from 'react';
import { connect } from 'react-redux';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import BreadCrumb from 'Components/common/breadCrumb';

import {
	getExperiencePageEventCommonProperties,
	trackEvent,
} from 'Utils/analytics';
import { getBreadcrumbsForProductPage } from 'Utils/productUtils';
import { getCitiesMap, getHost, getProduct } from 'Utils/stateUtils';

const BreadCrumbWrapper = styled.div`
	padding-inline: 1.5rem;
	margin-bottom: 1.5rem;
`;

type BreadCrumbsProps = {
	product?: any;
	currentPage?: string;
	params?: any;
	citiesMap?: any;
	currentCityCode: string;
	shouldShowEntities: { showCategory: boolean; showSubCategory: boolean };
	host: string;
};

const BreadCrumbs = ({
	params,
	product,
	currentCityCode,
	citiesMap,
	shouldShowEntities,
	host,
}: BreadCrumbsProps) => {
	if (!product) return null;
	const {
		city: { code },
	} = product;
	const { lang = 'en' } = params;

	const currentCity = citiesMap?.[currentCityCode ?? code];
	const { linkTexts, linkUrls, linkTypes } = getBreadcrumbsForProductPage({
		product,
		city: currentCity,
		lang,
		...shouldShowEntities,
		host,
	});

	const trackNavigationBreadcrumbsClick = (type: any) => {
		trackEvent({
			eventName: 'Navigation Breadcrumbs Clicked',
			Type: type,
			...getExperiencePageEventCommonProperties(product),
		});
	};

	return (
		<BreadCrumbWrapper>
			<BreadCrumb
				linkTexts={linkTexts}
				linkUrls={linkUrls}
				linkTypes={linkTypes}
				trackNavigationBreadcrumbsClick={
					trackNavigationBreadcrumbsClick
				}
				isMobile
			/>
		</BreadCrumbWrapper>
	);
};

const mapStateToProps = (state: any, ownProps: any) => ({
	product: getProduct(state, ownProps.params.id),
	citiesMap: getCitiesMap(state),
	currentCityCode: state?.city?.currentCityCode,
	host: getHost(state),
});

const createBreadCrumbsPage = (comp: any) => connect(mapStateToProps)(comp);

export default createBreadCrumbsPage(BreadCrumbs);
