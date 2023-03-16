import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import styled from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';
import Link from 'next/link';
import {
	constructCityURL,
	getFilters,
	getLocationObjectFromRouter,
	removeKeysBasedOnConstant,
	replacePageQuery,
} from 'Utils/urlUtils';
import LSpan from '../common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';

import { FILTER_KEYS } from 'Constants/constants';
import { getCitiesMap, getCurrentCityCode } from 'Utils/stateUtils';
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';
import { NotfoundSvg } from 'Assets/svg/alert/NotfoundSvg';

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

const ProductsNotFoundElements = ({
	router,
	filters,
	city,
	citiesMap,
	currentCityCode,
}) => {
	const onFiltersResetClick = () => {
		const { query } = router;
		const newQuery = removeKeysBasedOnConstant(query, FILTER_KEYS);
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

ProductsNotFoundElements.propTypes = {
	city: PropTypes.string,
	filters: PropTypes.object,
};

const mapStateToProps = (state, ownProps) => ({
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
