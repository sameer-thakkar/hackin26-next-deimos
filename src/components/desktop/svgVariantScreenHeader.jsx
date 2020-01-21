import React from 'react';
import PropTypes from 'prop-types';
import { browserHistory, withRouter } from 'react-router';
import { connect } from 'react-redux';
import UrlUtils from 'Utils/urlUtils';
import StateUtils from 'Utils/stateUtils';
import EmbedSVG from '../core/common/embedSVG';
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
			return `/cities/${UrlUtils.getWebPathString(currentCityCode)}`;
		}
		return '/';
	};

	componentName = 'header';

	tourListPageSVG = require('../../../static/svg/tour-list-page.svg');

	render() {
		const { showHeader, product, location, whiteWashLogo } = this.props;
		if (!showHeader) {
			return null;
		}
		const { id } = product;
		return (
			<div className='booking-flow-header-wrapper'>
				<div className='booking-flow-header'>
					<div className='header-first-row'>
						<div className='left'>
							<EmbedSVG
								onClick={() => {
									browserHistory.goBack();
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
								productName={product.get('name')}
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
	location: ownProps.location,
	host: StateUtils.getHost(state),
	landingUrl: StateUtils.getUserLandingUrl(state),
	product: StateUtils.getProduct(state, ownProps.params.id),
	currentPage: StateUtils.getCurrentPage(state),
	currentCityCode: StateUtils.getCurrentCityCode(state),
	currentCityPhoneNumber: StateUtils.getCurrentCity(state)
		? StateUtils.getCurrentCity(state).get('phoneNumber')
		: HEADOUT_SUPPORT_LINE,
});

const Header = withRouter(
	connect(
		mapStateToProps,
		null,
	)(SVGVariantHeader),
);

export default Header;
