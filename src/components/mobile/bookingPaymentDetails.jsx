import React from 'react';
import { Link, withRouter } from 'react-router';
import { connect } from 'react-redux';
import PropTypes from 'prop-types';
import { withCookies } from 'react-cookie';
import { strings } from 'Constants/strings';
import EnvUtils from 'Utils/envUtils';
import TextInput from 'Components/core/common/textInput';
import EmbedSVG from 'Components/core/common/embedSVG';
import EmbedSvg from 'Components/core/common/embedSVG';
import ApplePay from 'Components/core/common/applePay';
/* Constants */
import {
	BOOKING_FLOW_TYPE,
	PAYMENT_METHOD,
	PROFILE_TYPE,
	THUNK_ERROR_CODES,
	THUNK_ERROR_TYPES,
	VARIANT_FLOW_TYPE,
} from 'Constants/constants';
/* HOCs */
import enhanceWithThunkErrors from 'Containers/common/thunkErrorEnhancer';
/* Components */
import ContextualErrorCard from './contextualErrorCard';
import LP from 'Components/core/common/localizedTags/localizedParagraph';
/* Utils */
import {
	getPaymentFieldErrorMessage,
	validatePaymentField,
} from 'Utils/validationUtils';
import smoothScroll from 'Utils/scrollUtils';
import { getBookingHeaderHeight } from 'Utils/domUtils';
import CardUtils from 'Utils/cardUtils';
import { openChat } from 'Utils/chatUtils';
import Analytics from 'Utils/analytics';
import * as BookingFlowUtils from 'Utils/bookingFlowUtils';
import { hasSeatingChart } from 'Utils/bookingFlowUtils';
import SeatmapUtils from 'Utils/seatmapUtils';
import { mapDispatchToProps, mapStateToProps } from 'Utils/mappedProps';
import ProductUtils from 'Utils/productUtils';

if (!EnvUtils.isServer()) {
	require('Less/mobile/booking-payment-details.less');
}

class BookingPaymentDetailsElements extends React.PureComponent {
	static propTypes = {
		product: PropTypes.object.isRequired,
		booking: PropTypes.object.isRequired,
		pricing: PropTypes.object.isRequired,
		autoScroll: PropTypes.bool,
		autoShiftFocus: PropTypes.bool,
		clearThunkError: PropTypes.func,
		isSeatMap: PropTypes.bool,
		profileType: PropTypes.string,
		paymentCard: PropTypes.object,
		isCardCheckRequired: PropTypes.bool,
		hasAssociatedPaymentGateway: PropTypes.bool,
		onPaymentMethodSelected: PropTypes.func.isRequired,
		fetchPaymentGateway: PropTypes.func.isRequired,
		onUpdateCardDetails: PropTypes.func.isRequired,
	};

	static defaultProps = {
		autoScroll: true,
		autoShiftFocus: false,
	};

	state = {
		error: {},
		cardHolderName: '',
		cardNumber: '',
		cvv: '',
		month: '',
		year: '',
		isContextualErrorShown: false,
	};

	componentWillReceiveProps(nextProps) {
		this.tryAutoFillName(nextProps, false);
	}

	componentDidUpdate(prevProps) {
		const {
			isCardCheckRequired,
			hasAssociatedPaymentGateway,
			paymentCard: { cardNumber },
		} = this.props;
		const {
			paymentCard: { cardNumber: prevCardNumber },
		} = prevProps;
		const cardBin = CardUtils.getCardBin(cardNumber);
		const prevCardBin = CardUtils.getCardBin(prevCardNumber);
		if (
			CardUtils.shouldFetchPaymentGatewayForCard(
				isCardCheckRequired,
				hasAssociatedPaymentGateway,
				cardBin,
				prevCardBin,
			)
		) {
			this.fetchPaymentGatewayForCard(cardBin);
		}
	}

