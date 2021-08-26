import React from 'react';
import PropTypes from 'prop-types';
import { fromJS, List, Map } from 'immutable';
import Router from 'next/router';
import styled from 'styled-components';
import { formatPrice } from 'Utils/gen';
import SurveyModal from './surveyModal';
import {
	getAddressAsString,
	getPrimaryImageUrl,
	getTourCityCode,
} from 'Utils/productUtils';
import { getSeatDetails } from 'Utils/seatmapUtils';
import { getMinMaxPax } from 'Utils/pricingUtils';
import {
	getCustomerEmail,
	getPeopleSelections,
	getPriceProfile,
	getPricesWithSelections,
	getScheduleInfo,
	getSelectedInventory,
	getSlotDescription,
	getTicketDescription,
	getTotalPassengersFromBooking,
} from 'Utils/bookingUtils';
import {
	getBillableCurrency,
	getBillablePrice,
	getBreakupObject,
	getCashbackAmount,
	getCurrency,
	getDiscount,
	getExtraChargesList,
	getOriginalPrice,
	getPricePayable,
	getRetailPriceInUSD,
	getWalletCreditsUsedForBooking,
} from 'Utils/breakupUtils';
import {
	sendVariableToDataLayer,
	trackEvent,
	trackPageView,
} from 'Utils/analytics';
import { getCustomFieldEmail } from 'Utils/userFieldUtils';
import { checkEmail } from 'Utils/validationUtils';
import { isSurveyDone, markSurveyShown } from 'Utils/surveyUtils';
import BookingRequest from 'Models/bookingRequest';
import {
	getAnalyticsFlowType,
	getBookButtonText,
	getFlowType,
	isComboVariant,
} from 'Utils/bookingFlowUtils';
import {
	BOOKING_FLOW_TYPE,
	PAGE_TYPE,
	PAYMENT_METHOD,
	PROFILE_TYPE,
	SURVEY,
} from 'Constants/constants';
import LP from 'Components/common/localizedTags/localizedParagraph';
import { strings } from 'Constants/strings';
import Conditional from 'Components/common/conditional';
import PaymentMethodSelection from 'Components/mobile/paymentMethodSelection';
import BookingPaymentDetails from 'Components/mobile/bookingPaymentDetails';
import CheckoutFootnote from 'Components/common/checkoutFootnote';
import {
	computeDaysTillExperience,
	experienceDateTimeToUTC,
} from 'Utils/dateUtils';
import { getFontDetailsByLabel } from '@headout/aer';
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';
import BreakupItemTooltip from './priceBreakupItemWithTooltip';
import PlatformUtils from 'Utils/platformUtils';

const SectionHeading = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
	color: ${colors.GREY['44']};
`;

const HeadingBlock = styled.div`
	display: grid;
	grid-row-gap: 0.4rem;
	margin-bottom: 3.2rem;
`;

const TotalPayableBlock = styled.div`
	display: grid;
	grid-template-columns: auto auto;
	justify-content: space-between;
	.payable-value,
	.payable-title {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
	}
`;

const TotalPayableWrapper = styled.div`
	padding-top: 3.2rem;
	margin-bottom: 2rem;
	border-top: 0.1rem solid ${colors.GREY_DS.G6};
