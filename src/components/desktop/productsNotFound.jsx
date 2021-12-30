import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import Link from 'next/link';
import {
	getFilters,
	getLocationObjectFromRouter,
	removeKeysBasedOnConstant,
	replacePageQuery,
} from 'Utils/urlUtils';
import LSpan from '../common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';

import { NotfoundSvg } from 'Assets/svg/alert';
import { FILTER_KEYS } from 'Constants/constants';

class ProductsNotFoundElements extends React.Component {
	onFiltersResetClick = () => {
		const {
			router: { query },
		} = this.props;
		const newQuery = removeKeysBasedOnConstant(query, FILTER_KEYS);
		replacePageQuery(newQuery);
	};

	getMessage = () => {
		const {
			filters,
			city,
			router: {
				query: { lang },
			},
		} = this.props;
		if (filters.length > 0) {
			return (
				<p>
					<LSpan>{strings.DPCP_PRODUCT_NOT_FOUND.withFilter}</LSpan>{' '}
					<LSpan
						className='text-link'
						onClick={this.onFiltersResetClick}
					>
						{strings.CPF_RESET}
					</LSpan>
				</p>
			);
		}
		return (
			<p>
				<LSpan>{strings.DPCP_PRODUCT_NOT_FOUND.withoutFilter}</LSpan>
				<Link
					href={`${lang ? '/[lang]' : ''}/${
						city ? 'cities/[city]' : ''
					}`}
					as={`${lang ? `/${lang}` : ''}${
						city ? `/cities/${city}` : ''
					}`}
				>
					<a className='text-link'>
						<LSpan>&nbsp;{strings.CMN_GO_HOME}</LSpan>
					</a>
				</Link>
				.
			</p>
		);
	};

	render() {
		return (
			<div className='products-not-found'>
				<NotfoundSvg />
				{this.getMessage()}
			</div>
		);
	}
}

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
});

const ProductsNotFound = withRouter(
	connect(mapStateToProps)(ProductsNotFoundElements),
);

export default ProductsNotFound;
