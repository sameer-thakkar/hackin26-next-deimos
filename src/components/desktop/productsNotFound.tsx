import React from 'react';
import { connect } from 'react-redux';
import Link from 'next/link';
import { withRouter } from 'next/router';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import { NotfoundSvg } from 'Assets/svg/alert/NotfoundSvg';

import { getCitiesMap, getCurrentCityCode } from 'Utils/stateUtils';
import {
	constructCityURL,
	getFilters,
	getLocationObjectFromRouter,
	removeKeysBasedOnConstant,
	replacePageQuery,
} from 'Utils/urlUtils';

import { FILTER_KEYS } from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import LSpan from '../common/localizedTags/localizedSpan';

const Wrapper = styled.div`
	text-align: center;
	padding: 8em 5em;
	p {
		a {
			cursor: pointer;
			color: ${colors.GREY_DS.G3};
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE_HEAVY)};
			&:hover {
				text-decoration: underline;
			}
		}
	}
`;

type ProductsNotFoundElementsProps = {
	city?: string;
	filters?: any;
	router?: any;
	citiesMap?: any;
	currentCityCode?: any;
};

const ProductsNotFoundElements = ({
	router,
	filters,
	city,
	citiesMap,
	currentCityCode,
}: ProductsNotFoundElementsProps) => {
	const onFiltersResetClick = () => {
		const { query } = router;
		const newQuery = removeKeysBasedOnConstant(query, FILTER_KEYS);
		// @ts-expect-error TS(2554): Expected 3 arguments, but got 1.
		replacePageQuery(newQuery);
	};

	const getMessage = () => {
		const {
			query: { lang },
		} = router;
		if (filters.length > 0) {
			return (
				<p>
					<LSpan>{strings.DPCP_PRODUCT_NOT_FOUND.withFilter}</LSpan>{' '}
					<LSpan className='' onClick={onFiltersResetClick}>
						{strings.CPF_RESET}
					</LSpan>
				</p>
			);
		}
		let cityPageUrl = `${lang ? '/[lang]' : ''}/${
			city ? 'cities/[city]' : ''
		}`;
		if (citiesMap && currentCityCode)
			cityPageUrl = constructCityURL({
				currentCityCode,
				citiesMap,
				lang,
			});

		return (
			<p>
				<LSpan>{strings.DPCP_PRODUCT_NOT_FOUND.withoutFilter}</LSpan>
				<Link href={cityPageUrl}>
					<a className=''>
						<LSpan>&nbsp;{strings.CMN_GO_HOME}</LSpan>
					</a>
				</Link>
				.
			</p>
		);
	};

	return (
		<Wrapper className='products-not-found'>
			<NotfoundSvg />
			{getMessage()}
		</Wrapper>
	);
};

const mapStateToProps = (state: any, ownProps: any) => ({
	filters: getFilters(
		getLocationObjectFromRouter(
			ownProps.router.query,
			ownProps.router.pathname,
			ownProps.router.asPath,
		),
	),
	city: ownProps.router.query.city,
	citiesMap: getCitiesMap(state),
	currentCityCode: getCurrentCityCode(state),
});

const ProductsNotFound = withRouter(
	connect(mapStateToProps)(ProductsNotFoundElements),
);

export default ProductsNotFound;
