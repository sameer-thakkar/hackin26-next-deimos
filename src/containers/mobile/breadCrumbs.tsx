import React from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';
import { shallow } from 'zustand/shallow';
import { useZStore } from 'Zustand/ZustandProvider';

import BreadCrumb from 'Components/common/breadCrumb';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import {
	getExperiencePageEventCommonProperties,
	trackEvent,
} from 'Utils/analytics';
import { getBreadcrumbsForProductPage } from 'Utils/productUtils';
import { getProduct } from 'Utils/stateUtils';
import { selectCityContext } from 'Utils/zustandUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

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
	shouldShowEntities: { showCategory: boolean; showSubCategory: boolean };
	pagePadding?: TPagePadding;
};

const BreadCrumbs = ({
	params,
	product,
	shouldShowEntities,
	pagePadding = '24px',
}: BreadCrumbsProps) => {
	const intl = useIntlAdapter();
	const { cities: citiesMap, currentCityCode } = useZStore(
		selectCityContext,
		shallow,
	);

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
		intl,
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
});

const createBreadCrumbsPage = (Comp: any) => {
	const ConnectedBreadCrumbs = (ownProps: any) => {
		const stateProps = useAppSelector((state: any) =>
			mapStateToProps(state, ownProps),
		);
		const dispatch = useAppDispatch();
		return <Comp {...ownProps} {...stateProps} dispatch={dispatch} />;
	};
	return ConnectedBreadCrumbs;
};

export default createBreadCrumbsPage(BreadCrumbs);
