import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { withRouter } from 'react-router';
import StateUtils from 'Utils/stateUtils';
import Logo from '../common/logo';
import SupportOptionsDropdown from 'Components/desktop/supportOptions';
import HeaderLoginBoxWrapper from './headerLoginBoxWrapper';
import { strings } from 'Constants/strings';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import EmbedSvg from 'Components/core/common/embedSVG';
import CityUtils from 'Utils/cityUtils';
import { HEADOUT_SUPPORT_LINE } from 'Constants/constants';
import { constructCityURL } from 'Utils/urlUtils';

class BookingFlowHeaderElements extends React.PureComponent {
	static propTypes = {
		id: PropTypes.number.isRequired,
		product: PropTypes.object.isRequired,
		location: PropTypes.object.isRequired,
		currentCity: PropTypes.object,
		showBreadCrumbs: PropTypes.bool,
		currentCityCode: PropTypes.string,
	};

	getBreadCrumbText = i => {
		const {
			product: { name },
		} = this.props;
		switch (i) {
			case 0:
				return name.toUpperCase();
			case 1:
				return strings.SEATMAP_SELECT_PAGE.SEATS;
			case 2:
				return strings.SEATMAP_SELECT_PAGE.CONFIRM_PAY;
			default:
				return '';
		}
	};

	getStageIndex = () => {
		const {
			location: { pathname },
		} = this.props;
		return pathname.includes('checkout') ? 2 : 1;
	};

	getBreadCrumbs = () =>
		[...Array(3)].map((_, i) => {
			const breadCrumbName = this.getBreadCrumbText(i);
			return (
				<div className='breadcrumb-single'>
					<LSpan
						className={`text ${
							i === this.getStageIndex() ? 'red' : 'bold-text'
						} ${i === 0 ? 'bold-text' : ''} ${
							i === 2 && this.getStageIndex() === 1
								? 'normal-text'
								: ''
						} `}
					>
						{`${i + 1}. ${breadCrumbName}`}
					</LSpan>
					<EmbedSvg path={this.headerSVG} symbolID='right-arrow' />
				</div>
			);
		});

	headerSVG = require('Static/svg/product-page.svg');

	render() {
		const { currentCity, showBreadCrumbs, currentCityCode } = this.props;
		const phoneNumber = currentCity
			? CityUtils.getPhoneNumber(currentCity)
			: HEADOUT_SUPPORT_LINE;
		return (
			<div className='booking-header-wrapper'>
				<div className='booking-header'>
					<div className='logo-container'>
						<Logo clickUrl={constructCityURL(currentCityCode)} />
					</div>
					{showBreadCrumbs ? (
						<div className='breadcrumbs-container'>
							{this.getBreadCrumbs()}
						</div>
					) : null}
					<div className='supportLoginContainer'>
						<div className='support-container'>
							<EmbedSvg
								path={this.headerSVG}
								symbolID='support-icon'
							/>
							<SupportOptionsDropdown
								currentCityPhoneNumber={phoneNumber}
							/>
						</div>
						<div className='login-box-container'>
							<HeaderLoginBoxWrapper showWishlist={false} />
						</div>
					</div>
				</div>
			</div>
		);
	}
}

const mapStateToProps = (state, ownProps) => ({
	product: StateUtils.getProduct(state, ownProps.id),
	currentCity: StateUtils.getCurrentCity(state),
	currentCityCode: StateUtils.getCurrentCityCode(state),
});

const BookingFlowHeader = withRouter(
	connect(mapStateToProps)(BookingFlowHeaderElements),
);

export default BookingFlowHeader;
