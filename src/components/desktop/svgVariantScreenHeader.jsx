import React from 'react';
import PropTypes from 'prop-types';
import Router, { withRouter } from 'next/router';
import { connect } from 'react-redux';
import { getLocationObjectFromRouter, getWebPathString } from 'Utils/urlUtils';
import {
	getHost,
	getUserLandingUrl,
	getProduct,
	getCurrentPage,
	getCurrentCityCode,
	getCurrentCity,
} from 'Utils/stateUtils';
import EmbedSVG from '../common/embedSVG';
import FlowStageDisplay from './flowStageDisplay';
import HeaderLoginBoxWrapper from 'Containers/desktop/headerLoginBoxWrapper';
import Logo from 'Containers/common/logo';
import { HEADOUT_SUPPORT_LINE } from 'Constants/constants';

class SVGVariantHeader extends React.PureComponent {
	getFeedClickUrl = () => {
		const { currentCityCode, landingUrl, host } = this.props;
		if (landingUrl) {
			return landingUrl;
		}
		if (host.startsWith('book.')) {
			return `//${host.replace('book.', 'www.')}`;
		}
		if (currentCityCode) {
			return `/cities/${getWebPathString(currentCityCode)}`;
		}
		return '/';
	};

	componentName = 'header';

	tourListPageSVG = require('Static/svg/tour-list-page.svg');

	render() {
		const { showHeader, product, location, whiteWashLogo } = this.props;
		if (!showHeader) {
			return null;
		}
		const { id, name } = product;
		return (
			<div className='booking-flow-header-wrapper'>
				<div className='booking-flow-header'>
					<div className='header-first-row'>
						<div className='left'>
							<EmbedSVG
								onClick={() => {
									Router.back();
								}}
								className='back-header'
								path={this.tourListPageSVG}
								symbolID='back-button-grey'
							/>
							<Logo
								clickUrl={this.getFeedClickUrl()}
								whitewash={whiteWashLogo}
							/>
						</div>
						<div className='mid'>
							<FlowStageDisplay
								tourId={id}
								location={location}
								productName={name}
							/>
						</div>
						<div className='right'>
							<HeaderLoginBoxWrapper showWishlist={false} />
						</div>
					</div>
				</div>
			</div>
		);
	}
}

SVGVariantHeader.propTypes = {
	showHeader: PropTypes.bool,
	location: PropTypes.object.isRequired,
	host: PropTypes.string.isRequired,
	landingUrl: PropTypes.string,
	product: PropTypes.object.isRequired,
	currentPage: PropTypes.string.isRequired,
	currentCityCode: PropTypes.string,
	currentCityPhoneNumber: PropTypes.string,
	whiteWashLogo: PropTypes.bool,
};

const mapStateToProps = (state, ownProps) => ({
	location: getLocationObjectFromRouter(
		ownProps.router.query,
		ownProps.router.pathname,
		ownProps.router.asPath,
	),
	host: getHost(state),
	landingUrl: getUserLandingUrl(state),
	product: getProduct(state, ownProps.router.query.id),
	currentPage: getCurrentPage(state),
	currentCityCode: getCurrentCityCode(state),
	currentCityPhoneNumber: getCurrentCity(state)
		? getCurrentCity(state).get('phoneNumber')
		: HEADOUT_SUPPORT_LINE,
});

const Header = withRouter(connect(mapStateToProps, null)(SVGVariantHeader));

export default Header;