`;

export class ProductMainCheckout extends React.Component {
	static propTypes = {
		product: PropTypes.object,
		pricing: PropTypes.object,
		booking: PropTypes.object,
		location: PropTypes.object,
		currentCity: PropTypes.object,
		user: PropTypes.object,
		paymentCard: PropTypes.object,
		onDateChange: PropTypes.func,
		onPeopleChange: PropTypes.func,
		onUserDetailsChange: PropTypes.func,
		onPromoCodeApply: PropTypes.func,
		onPromoCodeInputChange: PropTypes.func,
		onSetPromoCode: PropTypes.func,
		onUserNameComplete: PropTypes.func,
		onCardHolderNameChange: PropTypes.func,
		onCardNumberChange: PropTypes.func,
		onMonthChange: PropTypes.func,
		onYearChange: PropTypes.func,
		onCVVChange: PropTypes.func,
		onAddressChange: PropTypes.func,
		makeBooking: PropTypes.func,
		makeSeatmapBooking: PropTypes.func,
		availableSeatsMap: PropTypes.object,
		onContinueToPay: PropTypes.func,
		onStageChange: PropTypes.func,
		bookingFlowStage: PropTypes.number,
		paymentGateway: PropTypes.string,
		paymentGatewayType: PropTypes.string,
		paymentGatewayKey: PropTypes.string,
		paymentMethodsInfo: PropTypes.array,
		customPaymentFieldValues: PropTypes.object,
		onSettingCustomPaymentFieldValue: PropTypes.func,
		fetchUserDetails: PropTypes.func,
		onFetchBreakup: PropTypes.func,
		onFetchSeatmapBreakup: PropTypes.func,
		cookies: PropTypes.object,
		params: PropTypes.object,
		host: PropTypes.string,
		isBot: PropTypes.bool,
		productTags: PropTypes.array,
		isSelfCreditProduct: PropTypes.bool,
		isGiftCreditProduct: PropTypes.bool,
		geolocationCurrency: PropTypes.string,
	};

	state = {
		forceValidate: false,
		exitSurveyVisible: false,
		userSubscribed: false,
		checkoutStarted: false,
		paymentMethod: null,
		showBookButton: true,
	};

	componentDidMount() {
		const {
			pricing,
			paymentMethodsInfo,
			geolocationCurrency,
			booking: { selectedVariantId },
		} = this.props;
		const { paymentMethod } = this.state;
		let isEUCountry = false;
		this.flowType = getFlowType(pricing);
		this.isCombo = isComboVariant(pricing, selectedVariantId);
		const analyticsFlowType = getAnalyticsFlowType(pricing);
		trackPageView({
			pageType: PAGE_TYPE.CHECKOUT,
			'Flow Type': analyticsFlowType,
		});
		if (!paymentMethod && paymentMethodsInfo) {
			this.setState({
				paymentMethod:
					paymentMethodsInfo[0]?.paymentMethod || PAYMENT_METHOD.CARD,
			});
		}
		if (geolocationCurrency) {
			isEUCountry =
				geolocationCurrency === 'EUR' || geolocationCurrency === 'GBP';
			this.setState(
				{ userSubscribed: !isEUCountry },
				this.setUserSubscriptionStatus,
			);
		} else {
			this.setUserSubscriptionStatus();
		}
		if (this.flowType === BOOKING_FLOW_TYPE.SEATMAP) {
			return;
		}
		window.addEventListener('popstate', e => {
			// If dropoff, show survey
			if (
				e.state !== null &&
				this.showSurveyOnExit &&
				!isSurveyDone(SURVEY.CHECKOUT_EXIT)
			) {
				this.setState({ exitSurveyVisible: true });
				markSurveyShown(SURVEY.CHECKOUT_EXIT);
			}
		});
	}

	onEditClick = () => {
		Router.back();
	};

	onPersonSelectionChange = selectionMap => {
		const {
			onPeopleChange,
			booking: { groupSize },
		} = this.props;
		onPeopleChange({
			selectionMap,
			groupSize,
		});
	};

	onGroupSizeChange = groupSize => {
		const { onPeopleChange, booking } = this.props;
		onPeopleChange({
			selectionMap: booking.get('selectionMap'),
			groupSize,
		});
	};

	onSubmitCheckoutSurvey = () => {
		this.setState({ exitSurveyVisible: false });
		Router.back();
	};

	onSkipCheckoutSurvey = () => {
		this.onSubmitCheckoutSurvey();
	};

	onCheckboxToggle = () => {
		this.setState(
			{
				userSubscribed: !this.state.userSubscribed,
			},
			this.setUserSubscriptionStatus,
		);
	};

	setUserSubscriptionStatus = () => {
		const { userSubscribed } = this.state;
		sendVariableToDataLayer({
			name: 'userSubscribed',
			value: userSubscribed,
		});
	};

	sendBookButtonClickedEvent = () => {
		const {
			pricing,
			product: { id },
		} = this.props;
		const { userSubscribed } = this.state;
		const flowType = getAnalyticsFlowType(pricing);
		trackEvent({
			eventName: 'Book Button Clicked',
			'User Subscribed': userSubscribed,
			'Tour Group ID': id,
			'Flow Type': flowType,
		});
	};

	toggleBookButton = () => {
		const {showBookButton} = this.state;
		if(showBookButton){
			this.sendPaymentOptionSelectionEvent();
		}
		this.setState({ showBookButton: !showBookButton });
	};

	getProcessedData = () => {
		const {
			product,
			pricing,
			booking,
			productTags,
			isSelfCreditProduct,
			isGiftCreditProduct,
			availableSeatsMap,
			cookies,
		} = this.props;
		const breakup = getBreakupObject(booking);
		const {
			name,
			averageRating: avgRating,
			currency,
			reviewCount,
		} = product;
		const {
			selectedDate,
			selectedTime,
			selectedTourId,
			bookingResponse,
			selectionMap = new Map(),
			groupSize = 0,
		} = booking;
		const {
			totalCashback,
			pricePayableClientCurrencyAmount,
		} = bookingResponse;

		const billableCurrency = getBillableCurrency(breakup);
		const billablePrice = getBillablePrice(breakup);
		let billablePriceAsString = null;
		if (billableCurrency) {
			billablePriceAsString = formatPrice(
				billablePrice,
				billableCurrency,
			);
		}

		const promoCodeDiscount = getDiscount(breakup) || 0;
		const address = getAddressAsString(product);
		const slotDesc = getSlotDescription(booking, pricing, product);
		const ticketDesc = getTicketDescription(booking, pricing);
		const scheduleInfo = getScheduleInfo(booking, pricing);
		const walletCreditsUsed = getWalletCreditsUsedForBooking(breakup) || 0;
		const totalPrice =
			getOriginalPrice(breakup) || pricePayableClientCurrencyAmount;
		const pricePayable =
			getPricePayable(breakup) || pricePayableClientCurrencyAmount;
		const peopleSelections = getPeopleSelections(booking);
		const priceProfile = getPriceProfile(pricing, booking);
		const pricesWithSelections = getPricesWithSelections(
			priceProfile,
			peopleSelections,
		);
		const priceAsString = formatPrice(totalPrice, currency);
		const pricePayableAsString = formatPrice(pricePayable, currency);
		const {
			type: profileType,
			persons: finalProfilePersons,
			groups: finalProfileGroups,
		} = priceProfile;
		const inventory = getSelectedInventory(pricing, booking);
		const { originalPriceProfileId } = inventory;
		const originalProfilePersons = pricing.getIn([
			'priceProfileMap',
			String(originalPriceProfileId),
			'persons',
		]);
		const originalProfileGroups = pricing.getIn([
			'priceProfileMap',
			String(originalPriceProfileId),
			'groups',
		]);
		const { maxPax: maxNumber, minPax: minNumber } = getMinMaxPax(
			inventory,
			pricing,
			cookies,
			product,
			selectedTourId,
		);
		const cashbackAmount = getCashbackAmount(breakup) || totalCashback;
		const cashbackAmountAsString = formatPrice(cashbackAmount, currency);
		const extraChargesList = getExtraChargesList(breakup) || new List();
		if (availableSeatsMap && availableSeatsMap.has(selectedDate)) {
			this.comment = getSeatDetails({
				availableSeatsMap,
				nPeople: getTotalPassengersFromBooking(booking),
				date: selectedDate,
				time: selectedTime,
				tourId: selectedTourId,
			});
		}
		return {
			product,
			pricing,
			booking,
			name,
			address,
			avgRating,
			slotDesc,
			ticketDesc,
			scheduleInfo,
			totalPrice,
			pricePayable,
			pricePayableAsString,
			priceAsString,
			pricesWithSelections,
			profileType,
			currency,
			promoCodeDiscount,
			priceProfile,
			finalProfilePersons,
			finalProfileGroups,
			selectionMap,
			groupSize,
			minNumber,
			maxNumber,
			originalProfilePersons,
			originalProfileGroups,
			walletCreditsUsed,
			cashbackAmount,
			cashbackAmountAsString,
			extraChargesList,
			reviewCount,
			billableCurrency,
			billablePrice,
			billablePriceAsString,
			productTags,
			isSelfCreditProduct,
			isGiftCreditProduct,
		};
	};

	getCheckoutSurveyModal() {
		return (
			<SurveyModal
				onClose={() => this.onSkipCheckoutSurvey()}
				onSubmit={() => this.onSubmitCheckoutSurvey()}
				isOpen={this.state.exitSurveyVisible}
				choiceList={[
					'I found a better deal.',
					'I was just looking around.',
					"I didn't get enough information about the experience",
					'The booking process is too long and confusing',
					"Your site didn't seem trustworthy/legitimate ",
					"It's something else ...",
				]}
				title='Oh Snap!'
				subtitle='Did we screw up? Please tell us where. '
				surveyName={SURVEY.CHECKOUT_EXIT}
			/>
		);
	}

	getBreakupInfo() {
		const { booking } = this.props;
		if (!booking) return;
		const breakup = getBreakupObject(booking);
		const currency = getCurrency(breakup);
		if (!currency || !breakup) return;

		const pricePayable = getPricePayable(breakup);
		const priceAsString = formatPrice(pricePayable, currency);
		const billableCurrency = getBillableCurrency(breakup);

		return {
			currency,
			priceAsString,
			billableCurrency,
		};
	}

	renderTotalPayableSection = () => {
		const { priceAsString, billableCurrency, currency } =
			this.getBreakupInfo() ?? {};
		const isDesktop = PlatformUtils.isDesktop();
		if (!billableCurrency || isDesktop) return null;

		return (
			<TotalPayableWrapper>
				<TotalPayableBlock>
					<div className='payable-title'>
						{strings.CP_TOTAL_PAYABLE}
					</div>
					<div className='payable-value'>{priceAsString}</div>
				</TotalPayableBlock>
				<Conditional
					if={billableCurrency.get('code') !== currency.get('code')}
				>
					<BreakupItemTooltip
						text={
							billableCurrency
								? strings.formatString(
										strings.CP_BILLABLE.CURRENCY,
										billableCurrency.get('code'),
								  )
								: null
						}
						tooltipHTML={
							<LP className='block'>
								{billableCurrency
									? strings.formatString(
											strings.CP_BILLABLE.DESCRIPTION,
											<b>{currency.get('code')}</b>,
											<b>
												{billableCurrency.get('code')}
											</b>,
									  )
									: null}
							</LP>
						}
						tooltipType='billable currency'
					/>
				</Conditional>{' '}
			</TotalPayableWrapper>
		);
	};

	getBookButtonLockStatus = () =>
		this.props.booking.get('isBookButtonLocked');

	getPaymentSection = () => {
		const {
			host,
			isGiftCreditProduct,
			isSelfCreditProduct,
			productTags,
			paymentMethodsInfo,
			onSettingCustomPaymentFieldValue,
			customPaymentFieldValues,
		} = this.props;
		const { forceValidate, paymentMethod, userSubscribed } = this.state;
		return (
			<div className='payment-section-wrapper'>
				<HeadingBlock>
					<SectionHeading id='payment-details-title'>
						{strings.PMPCMN_ENTER_PAYMENT_DETAILS}
					</SectionHeading>
				</HeadingBlock>
				<Conditional if={paymentMethodsInfo?.length > 1}>
					<PaymentMethodSelection
						selectedPaymentMethod={paymentMethod}
						onChange={paymentMethod => {
							this.setState({
								paymentMethod,
								forceValidate: false,
							})
							this.sendPaymentSelectedEvent(paymentMethod, paymentMethodsInfo);
						}}
						paymentMethodsInfo={paymentMethodsInfo}
						setFieldValue={onSettingCustomPaymentFieldValue}
						customFieldValues={customPaymentFieldValues}
						forceValidate={forceValidate}
						toggleBookButton={this.toggleBookButton}
					/>
				</Conditional>
				<Conditional if={paymentMethod === PAYMENT_METHOD.CARD}>
					<BookingPaymentDetails forceValidate={forceValidate} />
				</Conditional>

				{this.renderTotalPayableSection()}
				<CheckoutFootnote
					onCheckboxToggle={this.onCheckboxToggle}
					host={host}
					checkboxState={userSubscribed}
					productTags={productTags}
					isGiftCreditProduct={isGiftCreditProduct}
					isSelfCreditProduct={isSelfCreditProduct}
					bookButtonText={getBookButtonText(
						this.props.paymentMethodsInfo,
						this.state.paymentMethod,
					)}
				/>
			</div>
		);
	};

	makeSettingsForSurvey(nextProps) {
		const { booking: nextBooking } = nextProps;
		const emailField = getCustomFieldEmail(nextBooking);
		if (
			emailField &&
			checkEmail(emailField) &&
			!this.showSurveyOnExit &&
			!isSurveyDone(SURVEY.CHECKOUT_EXIT)
		) {
			const state = { key: 'showExitSurvey' }; // state object
			history.pushState(state, 'showExitSurvey', '');
			this.showSurveyOnExit = true;
		}
	}

	sendCheckoutStartedEvent = () => {
		const { booking, pricing, citiesMap, product } = this.props;
		const { profileType } = this.getProcessedData();
		const { id, selectedDate, selectedTime } = booking;
		const cartValue = getRetailPriceInUSD(getBreakupObject(booking));
		const timeZone = citiesMap.getIn([
			getTourCityCode(product),
			'timeZone',
		]);
		trackEvent({
			eventName: 'Checkout Started',
			'Tour Group ID': id,
			'Is Group': profileType === PROFILE_TYPE.PER_GROUP,
			'Lead Time Days': computeDaysTillExperience(selectedDate, timeZone),
			'Flow Type': getAnalyticsFlowType(pricing),
			'Cart Value': cartValue,
			'Experience Date Time': experienceDateTimeToUTC({
				dateStr: selectedDate,
				timeStr: selectedTime,
				originalTimezone: timeZone,
				targetTimezone: 'UTC',
			}),
		});
	};

	sendPaymentOptionSelectionEvent = () => {
		const { booking, pricing, paymentMethodsInfo } = this.props;
		const { id } = booking;
		trackEvent({
			eventName: 'Payment Options Dropdown Clicked',
			'Tour Group ID': id,
			'Flow Type': getAnalyticsFlowType(pricing),
			'Number Of Payment Options' : paymentMethodsInfo?.length

		});
	};

	sendPaymentSelectedEvent = (selectedPaymentMethod, paymentMethodsInfo) => {
		const index = paymentMethodsInfo?.findIndex(({ paymentMethod }) => paymentMethod === selectedPaymentMethod);
		const { booking, pricing } = this.props;
		const { id } = booking;
		trackEvent({
			eventName: 'Payment Option Selected',
			'Tour Group ID': id,
			'Flow Type': getAnalyticsFlowType(pricing),
			'Payment Option Selected ' : selectedPaymentMethod,
			Rank : index + 1
		});
	};

	makeSeatmapBooking = callback => {
		const {
			product,
			pricing,
			booking,
			paymentCard,
			user,
			paymentGateway,
			paymentGatewayType,
			paymentGatewayKey,
			makeSeatmapBooking,
			customPaymentFieldValues,
		} = this.props;
		const { paymentMethod } = this.state;
		const { id } = product;
		const externalPaymentSourceInfo =
			customPaymentFieldValues?.get(paymentMethod) || null;
		const bookingRequest = new BookingRequest(
			fromJS({
				id,
				product,
				pricing,
				booking,
				paymentCard,
				customerEmail: getCustomerEmail(user, booking),
				comment: this.comment,
				paymentGateway,
				paymentGatewayType,
				paymentGatewayKey,
				paymentMethod,
				externalPaymentSourceInfo,
			}),
		);
		return makeSeatmapBooking(bookingRequest, callback);
	};

	handlePromoCodeApply = promoObject => {
		const { onPromoCodeApply } = this.props;
		onPromoCodeApply(promoObject);
	};

	makeBooking = callback => {
		const {
			product,
			pricing,
			booking,
			paymentCard,
			user,
			paymentGateway,
			paymentGatewayType,
			paymentGatewayKey,
			makeBooking,
			customPaymentFieldValues,
		} = this.props;
		const { paymentMethod } = this.state;
		const { id } = product;
		const externalPaymentSourceInfo =
			customPaymentFieldValues?.get(paymentMethod) || null;
		const bookingRequest = new BookingRequest(
			fromJS({
				id,
				product,
				pricing,
				booking,
				paymentCard,
				customerEmail: getCustomerEmail(user, booking),
				comment: this.comment,
				paymentGateway,
				paymentGatewayType,
				paymentGatewayKey,
				paymentMethod,
				externalPaymentSourceInfo,
			}),
		);
		return makeBooking(bookingRequest, callback);
	};
}
