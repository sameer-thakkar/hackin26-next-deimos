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

type TPagePadding = '16px' | '24px';

const BreadCrumbWrapper = styled.div<{
	$pagePadding?: TPagePadding;
}>`
	padding-inline: ${({ $pagePadding }) =>
		$pagePadding === '16px' ? '1rem' : '1.5rem'};
	margin-bottom: 1.5rem;
`;

type BreadCrumbsProps = {
	product?: any;
	currentPage?: string;
	params?: any;
	citiesMap?: any;
	currentCityCode: string;
	shouldShowEntities: { showCategory: boolean; showSubCategory: boolean };
	pagePadding?: TPagePadding;
};

const BreadCrumbs = ({
	params,
	product,
	currentCityCode,
	citiesMap,
	shouldShowEntities,
	pagePadding = '24px',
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
	});

	const trackNavigationBreadcrumbsClick = (type: any) => {
		trackEvent({
			eventName: 'Navigation Breadcrumbs Clicked',
			Type: type,
			...getExperiencePageEventCommonProperties(product),
		});
	};

	return (
		<BreadCrumbWrapper $pagePadding={pagePadding}>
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
