import React from 'react';
import Link from 'next/link';
import { withRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';
import {
	getCitiesMap as getZCitiesMap,
	getCurrentCityCode as getZCurrentCityCode,
} from 'Zustand/slices/cities/utils';
import { useZStore } from 'Zustand/ZustandProvider';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import { NotfoundSvg } from 'Assets/svg/alert/NotfoundSvg';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import {
	constructCityURL,
	getFilters,
	getLocationObjectFromRouter,
	removeKeysBasedOnConstant,
	replacePageQuery,
} from 'Utils/urlUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { FILTER_KEYS } from 'Constants/constants';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import LSpan from '../common/localizedTags/localizedSpan';

const Wrapper = styled.div`
	text-align: center;
	padding: 5rem 3.125rem;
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
};

const ProductsNotFoundElements = ({
	router,
	filters,
	city,
}: ProductsNotFoundElementsProps) => {
	const intl = useIntlAdapter();
	const citiesMap = useZStore(getZCitiesMap);
	const currentCityCode = useZStore(getZCurrentCityCode);

	const onFiltersResetClick = () => {
		const { query } = router;
		const newQuery = removeKeysBasedOnConstant(query, FILTER_KEYS);
		replacePageQuery(newQuery, false, {});
	};

	const getMessage = () => {
		const {
			query: { lang },
		} = router;
		if (filters.length > 0) {
			return (
				<p>
					<LSpan>{intl.t('DPCP_PRODUCT_NOT_FOUND.withFilter')}</LSpan>{' '}
					<LSpan className='' onClick={onFiltersResetClick}>
						{intl.t('CPF_RESET')}
					</LSpan>
				</p>
			);
		}
		let cityPageUrl = `${lang && lang !== 'en' ? '/[lang]' : ''}/${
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
				<LSpan>{intl.t('DPCP_PRODUCT_NOT_FOUND.withoutFilter')}</LSpan>
				&nbsp;
				<Link prefetch={false} href={cityPageUrl} className=''>
					<LSpan>&nbsp;{intl.t('CMN_GO_HOME')}</LSpan>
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

const mapStateToProps = (_: any, ownProps: any) => ({
	filters: getFilters(
		getLocationObjectFromRouter(
			ownProps.router.query,
			ownProps.router.pathname,
			ownProps.router.asPath,
		),
	),
	city: ownProps.router.query.city,
});

const ConnectedProductsNotFoundElements = (ownProps: any) => {
	const stateProps = useAppSelector((state: any) =>
		mapStateToProps(state, ownProps),
	);
	const dispatch = useAppDispatch();
	return (
		<ProductsNotFoundElements
			{...ownProps}
			{...stateProps}
			dispatch={dispatch}
		/>
	);
};

const ProductsNotFound = withRouter(
	ConnectedProductsNotFoundElements,
) as React.ComponentType<{ location?: any }>;

export default ProductsNotFound;