	onApplePayClicked = () => {
		const { onPaymentMethodSelected } = this.props;
		onPaymentMethodSelected(PAYMENT_METHOD.APPLE_PAY);
	};

	onCardDetailsUpdate = () => {
		const {
			product: { id },
			onUpdateCardDetails,
		} = this.props;
		const stateCopy = {
			...this.state,
			cardNumber: CardUtils.normalizeCardNumber(this.state.cardNumber),
		};
		onUpdateCardDetails(id, stateCopy);
	};

	onTextFieldFocus = e => {
		if (this.props.autoScroll) {
			this.tryAutoScrollToView(e);
		}
	};

	onTextFieldBlur = e => {
		this.onCardDetailsUpdate();
		this.revalidateField(e);
	};

	onTextFieldUpdate = (key, value, callback) => {
		this.setState({ [key]: value }, callback);
	};

	fetchPaymentGatewayForCard = cardBin => {
		const { product, fetchPaymentGateway } = this.props;
		const countryCode = ProductUtils.getTourCountryCode(product);
		fetchPaymentGateway(countryCode, cardBin);
	};

	revalidateField = e => {
		const { error, cardNumber } = this.state;
		const name = e.target.getAttribute('name');
		const stateCopy = Object.assign({}, this.state, {
			cardNumber: CardUtils.normalizeCardNumber(cardNumber),
		});

		const isValid = validatePaymentField(name, stateCopy[name]);
		const newError = Object.assign({}, error, { [name]: !isValid });
		this.setState({ error: newError });
	};

	handleCVVChangeBlur = e => {
		this.onTextFieldBlur(e);
		this.sendCheckoutAnalyticEvents();
	};

	/* Error handling HOC calls this function */
	handleThunkError = error => {
		if (error === THUNK_ERROR_CODES.INVALID_CARD_DETAILS) {
			// this.state.error = {cardNumber: true,	cvv: true, month: true, year: true};
			this.setState({ isContextualErrorShown: true });
			const ref = document.getElementById('payment-details-title');
			smoothScroll(
				ref,
				500,
				null,
				window,
				false,
				getBookingHeaderHeight() + 10,
			);
			this.props.clearThunkError(THUNK_ERROR_TYPES.CHECKOUT_PAGE);
		}
	};

	/**
	 * This is needed to prevent keyboard overlapping the input field
	 */
	tryAutoScrollToView = e => {
		smoothScroll(
			e.target.parentNode.parentNode,
			500,
			null,
			window,
			false,
			getBookingHeaderHeight() + 10,
		);
	};

	tryAutoShiftFocus = (
		e,
		targetId,
		autoShiftFocus = this.props.autoShiftFocus,
	) => {
		if (autoShiftFocus) {
			const targetNode = document.getElementById(targetId);
			targetNode.focus();
		}
	};

