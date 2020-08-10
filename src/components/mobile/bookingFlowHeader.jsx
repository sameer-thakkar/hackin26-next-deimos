import React from 'react';
import Link from 'next/link';
import { connect } from 'react-redux';
import PropTypes from 'prop-types';
import { getHumanReadableDate, getHumanReadableTime } from 'Utils/dateUtils';
import { truncateWithEllipsis } from 'Utils/gen';
import {
	hasSeatingChart,
	isFixedTypeProduct,
	isFlexiProduct,
	isSeatmap,
} from 'Utils/bookingFlowUtils';
import { BOOKING_FLOW_STAGE } from 'Constants/constants';
import LSpan from '../common/localizedTags/localizedSpan';
import EmbedSVG from '../common/embedSVG';
import SearchIconSvg from 'Static/svg/feed-page.svg';
import { strings } from 'Constants/strings';
import { getDomainConfig } from 'Utils/stateUtils';
import Conditional from 'Components/common/conditional';

class BookingFlowHeader extends React.Component {
	getStep = () => {
		const { stage, pricing } = this.props;
		if (!stage) {
			return 1;
		}
		if (isFixedTypeProduct(pricing) || isFlexiProduct(pricing)) {
			switch (stage) {
				case BOOKING_FLOW_STAGE.SELECT:
					return 1;
				case BOOKING_FLOW_STAGE.CHECKOUT:
					return 2;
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
				case BOOKING_FLOW_STAGE.SEATMAP_CHECKOUT:
					return 3;
				default:
					return 1;
			}
		}
	};

	getTotalSteps = () =>
		2 +
		(isSeatmap(this.props.pricing) || hasSeatingChart(this.props.pricing));

	getTourName = () =>
		truncateWithEllipsis({ text: this.props.title, limit: 25 });

	getSelectedDateTime = () =>
		truncateWithEllipsis({
			text: `${getHumanReadableDate(
				this.props.booking.get('selectedDate'),
			)} | ${getHumanReadableTime(
				this.props.booking.get('selectedTime'),
			)}`,
			limit: 25,
		});

	getTitle = () => {
		const { stage } = this.props;
		switch (stage) {
			case BOOKING_FLOW_STAGE.CHECKOUT:
				return strings.CPCB_CONFIRM_N_PAY;
			case BOOKING_FLOW_STAGE.SEATMAP_VARIANT:
				return this.getSelectedDateTime();
			default:
				return this.getTourName();
		}
	};

	render() {
		const { showHelpLink } = this.props;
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
				<Conditional if={showHelpLink}>
					<Link prefetch={false} href={'/help'} to={'/help'}>
						<a className='header-chat-button' href={'/help'}>
							<EmbedSVG
								path={SearchIconSvg}
								symbolID='help-icon-mobile'
							/>
						</a>
					</Link>
				</Conditional>
			</div>
		);
	}
}

BookingFlowHeader.propTypes = {
	title: PropTypes.string,
	stage: PropTypes.string,
	pricing: PropTypes.object,
	booking: PropTypes.object,
	host: PropTypes.string.isRequired,
	showHelpLink: PropTypes.bool.isRequired,
};

const mapStateToProps = state => ({
	showHelpLink: getDomainConfig(state, ['showHelpLink']),
});

export default connect(mapStateToProps, null)(BookingFlowHeader);
