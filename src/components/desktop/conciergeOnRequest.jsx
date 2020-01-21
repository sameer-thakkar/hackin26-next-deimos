import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { withRouter } from 'react-router';
import {
	getPhoneNumber,
	triggerBookingRequestMail,
} from 'Utils/conciergeUtils';
import { openChat } from 'Utils/chatUtils';
import StateUtils from 'Utils/stateUtils';
import EmbedSvg from '../core/common/embedSVG';
import LSpan from '../core/common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';

class ConciergeOnRequestElements extends React.Component {
	static propTypes = {
		currentCity: PropTypes.object.isRequired,
		product: PropTypes.object.isRequired,
		pricing: PropTypes.object.isRequired,
		booking: PropTypes.object.isRequired,
	};

	componentDidMount() {
		this.tourListPageSVG = require('../../../static/svg/product.svg');
	}

	onMailClick = () => {
		const { product, pricing, booking, currentCity } = this.props;
		triggerBookingRequestMail(product, pricing, booking, currentCity);
	};

	onChatClick = () => {
		openChat();
	};

	render() {
		const { currentCity } = this.props;
		const phoneNumber = getPhoneNumber(currentCity);
		/* eslint-disable max-len */
		return (
			<div className='concierge-on-request'>
				<h2 className='limited-availability-header'>
					<LSpan>{strings.CPCOR_LIMITED_AVAILABILITY.header}</LSpan>
				</h2>
				<ul className='limited-availability-subtext'>
					<li>
						<LSpan>
							{strings.CPCOR_LIMITED_AVAILABILITY.content.line1}
						</LSpan>
					</li>
					<li>
						<LSpan>
							{strings.CPCOR_LIMITED_AVAILABILITY.content.line2}
						</LSpan>
					</li>
					<li>
						<LSpan>
							{strings.CPCOR_LIMITED_AVAILABILITY.content.line3}
						</LSpan>
					</li>
				</ul>
				<div className='help-sections-wrapper'>
					<div
						className='help-section chat-section'
						onClick={this.onChatClick}
					>
						<EmbedSvg path={this.tourListPageSVG} symbolID='chat' />
						<div className='help-section-item'>
							<LSpan>{strings.CMN_CONTACT.chat}</LSpan>
						</div>
					</div>
					<div className='help-section call-section'>
						<EmbedSvg path={this.tourListPageSVG} symbolID='call' />
						<div className='help-section-item'>
							<LSpan>
								{strings.formatString(
									strings.CMN_CONTACT.call,
									phoneNumber,
								)}
							</LSpan>
						</div>
					</div>
					<div
						className='help-section mail-section'
						onClick={this.onMailClick}
					>
						<EmbedSvg path={this.tourListPageSVG} symbolID='mail' />
						<div className='help-section-item'>
							<LSpan>{strings.CMN_CONTACT.email}</LSpan>
						</div>
					</div>
				</div>
			</div>
		);
		/* eslint-enable max-len */
	}
}

const mapStateToProps = (state, ownProps) => ({
	currentCity: StateUtils.getCurrentCity(state),
	product: StateUtils.getProduct(state, ownProps.params.id),
	booking: StateUtils.getBooking(state, ownProps.params.id),
});

const ConciergeOnRequest = withRouter(
	connect(mapStateToProps)(ConciergeOnRequestElements),
);

export default ConciergeOnRequest;
