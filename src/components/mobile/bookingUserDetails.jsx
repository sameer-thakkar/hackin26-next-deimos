import React from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import PropTypes from 'prop-types';
import withCookies from 'HOC/withCookies';
import { strings } from 'Constants/strings';
import BookingUserField from './bookingUserField';
import {
	getBooking,
	getPricing,
	getProduct,
	getProductTags,
	getUser,
} from 'Utils/stateUtils';
import { setUserDetails } from 'Actions/booking';
import { FIELD_NAME } from 'Constants/constants';
import LP from '../common/localizedTags/localizedParagraph';
import LSpan from '../common/localizedTags/localizedSpan';
import {
	isGiftCreditProduct as isGiftCreditProductfromProductUtils,
	isSelfCreditProduct as isSelfCreditProductfromProductUtils,
} from 'Utils/productUtils';
import { showUserDetailsSubtextElement } from 'Utils/checkoutScreenUtils';
import Conditional from '../common/conditional';
import {
	getGiftCreditsUserField,
	getGiftCreditsUserFieldIndexes,
} from 'Utils/bookingUtils';
import EmbedSVG from 'Components/common/embedSVG';
import BoostersSvg from 'Static/svg/boosters.svg';

class BookingUserDetailsElements extends React.PureComponent {
	static propTypes = {
		product: PropTypes.object.isRequired,
		booking: PropTypes.object.isRequired,
		pricing: PropTypes.object.isRequired,
		user: PropTypes.object,
		onUserDetailsUpdate: PropTypes.func.isRequired,
		cookies: PropTypes.object.isRequired,
		isSeatMap: PropTypes.bool,
		profileType: PropTypes.string,
		productTags: PropTypes.array,
		isSelfCreditProduct: PropTypes.bool,
		isGiftCreditProduct: PropTypes.bool,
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

	renderUserFields = () => {
		const {
			booking,
			cookies,
			user,
			productTags,
			isGiftCreditProduct,
			isSelfCreditProduct,
		} = this.props;
		const { userFields } = booking;
		const giftCardUserDetails = isGiftCreditProduct
			? getGiftCreditsUserField(userFields)
			: userFields;
		const giftCardUserDetailsIndex = isGiftCreditProduct
			? getGiftCreditsUserFieldIndexes(userFields)
			: null;
		return (
			<form>
				{giftCardUserDetails.map((fields, guestIndex) => (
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
									productTags={productTags}
									isSelfCreditProduct={isSelfCreditProduct}
									isGiftCreditProduct={isGiftCreditProduct}
									booking={booking}
									cookies={cookies}
									userFields={field}
									autoScroll={true}
									fieldIndex={
										isGiftCreditProduct
											? giftCardUserDetailsIndex[
													fieldIndex
											  ]
											: fieldIndex
									}
									onChange={value =>
										this.onUserFieldChange(
											guestIndex,
											isGiftCreditProduct
												? giftCardUserDetailsIndex[
														fieldIndex
												  ]
												: fieldIndex,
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
			isGiftCreditProduct,
			productTags,
		} = this.props;
		return (
			<div className='booking-user-details-wrapper'>
				<LSpan id='user-details-title' className='sub-title'>
					{isGiftCreditProduct
						? strings.GIFT_CREDIT_SECTION.USER_DETAILS.HEADING
						: strings.CPUD_YOUR_DETAILS}
				</LSpan>
				<Conditional if={showUserDetailsSubtextElement(productTags)}>
					<div className='user-details-subtext'>
						<LSpan>
							{isGiftCreditProduct
								? strings.GIFT_CREDIT_SECTION.USER_DETAILS
										.SUB_TEXT
								: strings.CP_SUBTEXT_DETAILS_FORM}
						</LSpan>
					</div>
				</Conditional>
				{this.renderUserFields()}
				{descriptors.find(
					item => item.get('code') === 'MOBILE_TICKET',
				) ? (
					<LP className='cvr-boosters timer'>
						<EmbedSVG path={BoostersSvg} symbolID='m-ticket' />
						{strings.CVRB.PAPER_LESS}
					</LP>
				) : null}
			</div>
		);
	}
}

const mapStateToProps = (state, ownProps) => {
	const { id } = ownProps.router.query;
	const booking = getBooking(state, id);
	const productTags = getProductTags(state, id, booking).toJS();
	const isSelfCreditProduct = isSelfCreditProductfromProductUtils(
		productTags,
	);
	const isGiftCreditProduct = isGiftCreditProductfromProductUtils(
		productTags,
	);
	return {
		product: getProduct(state, id),
		booking: getBooking(state, id),
		pricing: getPricing(state, id),
		user: getUser(state),
		productTags,
		isSelfCreditProduct,
		isGiftCreditProduct,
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
