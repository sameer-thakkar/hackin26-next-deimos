import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import Link from 'next/link';
import EmbedSVG from '../core/common/embedSVG';
import { getFilters, removeFilterKeys, replacePageQuery } from 'Utils/urlUtils';
import LSpan from '../core/common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';

class ProductsNotFoundElements extends React.PureComponent {
	constructor(...args) {
		super(...args);
		this.notFoundSvgPath = require('Static/svg/alert.svg');
	}

	onFiltersResetClick = () => {
		const { asPath, pathname } = this.props.location;
		const newQuery = removeFilterKeys(this.props.location.query);
		replacePageQuery(pathname, asPath, newQuery);
	};

	getMessage = () => {
		const { filters, cityWebPath, location } = this.props;
		const { query: lang } = location;
		if (filters.size > 0) {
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
					href={`${lang ? '/[lang]' : ''}/cities/[city]`}
					as={`${lang ? `/${lang}` : ''}/cities${
						cityWebPath ? '/' : ''
					}${cityWebPath || ''}`}
				>
					<a className='text-link'>
						<LSpan>{strings.CMN_GO_HOME}</LSpan>
					</a>
				</Link>
				.
			</p>
		);
	};

	render() {
		return (
			<div className='products-not-found'>
				<EmbedSVG path={this.notFoundSvgPath} symbolID='notfound' />
				{this.getMessage()}
			</div>
		);
	}
}

ProductsNotFoundElements.propTypes = {
	cityWebPath: PropTypes.string,
	filters: PropTypes.object.isRequired,
	location: PropTypes.object.isRequired,
};

const mapStateToProps = (state, ownProps) => ({
	filters: getFilters(ownProps.location),
	cityWebPath: ownProps.location.query.city,
});

const ProductsNotFound = connect(mapStateToProps)(ProductsNotFoundElements);

export default ProductsNotFound;
