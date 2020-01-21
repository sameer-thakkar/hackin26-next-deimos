import React from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'react-router';
import PropTypes from 'prop-types';
import { Cookies, withCookies } from 'react-cookie';
import { strings } from 'Constants/strings';
import EnvUtils from 'Utils/envUtils';
import BookingUserField from './bookingUserField';
import StateUtils from 'Utils/stateUtils';
import { setUserDetails } from 'Actions/booking';
import {
	BOOKING_FLOW_TYPE,
	FIELD_NAME,
	PROFILE_TYPE,
	VARIANT_FLOW_TYPE,
} from 'Constants/constants';
import EmbedSvg from 'Components/core/common/embedSVG';
import LP from 'Components/core/common/localizedTags/localizedParagraph';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import Analytics from 'Utils/analytics';
import * as BookingFlowUtils from 'Utils/bookingFlowUtils';
import { hasSeatingChart } from 'Utils/bookingFlowUtils';
import SeatmapUtils from 'Utils/seatmapUtils';

if (!EnvUtils.isServer()) {
	require('Less/mobile/booking-user-details.less');
}

class BookingUserDetailsElements extends React.PureComponent {
	static propTypes = {
		product: PropTypes.object.isRequired,
		booking: PropTypes.object.isRequired,
		pricing: PropTypes.object.isRequired,
		user: PropTypes.object,
		onUserDetailsUpdate: PropTypes.func.isRequired,
		cookies: PropTypes.instanceOf(Cookies).isRequired,
		isSeatMap: PropTypes.bool,
		profileType: PropTypes.string,
	};

	componentWillReceiveProps(nextProps) {
		this.tryAutoPopulateSpecialFields(nextProps);
	}

	onUserFieldChange = (guestIndex, fieldIndex, value) => {
		const { booking, product, onUserDetailsUpdate } = this.props;
		const { userFields } = booking;
		const newUserFields = this.isPhoneField(guestIndex, fieldIndex)
			? userFields
					.setIn(
						[guestIndex, fieldIndex, 'value'],
						`+${value.replace(/\D+/g, '')}`,
					)
					.setIn([guestIndex, fieldIndex, 'unFormattedValue'], value)
			: userFields.setIn([guestIndex, fieldIndex, 'value'], value);
		// Sending the Analytics Checkout Step "Customer Details" Events when user filled the last field
		if (userFields.get(0).size === fieldIndex + 1) {
			this.sendCheckoutAnalyticEvents();
		}

		onUserDetailsUpdate(product.get('id'), newUserFields);
	};

	isPhoneField = (customerIndex, userFieldIndex) => {
		const {
			booking: { userFields },
		} = this.props;
		const fieldName = userFields.getIn([
			customerIndex,
			userFieldIndex,
			'name',
		]);
		return fieldName === 'PHONE';
	};

	/**
	 * This routine helps populate fields like name and email if
	 * the user is logged in and has not updated name and email already
	 */
	tryAutoPopulateSpecialFields = props => {
		const { user, booking, product, onUserDetailsUpdate } = props;
		if (!user) {
			return;
		}
		const { name, email } = user;
		const { userFields } = booking;
		const nameIndex = userFields
			.first()
			.findIndex(item => item.get('name') === FIELD_NAME.NAME);
		const emailIndex = userFields
			.first()
			.findIndex(item => item.get('name') === FIELD_NAME.EMAIL);
		const { value: oldName } = userFields.getIn([0, nameIndex]);
		const { value: oldEmail } = userFields.getIn([0, emailIndex]);
		const newUserFields = userFields
			.setIn([0, nameIndex, 'value'], oldName || name)
			.setIn([0, emailIndex, 'value'], oldEmail || email);
		onUserDetailsUpdate(product.get('id'), newUserFields);
	};

