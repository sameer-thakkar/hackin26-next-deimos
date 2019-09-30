import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { withRouter } from 'react-router';
import CustomFields from 'Components/desktop/customFields';
import Analytics from 'Utils/analytics';
import { checkEmail } from 'Utils/validationUtils';
import StateUtils from 'Utils/stateUtils';
import { setUserDetails } from 'Actions/booking';
import {
	BOOKING_FLOW_TYPE,
	PROFILE_TYPE,
	VARIANT_FLOW_TYPE,
} from 'Constants/constants';
import * as BookingFlowUtils from 'Utils/bookingFlowUtils';
import { hasSeatingChart } from 'Utils/bookingFlowUtils';
import SeatmapUtils from 'Utils/seatmapUtils';
import BookingUtils from 'Utils/bookingUtils';
import WebEngage from 'Components/common/webEngage';

class CustomFieldsClass extends React.Component {
	static propTypes = {
		booking: PropTypes.object,
		product: PropTypes.object,
		pricing: PropTypes.object,
		forceValidate: PropTypes.bool,
		onUserDetailsChange: PropTypes.func.isRequired,
		isSeatMap: PropTypes.bool,
		profileType: PropTypes.string,
		user: PropTypes.object,
	};

	componentDidMount() {
		const { user } = this.props;
		if (user) {
			this.autofillFields(this.props);
		}
	}

	componentDidUpdate(prevProps) {
		const {
			user,
			booking: { userFields },
		} = this.props;
		const {
			booking: { userFields: prevUserFields },
		} = prevProps;
		const email = BookingUtils.getUserEmailFromUserFields({ userFields });
		const prevEmail = BookingUtils.getUserEmailFromUserFields({
			userFields: prevUserFields,
		});
		if (user) {
			this.autofillFields(this.props);
		} else if (email && email !== prevEmail) {
			WebEngage.identifyUser({ email });
		}
		if (userFields !== prevUserFields) {
			Analytics.identifyGuestUser({ userFields });
		}
	}

	identifyUser = email => Analytics.identifyUser({ email });

	autofillFields = nextProps => {
		const { onUserDetailsChange } = this.props;
		const { userFields } = nextProps.booking;
		if (userFields) {
			let userFieldsName;
			let userFieldsEmail;
			const nameIndex = userFields
				.first()
				.findIndex(item => item.get('name') === 'NAME');
			const nameInStore = userFields.getIn([0, nameIndex, 'value']);
			const emailIndex = userFields
				.first()
				.findIndex(item => item.get('name') === 'EMAIL');
			const emailInStore = userFields.getIn([0, emailIndex, 'value']);
			if (nameInStore === '') {
				userFieldsName = userFields.setIn(
					[0, nameIndex, 'value'],
					nextProps.user.name,
				);
				onUserDetailsChange(userFieldsName);
			}
			if (emailInStore === '') {
				userFieldsEmail = userFields.setIn(
					[0, emailIndex, 'value'],
					nextProps.user.email,
				);
				onUserDetailsChange(userFieldsEmail);
			}
		}
	};

	isEmailField = (customerIndex, userFieldIndex) => {
		const {
			booking: { userFields },
		} = this.props;
		const fieldName = userFields.getIn([
			customerIndex,
			userFieldIndex,
			'name',
		]);
		return fieldName === 'EMAIL';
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

	handleBlur = ({ index, customerIndex, value }) => {
		const { booking, onUserDetailsChange, user } = this.props;
		const { userFields } = booking;
		const newUserFields = this.isPhoneField(customerIndex, index)
			? userFields
					.setIn(
						[customerIndex, index, 'value'],
						`+${value.replace(/\D+/g, '')}`,
					)
					.setIn([customerIndex, index, 'unFormattedValue'], value)
			: userFields.setIn([customerIndex, index, 'value'], value);
		// Sending the Analytics Checkout Step "Customer Details" Events when user filled the last field
		if (userFields.get(0).size === index + 1) {
			this.sendCheckoutAnalyticEvents();
		}
		onUserDetailsChange(newUserFields);

		// Identify user
		if (!user && this.isEmailField(customerIndex, index)) {
			if (checkEmail(value)) {
				this.identifyUser(value);
			}
		}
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
			// Analytics Desktop Events # Checkout Step Customer Details Completed: SeatMap Flow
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
			// Analytics Desktop Events # Checkout Step 2 Completed: SVG and Variant Flow / Mobile - SVG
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

	render() {
		const {
			booking: { userFields },
			forceValidate,
		} = this.props;
		if (!userFields) {
			return <div>No user fields present!</div>;
		}
		return (
			<CustomFields
				userFields={userFields}
				forceValidate={forceValidate}
				handleBlur={this.handleBlur}
			/>
		);
	}
}

const mapStateToProps = (state, ownProps) => {
	const id = ownProps.params.id;
	return {
		product: StateUtils.getProduct(state, id),
		booking: StateUtils.getBooking(state, id),
		pricing: StateUtils.getPricing(state, id),
		user: StateUtils.getUser(state),
	};
};

const mapDispatchToProps = (dispatch, ownProps) => ({
	onUserDetailsChange(userDetails) {
		dispatch(setUserDetails(ownProps.params.id, userDetails));
	},
});

const CustomFieldsContainer = withRouter(
	connect(
		mapStateToProps,
		mapDispatchToProps,
	)(CustomFieldsClass),
);

export default CustomFieldsContainer;
