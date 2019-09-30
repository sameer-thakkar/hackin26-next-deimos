import React from 'react';
import PropTypes from 'prop-types';
/* Utils */
import DateUtils from 'Utils/dateUtils';
import { openChat } from 'Utils/chatUtils';
import Gen from 'Utils/gen';
import { isFixedTypeProduct, isFlexiProduct } from 'Utils/bookingFlowUtils';
import { BOOKING_FLOW_STAGE } from 'Constants/constants';

import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import EmbedSVG from 'Components/core/common/embedSVG';
import Conditional from 'Components/core/common/conditional';
import { isNonHeadoutWhitelabel } from 'Utils/hostUtils';

/* Constants */

class NewBookingFlowHeader extends React.PureComponent {
	onClickOpenChat = () => {
		openChat();
	};

	getStep = () => {
		const { stage } = this.props;
		if (this.isFixedTypeProduct) {
			switch (stage) {
				case BOOKING_FLOW_STAGE.SELECT:
					return 1;
				case BOOKING_FLOW_STAGE.CHECKOUT:
					return 2;
				default:
					return 1;
			}
		} else if (this.isFlexiTypeProduct) {
			switch (stage) {
				case BOOKING_FLOW_STAGE.SELECT:
					return 1;
				case BOOKING_FLOW_STAGE.CHECKOUT:
				case BOOKING_FLOW_STAGE.CHECKOUT_OLD:
					return 2;
				case BOOKING_FLOW_STAGE.PAYMENT:
					return 3;
				default:
					return 1;
			}
		} else {
			switch (stage) {
				case BOOKING_FLOW_STAGE.SVG_SELECT:
				case BOOKING_FLOW_STAGE.SELECT:
					return 1;
				case BOOKING_FLOW_STAGE.SVG_VARIANT:
				case BOOKING_FLOW_STAGE.SEATMAP_VARIANT:
					return 2;
				case BOOKING_FLOW_STAGE.SVG_CHECKOUT:
				case BOOKING_FLOW_STAGE.SEATMAP_CHECKOUT:
				case BOOKING_FLOW_STAGE.CHECKOUT_OLD:
					return 3;
				case BOOKING_FLOW_STAGE.PAYMENT:
					return 4;
				default:
					return 1;
			}
		}
	};

	getTotalSteps = () => {
		if (this.isFixedTypeProduct) {
			return 2;
		}
		return 4;
	};
	getCheckoutAndPaymentScreenText = () => 'Pay & Confirm';

	getTourName = () =>
		Gen.truncateWithEllipsis({ text: this.props.title, limit: 25 });

	getSelectedDateTime = () =>
		Gen.truncateWithEllipsis({
			text: `${DateUtils.getHumanReadableDate(
				this.props.booking.get('selectedDate'),
			)} | ${DateUtils.getHumanReadableTime(
				this.props.booking.get('selectedTime'),
			)}`,
			limit: 25,
		});

	getTitle = () => {
		const { stage } = this.props;
		switch (stage) {
			case BOOKING_FLOW_STAGE.SEATMAP_CHECKOUT:
			case BOOKING_FLOW_STAGE.SVG_CHECKOUT:
			case BOOKING_FLOW_STAGE.CHECKOUT:
			case BOOKING_FLOW_STAGE.PAYMENT:
				return this.getCheckoutAndPaymentScreenText();
			case BOOKING_FLOW_STAGE.SEATMAP_VARIANT:
				return this.getSelectedDateTime();
			default:
				return this.getTourName();
		}
	};

	searchIconSvg = require('Static/svg/feed-page.svg');

	isFixedTypeProduct = isFixedTypeProduct(this.props.pricing);

	isFlexiTypeProduct = isFlexiProduct(this.props.pricing);

	render() {
		const { host } = this.props;
		return (
			<div className='booking-flow-header-wrapper'>
				<div className='booking-flow-header-container'>
					<div className='booking-flow-header-content'>
						<div className='booking-flow-header-stage'>
							STEP {this.getStep()}/{this.getTotalSteps()}
						</div>
						<LSpan className='booking-flow-header-title'>
							{this.getTitle()}
						</LSpan>
					</div>
				</div>
				<Conditional if={!isNonHeadoutWhitelabel({ host })}>
					<a className='header-chat-button' href={'/help'}>
						<EmbedSVG
							path={this.searchIconSvg}
							symbolID='help-icon-mobile'
						/>
					</a>
				</Conditional>
			</div>
		);
	}
}

NewBookingFlowHeader.propTypes = {
	title: PropTypes.string,
	stage: PropTypes.string,
	pricing: PropTypes.object.isRequired,
	booking: PropTypes.object.isRequired,
	host: PropTypes.string.isRequired,
};

export default NewBookingFlowHeader;
