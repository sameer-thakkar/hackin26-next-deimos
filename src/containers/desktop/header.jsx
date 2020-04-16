import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import Router from 'next/router';

/* Utils */
import StateUtils from 'Utils/stateUtils';
import ImageUtils from 'Utils/imageUtils';
/* Component */
import EmbedSvg from 'Components/core/common/embedSVG';
import CancellationBadge from 'Components/mobile/cancellationBadge';
import Logo from '../common/logo';
import ProductUtils from 'Utils/productUtils';
import { constructCityURL } from 'Utils/urlUtils';

class BookingFlowHeaderElem extends React.PureComponent {
	static propTypes = {
		id: PropTypes.string.isRequired,
		product: PropTypes.object.isRequired,
		currentCityCode: PropTypes.string,
	};

	onGoBackClicked = () => {
		Router.back();
	};

	getProductImage() {
		const { product } = this.props;
		const imageUrl = ProductUtils.getPrimaryImageUrl(product);
		return ImageUtils.getImgixImageUrlFixed(imageUrl, 400, 300, 30);
	}

	bookingPageSvg = require('Static/svg/booking-page.svg');

	render() {
		const { product, currentCityCode } = this.props;
		const { name } = product;
		return (
			<div className='booking-page-header'>
				<img
					className='product-image-top-banner'
					role='presentation'
					src={this.getProductImage()}
				/>
				<div className='booking-slot'>
					<div className='booking-slot-left'>
						<Logo clickUrl={constructCityURL(currentCityCode)} />
						<div
							className='product-name-wrapper'
							onClick={this.onGoBackClicked}
						>
							<EmbedSvg
								className='go-back'
								path={this.bookingPageSvg}
								symbolID='long-right-arrow'
							/>
							<h1 className='product-name'>{name}</h1>
						</div>
					</div>
					<CancellationBadge product={product} />
				</div>
			</div>
		);
	}
}

const mapStateToProps = (state, ownProps) => ({
	product: StateUtils.getProduct(state, ownProps.id),
	currentCityCode: StateUtils.getCurrentCityCode(state),
});

const BookingHeader = connect(mapStateToProps)(BookingFlowHeaderElem);

export default BookingHeader;