	/**
	 * This routine tries to fill the card holder name automatically from
	 * the first user field
	 */
	tryAutoFillName = (props, reportError = false) => {
		const { booking, onUpdateCardDetails, product } = props;
		const { cardHolderName, error } = this.state;
		if (booking && !cardHolderName) {
			const { userFields } = booking;
			const { value } = userFields
				.first()
				.filter(f => f.get('name') === 'NAME')
				.get(0);
			this.setState({ cardHolderName: value }, () => {
				const stateCopy = Object.assign({}, this.state, {
					cardHolderName: value,
				});
				onUpdateCardDetails(product.get('id'), stateCopy);
				if (reportError) {
					const isValid = validatePaymentField(
						'cardHolderName',
						stateCopy.cardHolderName,
					);
					const newError = Object.assign({}, error, {
						cardHolderName: !isValid,
					});
					this.setState({ error: newError });
				}
			});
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
			// Analytics Desktop/Mobile Events # Checkout Step Card Details Completed: SeatMap Flow
			Analytics.trackEvent({
				eventName: 'Checkout Step Completed',
				step: 'Card Details',
				tourGroupID: id,
				date: selectedDate,
				time: selectedTime,
				variantId: null,
				paxSelected: groupedSeatsSelected,
				flowType: BOOKING_FLOW_TYPE.SEATMAP,
			});
		} else {
			// Analytics Desktop/Mobile Events # Checkout Step Card Details Completed: SVG and Variant Flow
			Analytics.trackEvent({
				eventName: 'Checkout Step Completed',
				step: 'Card Details',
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

	checkoutSvg = require('Static/svg/checkout.svg');

	boostersSvg = require('Static/svg/boosters.svg');

	secureCodeSvg = require('Static/svg/product.svg');

	render() {
		const {
			error,
			cardHolderName,
			cardNumber,
			cvv,
			month,
			year,
			isContextualErrorShown,
		} = this.state;
		return (
			<div className='booking-payment-details-wrapper'>
				<LP id='payment-details-title' className='sub-title'>
					{strings.CPPD_CARD_DETAILS}
				</LP>
				<ApplePay onApplePayClick={this.onApplePayClicked} />
				{isContextualErrorShown ? (
					<ContextualErrorCard
						title={strings.CPPD_PAYMENT_FAILURE}
						description={strings.CPPD_PAYMENT_FAILURE_DESCRIPTION}
						ctaText={strings.CPPD_CHAT_NOW}
						onClickCta={() => openChat()}
					/>
				) : null}
				<form className='payment-form-container'>
					<div className='card-name-input-wrapper booking-payment-wrapper'>
						<TextInput
							name='cardHolderName'
							label={strings.PMP_HOLDER_NAME.title}
							autoComplete='cc-name'
							value={cardHolderName}
							required={true}
							onChange={e => {
								const { value } = e.target;
								this.onTextFieldUpdate('cardHolderName', value);
							}}
							onFocus={this.onTextFieldFocus}
							onBlur={this.onTextFieldBlur}
							errorMessage={
								error.cardHolderName
									? getPaymentFieldErrorMessage(
											'cardHolderName',
									  )
									: null
							}
						/>
					</div>
					<div className='card-number-input-wrapper booking-payment-wrapper'>
						<TextInput
							id='booking-card-number'
							type='tel'
							name='cardNumber'
							placeholder='XXXX XXXX XXXX XXXX'
							label={strings.PMP_CARD_NUMBER.title}
							autoComplete='cc-number'
							value={CardUtils.formatCardNumber(cardNumber)}
							required={true}
							maxLength={19}
							onChange={e => {
								e.persist();
								const { value } = e.target;
								this.onTextFieldUpdate(
									'cardNumber',
									CardUtils.formatCardNumber(value),
									() => {
										if (value.length === 19) {
											this.tryAutoShiftFocus(
												e,
												'booking-card-month',
											);
										}
										this.onCardDetailsUpdate();
										if (error.cardNumber) {
											this.revalidateField(e);
										}
									},
								);
							}}
							onFocus={this.onTextFieldFocus}
							onBlur={this.onTextFieldBlur}
							errorMessage={
								error.cardNumber
									? getPaymentFieldErrorMessage('cardNumber')
									: null
							}
						/>
					</div>
					<div className='card-input-column'>
						<div className='card-expiry-input-wrapper booking-payment-wrapper'>
							<TextInput
								id='booking-card-month'
								type='tel'
								name='month'
								placeholder='MM'
								label={strings.CPPD_CARD_EXPIRY_MONTH}
								autoComplete='cc-exp-month'
								value={month}
								required={true}
								maxLength={2}
								min={1}
								max={12}
								onChange={e => {
									e.persist();
									const { value } = e.target;
									if (value.length <= 2) {
										this.onTextFieldUpdate(
											'month',
											value,
											() => {
												if (value.length === 2) {
													this.tryAutoShiftFocus(
														e,
														'booking-card-year',
														true,
													);
												}
												if (error.month) {
													this.revalidateField(e);
												}
											},
										);
									}
								}}
								onFocus={this.onTextFieldFocus}
								onBlur={this.onTextFieldBlur}
								errorMessage={
									error.month
										? getPaymentFieldErrorMessage('month')
										: null
								}
							/>
							<div className='date-divider' />
							<TextInput
								id='booking-card-year'
								type='tel'
								name='year'
								placeholder='YY'
								label={strings.CPPD_CARD_EXPIRY_YEAR}
								autoComplete='cc-exp-year'
								maxLength={2}
								value={year}
								required={true}
								onChange={e => {
									e.persist();
									const { value } = e.target;
									if (value.length <= 2) {
										this.onTextFieldUpdate(
											'year',
											value,
											() => {
												if (value.length === 2) {
													this.tryAutoShiftFocus(
														e,
														'booking-card-cvv',
														true,
													);
												}
												if (error.year) {
													this.revalidateField(e);
												}
											},
										);
									}
								}}
								onFocus={this.onTextFieldFocus}
								onBlur={this.onTextFieldBlur}
								errorMessage={
									error.year
										? getPaymentFieldErrorMessage('year')
										: null
								}
							/>
						</div>
						<div className='card-cvv-input-wrapper booking-payment-wrapper'>
							<TextInput
								id='booking-card-cvv'
								name='cvv'
								type='tel'
								label={strings.PMP_CARD_CVV.title}
								autoComplete='cc-csc'
								maxLength={4}
								value={cvv}
								required={true}
								onChange={e => {
									e.persist();
									const { value } = e.target;
									if (value.length <= 4) {
										this.onTextFieldUpdate(
											'cvv',
											value,
											() => {
												if (error.cvv) {
													this.revalidateField(e);
												}
											},
										);
									}
								}}
								onFocus={this.onTextFieldFocus}
								onBlur={this.handleCVVChangeBlur}
								errorMessage={
									error.cvv
										? getPaymentFieldErrorMessage('cvv')
										: null
								}
							/>
						</div>
					</div>
				</form>
				<div className='booking-payment-trust-wrapper'>
					<EmbedSVG
						path={this.boostersSvg}
						symbolID='trust-element'
						className='trust-element-svg'
					/>
					<LP className='booking-payment-trust fs-15'>
						{strings.CVRB.TRUST_ELEMENT}
					</LP>
				</div>
				<div className='booking-payment-subtext-wrapper'>
					<EmbedSVG
						path={this.checkoutSvg}
						symbolID='lock-icon'
						className='pay-securely-svg'
					/>
					<LP className='booking-payment-subtext fs-13'>
						{strings.CPPD_CARD_ENCRYPTION}
					</LP>
				</div>
				<div className='booking-secure-code-svg'>
					<EmbedSvg
						path={this.secureCodeSvg}
						symbolID='secure-code'
					/>
				</div>
				<div className='booking-payment-terms-wrapper'>
					{strings.CPPD_AGREEMENT.line1}&nbsp;
					<Link
						to='/terms-of-use'
						target='_blank'
						rel='noopener noreferrer'
					>
						{strings.CPPD_AGREEMENT.line2}
					</Link>
					&nbsp;and&nbsp;
					<Link
						to='/privacy-policy'
						target='_blank'
						rel='noopener noreferrer'
					>
						{strings.CPPD_AGREEMENT.line3}&nbsp;
					</Link>
					{strings.CPPD_AGREEMENT.line4}.
				</div>
			</div>
		);
	}
}

const BookingPaymentDetails = withCookies(
	withRouter(
		connect(
			mapStateToProps,
			mapDispatchToProps,
		)(
			enhanceWithThunkErrors(
				BookingPaymentDetailsElements,
				THUNK_ERROR_TYPES.CHECKOUT_PAGE,
			),
		),
	),
);

export default BookingPaymentDetails;