	sendCheckoutAnalyticEvents = () => {
		const { profileType, isSeatMap, booking, pricing } = this.props;
		const {
			id,
			selectedDate,
			selectedTime,
			selectedTourId,
			selectionMap,
			groupSize,
			seatMapInfo,
		} = booking;
		const { inventoryStructure } = pricing;
		const isMultiVariant = !BookingFlowUtils.isSingleVariantProduct(
			inventoryStructure,
		);
		const variantFlowType = isMultiVariant
			? VARIANT_FLOW_TYPE.MULTI_VARIANT_FLOW
			: VARIANT_FLOW_TYPE.SINGLE_VARIANT_FLOW;

		if (isSeatMap) {
			const structuredSeatsSelected = SeatmapUtils.getStructuredSelectedSeats(
				seatMapInfo,
			);
			const groupedSeatsSelected = SeatmapUtils.getGroupedSelectedSeats(
				structuredSeatsSelected,
			);
			// Analytics Desktop/Mobile Events # Checkout Step Customer Details Completed: SeatMap Flow
			Analytics.trackEvent({
				eventName: 'Checkout Step Completed',
				step: 'Customer Details',
				tourGroupID: id,
				date: selectedDate,
				time: selectedTime,
				variantId: null,
				paxSelected: groupedSeatsSelected,
				flowType: BOOKING_FLOW_TYPE.SEATMAP,
			});
		} else {
			// Analytics Desktop/Mobile Events # Checkout Step Customer Details Completed: SVG and Variant Flow
			Analytics.trackEvent({
				eventName: 'Checkout Step Completed',
				step: 'Customer Details',
				tourGroupID: id,
				date: selectedDate,
				time: selectedTime,
				variantId: selectedTourId,
				paxSelected:
					profileType === PROFILE_TYPE.PER_PERSON
						? selectionMap.toJS()
						: {
								groupSize,
						  },
				flowType: hasSeatingChart(pricing)
					? BOOKING_FLOW_TYPE.SVG
					: variantFlowType,
			});
		}
	};

	boostersSvg = require('../../../static/svg/boosters.svg');

	renderUserFields = () => {
		const { booking, cookies, user } = this.props;
		const { userFields } = booking;
		return (
			<form>
				{userFields.map((fields, guestIndex) => (
					<div className='' key={guestIndex}>
						{guestIndex > 0 ? (
							<p className='guest-title'>
								{`Guest ${guestIndex + 1} details`}
							</p>
						) : null}
						{fields.map((field, fieldIndex) => (
							<div
								key={fieldIndex}
								className='booking-input-wrapper'
							>
								<BookingUserField
									booking={booking}
									cookies={cookies}
									userFields={field}
									autoScroll={true}
									onChange={value =>
										this.onUserFieldChange(
											guestIndex,
											fieldIndex,
											value,
										)
									}
									user={user}
								/>
							</div>
						))}
					</div>
				))}
			</form>
		);
	};

	render() {
		const {
			product: { descriptors },
		} = this.props;
		return (
			<div className='booking-user-details-wrapper'>
				<LSpan id='user-details-title' className='sub-title'>
					{strings.CPUD_YOUR_DETAILS}
				</LSpan>
				<div className='user-details-subtext'>
					<LSpan>{strings.CP_SUBTEXT_DETAILS_FORM}</LSpan>
				</div>
				{this.renderUserFields()}
				{descriptors.find(
					item => item.get('code') === 'MOBILE_TICKET',
				) ? (
					<LP className='cvr-boosters timer'>
						<EmbedSvg path={this.boostersSvg} symbolID='m-ticket' />
						{strings.CVRB.PAPER_LESS}
					</LP>
				) : null}
			</div>
		);
	}
}

const mapStateToProps = (state, ownProps) => {
	const { id } = ownProps.params;
	return {
		product: StateUtils.getProduct(state, id),
		booking: StateUtils.getBooking(state, id),
		pricing: StateUtils.getPricing(state, id),
		user: StateUtils.getUser(state),
	};
};

const mapDispatchToProps = dispatch => ({
	onUserDetailsUpdate(id, userDetails) {
		dispatch(setUserDetails(id, userDetails));
	},
});

const BookingUserDetails = withCookies(
	withRouter(
		connect(
			mapStateToProps,
			mapDispatchToProps,
		)(BookingUserDetailsElements),
	),
);

export default BookingUserDetails;
