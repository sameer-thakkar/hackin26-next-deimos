import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import PageLoader from 'Components/common/pageLoader';
import { strings } from 'Constants/strings';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import LH2 from 'Components/common/localizedTags/localizedHeading2';
import LH3 from 'Components/common/localizedTags/localizedHeading3';
import {
	isParsedAmountValid,
	isValidAmount,
	parseValidatedAmount,
} from 'Utils/validationUtils';
import { notify } from 'Components/common/notify';
import {
	bookingFlowPush,
	bookingFlowReplace,
	resetBookingFlow,
} from 'Utils/bookingFlowUtils';
import { error, warn } from 'Utils/logUtils';
import {
	changeStageToMicroauth,
	handleBookingStage,
	initiateVerification,
	mapDispatchToProps,
	mapStateToProps,
	scrollToInfoSection,
	sendMicroauthEvent,
	shakeInputFieldWrapper,
} from 'Utils/microauthScreen';
import {
	BOOKING_FLOW_STAGE,
	MICROAUTH_EVENT,
	MICROAUTH_STATUS,
} from 'Constants/constants';
import MicroauthVerification from 'Components/common/microauthVerification';
import Conditional from 'Components/common/conditional';
import { smoothScroll } from 'Utils/scrollUtils';
import {
	getBookingStage,
	getMicroauthDetails,
	getMicroauthVerificationStatus,
} from 'Utils/bookingUtils';
import { getBreakup, getPricePayable } from 'Utils/breakupUtils';
import { setBookingFlowVariablesInDataLayer } from 'Utils/analytics';
import { getMobileHeaderHeight } from 'Utils/gen';
import { AlertIconSvg } from 'Assets/svg/alert';
import { productStore, similarProductStore } from 'Reducers/product';
import { productList } from 'Reducers/productList';
import { bookings, checkoutExtraInformation, seatSVGs } from 'Reducers/booking';
import { paymentCard } from 'Reducers/paymentCard';
import { fetchingStatus } from 'Reducers/fetch';
import {
	orderDetails,
	orderStatus,
	orderStatusConfirmation,
} from 'Reducers/orderStatus';
import { paymentGatewayStore } from 'Reducers/paymentGateway';
import { ticketStore } from 'Reducers/ticket';
import { pricingStore } from 'Reducers/pricing';
import { slotsStore } from 'Reducers/slots';
import { applePayStore } from 'Reducers/applePay';
import { thunkErrorStore } from 'Reducers/thunkErrors';
import { ugcUploads } from 'Reducers/ugcUploads';
import { userGeoLocation } from 'Reducers/userGeoLocation';
import { selectedSeatsValidationDetails } from 'Reducers/selectedSeatsValidation';
import { discountedFutures } from 'Reducers/discountedFutures';
import { creditsDiscountedSlabs } from 'Reducers/creditsDiscountedSlabs';
import { withReducers } from 'Store/injectReducers';

class MicroauthPage extends React.Component {
	static propTypes = {
		product: PropTypes.object,
		pricing: PropTypes.object,
		booking: PropTypes.object,
		params: PropTypes.object.isRequired,
		location: PropTypes.object.isRequired,
		resetBookingStore: PropTypes.func.isRequired,
		fetchItineraryDetails: PropTypes.func.isRequired,
		setBookingStage: PropTypes.func.isRequired,
		verifyMicroauth: PropTypes.func.isRequired,
		changeMicroauthStatus: PropTypes.func.isRequired,
	};

	static getDerivedStateFromProps(props, state) {
		const { booking } = props;
		if (!state.microauthFailed && booking) {
			const { remainingAttempts } = getMicroauthDetails(booking);
			return {
				microauthFailed: !remainingAttempts,
			};
		}
		return null;
	}

	state = {
		microauthAmount: '',
		isVerifying: false,
		microauthFailed: false,
		storeHasData: false,
	};

	componentDidMount() {
		const {
			booking,
			params: { lang, piid },
			fetchItineraryDetails,
			setBookingStage,
		} = this.props;
		if (booking && getBookingStage(booking)) {
			const { id } = booking;
			changeStageToMicroauth(id, setBookingStage);
			this.checkMicroauthStatus();
		} else {
			fetchItineraryDetails(lang, piid, this.onBookingStoreHydration);
		}
	}

