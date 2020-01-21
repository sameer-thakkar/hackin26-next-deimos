import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { Link, withRouter } from 'react-router';
import EmbedSVG from '../core/common/embedSVG';
import UrlUtils from 'Utils/urlUtils';
import LSpan from '../core/common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';

class ProductsNotFoundElements extends React.PureComponent {
	constructor(...args) {
		super(...args);
		this.notFoundSvgPath = require('../../../static/svg/alert.svg');
	}

	onFiltersResetClick = () => {
		const newQuery = UrlUtils.removeFilterKeys(this.props.location.query);
		UrlUtils.replacePageQuery(newQuery);
	};

	getMessage = () => {
		const { filters, cityWebPath } = this.props;
		if (filters.size > 0) {
			return (
				<p>
					<LSpan>{strings.DPCP_PRODUCT_NOT_FOUND.withFilter}</LSpan>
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
					className='text-link'
					to={`/cities${cityWebPath ? '/' : ''}${cityWebPath || ''}`}
				>
					<LSpan>{strings.CMN_GO_HOME}</LSpan>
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
	location: PropTypes.object.isRequired,
	filters: PropTypes.object.isRequired,
};

const mapStateToProps = (state, ownProps) => ({
	filters: UrlUtils.getFilters(ownProps.location),
	cityWebPath: ownProps.params.city,
});

const ProductsNotFound = withRouter(
	connect(mapStateToProps)(ProductsNotFoundElements),
);

export default ProductsNotFound;
