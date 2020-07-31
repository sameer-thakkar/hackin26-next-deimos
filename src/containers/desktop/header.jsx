import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import Router from 'next/router';
import StateUtils from 'Utils/stateUtils';
import ImageUtils from 'Utils/imageUtils';
import EmbedSvg from 'Components/common/embedSVG';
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

	bookingPageSvg = require('Static/svg/booking-page.svg');

	render() {
		const { product, currentCityCode } = this.props;
		const { name } = product;
		const imageUrl = ProductUtils.getPrimaryImageUrl(product);
		return (
			<div className='booking-page-header'>
				<img
					className='product-image-top-banner'
					role='presentation'
					alt={name}
					src={ImageUtils.getImgixImageUrlFixed(
						imageUrl,
						400,
						300,
						30,
					)}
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