	componentDidUpdate(prevProps) {
		const {
			booking,
			params: { lang, piid },
			changeMicroauthStatus,
			setBookingStage,
		} = this.props;
		if (!booking) {
			return;
		}
		const { microauthFailed, microauthAmount } = this.state;
		const { id, stage } = booking;
		const microauthVerificationStatus = getMicroauthVerificationStatus(
			booking,
		);

		this.checkMicroauthStatus();

		if (
			microauthVerificationStatus &&
			!microauthFailed &&
			prevProps.booking
		) {
			const {
				id: microauthTransactionId,
				status,
				remainingAttempts,
			} = getMicroauthDetails(booking);
			const {
				remainingAttempts: prevRemainingAttempts,
			} = getMicroauthDetails(prevProps.booking);
			const { success, msg } = microauthVerificationStatus;
			if (success && msg) {
				if (status !== MICROAUTH_STATUS.VERIFIED) {
					notify.show(msg, 'success', 3000);
					changeMicroauthStatus({
						id,
						status: MICROAUTH_STATUS.VERIFIED,
					});
					sendMicroauthEvent({
						booking,
						eventName: MICROAUTH_EVENT.SUCCEEDED,
						microauthId: microauthTransactionId,
						amountEntered: microauthAmount,
					});
				}
				setBookingStage({ id, stage: BOOKING_FLOW_STAGE.CONFIRMATION });
				bookingFlowPush({
					lang,
					stage,
					key: piid,
					trackConversion: true,
				});
			} else if (
				!success &&
				msg &&
				prevRemainingAttempts !== remainingAttempts
			) {
				notify.show(
					strings.MICROAUTH_PAGE.VERIFY_MICROAUTH.FAIL,
					'error',
					3000,
				);
				warn(msg);
				sendMicroauthEvent({
					booking,
					eventName: MICROAUTH_EVENT.FAILED,
					microauthId: microauthTransactionId,
					amountEntered: microauthAmount,
				});
				this.setState({ isVerifying: false });
			}
		}
	}

	onBookingStoreHydration = () => {
		const {
			product,
			booking,
			pricing,
			params,
			location,
			resetBookingStore,
			setBookingStage,
		} = this.props;
		const { bookingResponse } = booking;
		const { pricePayableClientCurrencyCode } = bookingResponse;
		setBookingFlowVariablesInDataLayer(
			product,
			pricing,
			pricePayableClientCurrencyCode,
		);
		handleBookingStage({
			booking,
			pricing,
			params,
			location,
			resetStore: resetBookingStore,
			setStage: setBookingStage,
		});
	};

	onChange = amount => {
		this.setState({ microauthAmount: amount });
	};

	onTextFieldFocus = e => {
		this.tryAutoScrollToView(e);
	};

	onVerificationError = err => {
		notify.show('Please try again in some time', 'error', 3000);
		error(err);
		this.setState({ isVerifying: false });
	};

	checkMicroauthStatus = () => {
		const { pricing, params, booking, setBookingStage } = this.props;
		const { storeHasData } = this.state;
		const { id, stage } = booking;
		const { lang, piid } = params;
		const { id: microauthTransactionId, status } = getMicroauthDetails(
			booking,
		);

		if (
			!storeHasData &&
			stage === BOOKING_FLOW_STAGE.MICROAUTH &&
			(microauthTransactionId || status === MICROAUTH_STATUS.FAILED)
		) {
			if (status === MICROAUTH_STATUS.VERIFIED) {
				setBookingStage({ id, stage: BOOKING_FLOW_STAGE.CONFIRMATION });
				bookingFlowReplace({
					lang,
					stage,
					key: piid,
				});
			} else if (status === MICROAUTH_STATUS.INVALID) {
				resetBookingFlow({ id, lang, pricing });
			} else if (status === MICROAUTH_STATUS.FAILED) {
				sendMicroauthEvent({
					booking,
					eventName: MICROAUTH_EVENT.INITIATED,
					microauthId: microauthTransactionId,
				});
				this.setState({ microauthFailed: true, storeHasData: true });
			} else if (status === MICROAUTH_STATUS.PENDING) {
				sendMicroauthEvent({
					booking,
					eventName: MICROAUTH_EVENT.INITIATED,
					microauthId: microauthTransactionId,
				});
				this.setState({ storeHasData: true });
			}
		}
	};

	tryAutoScrollToView = e => {
		smoothScroll(
			e.target.parentElement.parentElement,
			500,
			null,
			window,
			false,
			getMobileHeaderHeight() + 130,
		);
	};

	handleBlur = amount => {
		const { booking } = this.props;
		const { scale } = getMicroauthDetails(booking);
		if (amount && isValidAmount(amount)) {
			this.setState({
				microauthAmount: parseValidatedAmount(amount, scale),
			});
		}
	};

	handleVerifyClick = () => {
		const { booking, verifyMicroauth } = this.props;
		const { microauthAmount, isVerifying } = this.state;
		const {
			id,
			bookingResponse: { pricePayableClientCurrencyAmount },
		} = booking;
		const pricePayable =
			getPricePayable(getBreakup(booking)) ||
			pricePayableClientCurrencyAmount;
		const microauthDetails = getMicroauthDetails(booking);
		const { id: microauthTransactionId, scale } = microauthDetails;
		if (!isVerifying) {
			if (
				isParsedAmountValid(microauthAmount, scale) &&
				microauthAmount !== parseValidatedAmount(pricePayable, scale)
			) {
				this.setState({ isVerifying: true });
				sendMicroauthEvent({
					booking,
					eventName: MICROAUTH_EVENT.ATTEMPTED,
					microauthId: microauthTransactionId,
					amountEntered: microauthAmount,
				});
				initiateVerification(
					id,
					microauthAmount,
					verifyMicroauth,
					this.onVerificationError,
					microauthDetails,
				);
			} else {
				shakeInputFieldWrapper();
				notify.show(
					strings.MICROAUTH_PAGE.VERIFY_MICROAUTH.INVALID,
					'error',
					2000,
				);
			}
		}
	};

	render() {
		const {
			microauthAmount,
			isVerifying,
			microauthFailed,
			storeHasData,
		} = this.state;
		if (!storeHasData) {
			return <PageLoader />;
		}
		const { booking } = this.props;
		const { bookingId } = booking;
		const microauthDetails = getMicroauthDetails(booking);
		const {
			id: microauthTransactionId,
			maxAttempts,
			remainingAttempts,
		} = microauthDetails;
		return (
			<div className='microauth-page-container'>
				<div className='microauth-page-body'>
					<div className='microauth-wrapper'>
						<div className='microauth-section details-section top-section'>
							<div className='section-heading'>
								<LSpan>{strings.CNFCM_RESERVATION}&nbsp;</LSpan>
								<span>{bookingId}</span>
							</div>
						</div>
						<div className='microauth-section primary-section'>
							<div className='section-heading primary-heading'>
								<AlertIconSvg />
								<LH2>
									{
										strings.MICROAUTH_PAGE.VERIFY_OWNERSHIP
											.HEADING
									}
								</LH2>
							</div>
							<div className='section-text'>
								<LSpan>
									{
										strings.MICROAUTH_PAGE.VERIFY_OWNERSHIP
											.TEXT
									}
								</LSpan>
								<Conditional if={!microauthFailed}>
									<LSpan>
										{
											strings.MICROAUTH_PAGE
												.VERIFY_OWNERSHIP.CHARGE_TEXT
										}
									</LSpan>
								</Conditional>
							</div>
							<div
								className='microauth-tooltip'
								onClick={scrollToInfoSection}
							>
								<LSpan>
									{strings.MICROAUTH_PAGE.WHATS_THIS.HEADING}
								</LSpan>
							</div>
						</div>

						<MicroauthVerification
							microauthFailed={microauthFailed}
							microauthAmount={microauthAmount}
							microauthDetails={microauthDetails}
							maxAttempts={maxAttempts}
							remainingAttempts={remainingAttempts}
							isVerifying={isVerifying}
							onTextFieldFocus={this.onTextFieldFocus}
							handleBlur={this.handleBlur}
							handleVerifyClick={this.handleVerifyClick}
							onChange={this.onChange}
							autoFocus={false}
						/>

						<Conditional
							if={microauthFailed && !microauthTransactionId}
						>
							<div className='microauth-section'>
								<div className='section-heading'>
									<LH3>
										{
											strings.MICROAUTH_PAGE.VERIFY_EMAIL
												.HEADING.FAIL
										}
									</LH3>
								</div>
								<div className='section-text'>
									<LSpan>
										{
											strings.MICROAUTH_PAGE.VERIFY_EMAIL
												.FAIL_TEXT
										}
									</LSpan>
								</div>
							</div>
						</Conditional>
						<div className='microauth-section info-section'>
							<div className='section-heading'>
								<LH2>
									{strings.MICROAUTH_PAGE.WHATS_THIS.HEADING}
								</LH2>
							</div>
							<div className='section-text'>
								<LSpan>
									{strings.MICROAUTH_PAGE.WHATS_THIS.TEXT}
								</LSpan>
							</div>
						</div>
						<div className='microauth-section'>
							<div className='section-heading'>
								<LH2>
									{strings.MICROAUTH_PAGE.MONEY.HEADING}
								</LH2>
							</div>
							<div className='section-text'>
								<LSpan>
									{strings.MICROAUTH_PAGE.MONEY.TEXT}
								</LSpan>
							</div>
						</div>
						<Conditional if={!microauthFailed}>
							<div className='microauth-section'>
								<div className='section-heading'>
									<LH2>
										{
											strings.MICROAUTH_PAGE.FIND_CHARGE
												.HEADING
										}
									</LH2>
								</div>
								<div className='section-text'>
									<LSpan>
										{
											strings.MICROAUTH_PAGE.FIND_CHARGE
												.TEXT
										}
									</LSpan>
								</div>
							</div>
						</Conditional>
					</div>
				</div>
			</div>
		);
	}
}

const reducers = {
	productStore,
	productList,
	bookings,
	paymentCard,
	seatSVGs,
	fetchingStatus,
	similarProductStore,
	orderStatus,
	orderDetails,
	orderStatusConfirmation,
	paymentGatewayDetails: paymentGatewayStore,
	ticketStore,
	pricingStore,
	slotsStore,
	applePayStore,
	checkoutExtraInformation,
	thunkErrorStore,
	ugcUploads,
	userGeoLocation,
	selectedSeatsValidationDetails,
	discountedFutures,
	creditsDiscountedSlabs,
};

const MicroauthScreen = withRouter(
	withReducers(
		connect(mapStateToProps, mapDispatchToProps)(MicroauthPage),
		reducers,
	),
);

export default MicroauthScreen;
