import React from 'react';
import Router from 'next/router';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import CheckoutFootnote from 'Containers/common/checkoutFootnote';

import AdyenPaymentFields from 'Components/common/adyenPaymentFields';
import Conditional from 'Components/common/conditional';
import LP from 'Components/common/localizedTags/localizedParagraph';
import MultiPaymentMethodSelection from 'Components/common/multiPaymentMethodSelection';
import BookingPaymentDetails from 'Components/mobile/bookingPaymentDetails';

import {
	sendVariableToDataLayer,
	trackEvent,
	trackPageView,
} from 'Utils/analytics';
import {
	getAnalyticsFlowType,
	getBookButtonText,
	isComboVariant,
} from 'Utils/bookingFlowUtils';
import {
	getCustomerEmail,
	getPriceProfile,
	getPricesWithSelections,
	getScheduleInfo,
	getSelectedInventory,
	getSelectSlotDateTimeString,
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
	computeDaysTillExperience,
	experienceDateTimeToUTC,
} from 'Utils/dateUtils';
import { getABTestingVariantBySandboxId } from 'Utils/experiments/experimentUtils';
import { debounce, formatPrice } from 'Utils/gen';
import { getHostPrimaryDomainName, isWhitelabel } from 'Utils/hostUtils';
import { error } from 'Utils/logUtils';
import {
	getGooglePayClient,
	getGooglePayTokenizationSpecifications,
	getPaymentGatewayCredentials,
	getPaymentMethodInfo,
	identifyCardProvider,
	validateApplePayMerchant,
} from 'Utils/paymentUtils';
import PlatformUtils from 'Utils/platformUtils';
import { getTour } from 'Utils/pricingUtils';
import {
	getAddressAsString,
	getTourCityCode,
	getTourCountryCode,
} from 'Utils/productUtils';
import { getSeatDetails } from 'Utils/seatmapUtils';
import { isSurveyDone, markSurveyShown } from 'Utils/surveyUtils';
import {
	getQueryFromURLByName,
	getRedirectResultFromUrl,
	getSecureIdFromUrl,
} from 'Utils/urlUtils';
import { getCustomFieldEmail } from 'Utils/userFieldUtils';
import { checkEmail } from 'Utils/validationUtils';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	APPLE_PAY,
	BOOKING_FLOW_TYPE,
	COUNTRY_CODES,
	EXPRESS_CHECKOUT_OPTIONS,
	GOOGLE_PAY,
	NORMAL_BOOKING_FLOW,
	PAGE_TYPE,
	PAYMENT_GATEWAY_TYPE,
	PAYMENT_METHOD,
	PROFILE_TYPE,
	QUERY_PARAM,
	SURVEY,
	THREE_DS_REDIRECT_TYPE,
} from 'Constants/constants';
import { EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import BreakupItemTooltip from './priceBreakupItemWithTooltip';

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
	margin: 2rem 0;
	border-top: 0.1rem solid ${colors.GREY_DS.G6};
`;

type Props = {
	lang?: string;
	product?: any;
	pricing?: any;
	booking?: any;
	location?: any;
	currentCity?: any;
	user?: any;
	paymentCard?: any;
	onDateChange?: (...args: any[]) => any;
	onPeopleChange?: (...args: any[]) => any;
	onUserDetailsChange?: (...args: any[]) => any;
	onPromoCodeApply?: (...args: any[]) => any;
	onPromoCodeInputChange?: (...args: any[]) => any;
	onSetPromoCode?: (...args: any[]) => any;
	onUserNameComplete?: (...args: any[]) => any;
	onCardHolderNameChange?: (...args: any[]) => any;
	onCardNumberChange?: (...args: any[]) => any;
	onCardFirst6Change?: (...args: any[]) => any;
	onCardLast4Change?: (...args: any[]) => any;
	onMonthChange?: (...args: any[]) => any;
	onYearChange?: (...args: any[]) => any;
	onCVVChange?: (...args: any[]) => any;
	changeEncryptedCardDetails?: (...args: any[]) => any;
	changeEncryptedCardValidity?: (...args: any[]) => any;
	onAddressChange?: (...args: any[]) => any;
	makeBooking?: (...args: any[]) => any;
	makeSeatmapBooking?: (...args: any[]) => any;
	availableSeatsMap?: any;
	onContinueToPay?: (...args: any[]) => any;
	onStageChange?: (...args: any[]) => any;
	setPaymentError: (...args: any[]) => any;
	bookingFlowStage?: number;
	supportedPaymentMethods?: any;
	paymentGatewayCredentials?: any;
	customPaymentFieldValues?: any;
	onSettingCustomPaymentFieldValue?: (...args: any[]) => any;
	fetchUserDetails?: (...args: any[]) => any;
	onFetchBreakup?: (...args: any[]) => any;
	onFetchSeatmapBreakup?: (...args: any[]) => any;
	cookies?: any;
	params?: any;
	host?: string;
	isBot?: boolean;
	productTags?: any[];
	onValidateBookingLivePriceBreakup: ({
		booking,
		pricing,
		product,
	}: {
		booking: any;
		pricing: any;
		product: any;
	}) => Promise<{ priceDelta: number }>;
	livePricingReady?: boolean;
};

type State = any;

export class ProductMainCheckout extends React.Component<Props, State> {
	state = {
		forceValidate: false,
		exitSurveyVisible: false,
		userSubscribed: true,
		checkoutStarted: false,
		paymentMethod: null,
		showBookButton: true,
		isBroadwaySessionExpired: true,
		livePricingReady: false,
		showLivePricePopup: false,
		showPriceChangeStrip: false,
		showLoader: true,
	};

	componentDidMount() {
		const {
			pricing,
			supportedPaymentMethods,
			booking: { selectedVariantId },
			product: { id, flowType: productFlowType },
			// @ts-expect-error TS(2339): Property 'flowType' does not exist on type 'Readon... Remove this comment to see the full error message
			flowType,
			// @ts-expect-error TS(2339): Property 'hsid' does not exist on type 'Readonly<P... Remove this comment to see the full error message
			hsid,
			host,
			location,
		} = this.props;

		const { paymentMethod } = this.state;

		(this as any).isCombo = isComboVariant(pricing, selectedVariantId);
		const isWhitelabelHost = isWhitelabel({ host });
		(this as any).isPaxSelectionSkipped =
			isWhitelabelHost &&
			productFlowType === NORMAL_BOOKING_FLOW &&
			getABTestingVariantBySandboxId(
				EXPERIMENT_NAMES.SELECT_SCREEN_PAX,
				hsid,
				true,
			) === VARIANTS.SELECT_PAX_ON_SELECT_SCREEN;
		const analyticsFlowType = getAnalyticsFlowType(pricing);
		trackPageView({
			pageType: PAGE_TYPE.CHECKOUT,
			'Flow Type': analyticsFlowType,
		});

		if (
			!paymentMethod &&
			supportedPaymentMethods &&
			EXPRESS_CHECKOUT_OPTIONS.includes(
				supportedPaymentMethods[0]?.paymentMethod,
			)
		) {
			this.setState({
				paymentMethod: supportedPaymentMethods[0]?.paymentMethod,
			});
		}

		this.setUserSubscriptionStatus();

		this.handle3DSLoadingState(window?.location || location);

		if (flowType === BOOKING_FLOW_TYPE.SEATMAP) {
			return;
		}
		window.addEventListener('popstate', e => {
			// If dropoff, show survey
			if (
				e.state !== null &&
				(this as any).showSurveyOnExit &&
				!isSurveyDone(SURVEY.CHECKOUT_EXIT)
			) {
				this.setState({ exitSurveyVisible: true });
				markSurveyShown(SURVEY.CHECKOUT_EXIT);
			}
			// in case of back button clicked, track the event
			trackEvent({
				eventName: 'Back Button Clicked On Checkout Page',
				'Tour Group ID': Number(id),
			});
		});
	}

	onEditClick = () => {
		Router.back();
	};

	onPersonSelectionChange = (selectionMap: any) => {
		const {
			onPeopleChange,
			booking: { groupSize },
		} = this.props;
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		onPeopleChange({
			selectionMap,
			groupSize,
		});
	};

	onGroupSizeChange = (groupSize: any) => {
		const { onPeopleChange, booking } = this.props;
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		onPeopleChange({
			selectionMap: booking?.selectionMap,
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

	sendBookButtonClickedEvent = ({ isValid }: any) => {
		const { pricing, product } = this.props;
		const { id } = product;
		const { paymentMethod, userSubscribed } = this.state;
		const flowType = getAnalyticsFlowType(pricing, product);
		trackEvent({
			eventName: 'Confirm & Pay Clicked',
			'User Subscribed': userSubscribed,
			'Tour Group ID': id,
			'Flow Type': flowType,
			'Details Valid': isValid,
			'Payment Method': paymentMethod,
		});
	};

	toggleBookButton = () => {
		const { showBookButton } = this.state;
		this.setState({ showBookButton: !showBookButton });
	};

	handle3DSLoadingState = (location: any) => {
		const { showLoader } = this.state;
		const secureId = getSecureIdFromUrl(location);
		const redirectResult = getRedirectResultFromUrl(location);
		const redirectType = getQueryFromURLByName(
			location,
			QUERY_PARAM.REDIRECT,
		);
		const ckoSessionId = getQueryFromURLByName(
			location,
			QUERY_PARAM.CKO_SESSION_ID,
		);

		const hasAdyen3DSParams = !!secureId && !!redirectResult;
		const hasCheckout3DSParams =
			redirectType === THREE_DS_REDIRECT_TYPE.FAILURE &&
			!!secureId &&
			!!ckoSessionId;

		if ((hasAdyen3DSParams || hasCheckout3DSParams) && !showLoader) {
			this.setState({ showLoader: true });
		} else if (!hasAdyen3DSParams && !hasCheckout3DSParams && showLoader) {
			this.setState({ showLoader: false });
		}
	};

	getProcessedData = () => {
		const { product, pricing, booking, productTags, availableSeatsMap } =
			this.props;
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
			selectionMap = {},
			groupSize = 0,
		} = booking;
		const { totalCashback, pricePayableClientCurrencyAmount } =
			bookingResponse;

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
		const slotDesc = getSelectSlotDateTimeString(booking, pricing);
		const ticketDesc = getTicketDescription(booking, pricing);
		const scheduleInfo = getScheduleInfo(booking, pricing);
		const walletCreditsUsed = getWalletCreditsUsedForBooking(breakup) || 0;
		const totalPrice =
			getOriginalPrice(breakup) || pricePayableClientCurrencyAmount;
		const pricePayable =
			getPricePayable(breakup) || pricePayableClientCurrencyAmount;
		const priceProfile = getPriceProfile(pricing, booking);
		const pricesWithSelections = getPricesWithSelections(
			booking,
			priceProfile,
		);
		const priceAsString = formatPrice(totalPrice, currency);
		const pricePayableAsString = formatPrice(pricePayable, currency);
		const {
			priceProfileType: profileType,
			persons: finalProfilePersons,
			groups: finalProfileGroups,
		} = priceProfile;
		const inventory = getSelectedInventory(pricing, booking);
		const { paxValidation, paxAvailability, tourId } = inventory ?? {};
		const tour = getTour(pricing, tourId);

		const cashbackAmount = getCashbackAmount(breakup) || totalCashback;
		const cashbackAmountAsString = formatPrice(cashbackAmount, currency);
		const extraChargesList = getExtraChargesList(breakup) || [];
		if (availableSeatsMap && availableSeatsMap?.[selectedDate]) {
			(this as any).comment = getSeatDetails({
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
			tour,
			selectionMap,
			groupSize,
			walletCreditsUsed,
			cashbackAmount,
			cashbackAmountAsString,
			extraChargesList,
			reviewCount,
			billableCurrency,
			billablePrice,
			billablePriceAsString,
			productTags,
			paxValidation,
			paxAvailability,
			breakup,
		};
	};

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
				<Conditional if={billableCurrency?.code !== currency?.code}>
					<BreakupItemTooltip
						text={
							billableCurrency
								? strings.formatString(
										strings.CP_BILLABLE.CURRENCY,
										billableCurrency?.code,
								  )
								: null
						}
						tooltipHTML={
							<LP className='block'>
								{billableCurrency
									? strings.formatString(
											strings.CP_BILLABLE.DESCRIPTION,
											<b>{currency?.code}</b>,
											<b>{billableCurrency?.code}</b>,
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

	getBookButtonLockStatus = () => this.props.booking?.isBookButtonLocked;

	debouncedTrackPaymentDetailsAdded = debounce(
		({ paymentMethod, paymentCard }: any) => {
			const { pricing, booking } = this.props;
			const { id } = booking;
			const breakup = getBreakupObject(booking);
			const cartValue = getRetailPriceInUSD(breakup);
			trackEvent({
				eventName: 'Checkout Payment Details Added',
				'Tour Group ID': id,
				'Flow Type': getAnalyticsFlowType(pricing),
				'Cart Value': cartValue,
				'Payment Type': paymentMethod,
				...(paymentMethod === PAYMENT_METHOD.CARD && {
					'Card Name': identifyCardProvider(paymentCard?.cardNumber),
					'Name On Card': paymentCard?.cardHolderName,
				}),
			});
		},
		500,
	);

	getPaymentCardSection = () => {
		const {
			lang,
			onCardHolderNameChange,
			onCardFirst6Change,
			onCardLast4Change,
			changeEncryptedCardDetails,
			changeEncryptedCardValidity,
			paymentCard,
			supportedPaymentMethods,
			paymentGatewayCredentials,
		} = this.props;
		const { forceValidate } = this.state;
		const { paymentGateway, paymentGatewayType } = getPaymentMethodInfo({
			supportedPaymentMethods,
			paymentMethod: PAYMENT_METHOD.CARD,
		});
		const { publicKey } = getPaymentGatewayCredentials({
			paymentGatewayCredentials,
			paymentGateway,
		});

		if (paymentGatewayType === PAYMENT_GATEWAY_TYPE.ADYEN) {
			return (
				<AdyenPaymentFields
					lang={lang}
					paymentCard={paymentCard}
					onCardHolderNameChange={onCardHolderNameChange}
					changeEncryptedCardDetails={changeEncryptedCardDetails}
					changeEncryptedCardValidity={changeEncryptedCardValidity}
					onCardFirst6Change={onCardFirst6Change}
					onCardLast4Change={onCardLast4Change}
					forceValidate={forceValidate}
					clientKey={publicKey}
					isMobile
				/>
			);
		}

		return <BookingPaymentDetails forceValidate={forceValidate} />;
	};

	getPaymentSection = () => {
		const {
			host,
			productTags,
			supportedPaymentMethods,
			onSettingCustomPaymentFieldValue,
			customPaymentFieldValues,
		} = this.props;
		const { forceValidate, paymentMethod, userSubscribed } = this.state;

		return (
			<div className='payment-section-wrapper'>
				<MultiPaymentMethodSelection
					// @ts-expect-error TS(2322): Type 'null' is not assignable to type 'string | un... Remove this comment to see the full error message
					selectedPaymentMethod={paymentMethod}
					onChange={paymentMethod => {
						this.setState({
							paymentMethod,
							forceValidate: false,
						});
						this.sendPaymentSelectedEvent(
							paymentMethod,
							supportedPaymentMethods,
						);
					}}
					supportedPaymentMethods={supportedPaymentMethods}
					setFieldValue={onSettingCustomPaymentFieldValue}
					customFieldValues={customPaymentFieldValues}
					forceValidate={forceValidate}
					trackPaymentDetailsAdded={
						this.debouncedTrackPaymentDetailsAdded
					}
					renderCardDetails={this.getPaymentCardSection}
				/>
				{this.renderTotalPayableSection()}
				<CheckoutFootnote
					onCheckboxToggle={this.onCheckboxToggle}
					host={host}
					checkboxState={!userSubscribed}
					productTags={productTags}
					bookButtonText={getBookButtonText()}
				/>
			</div>
		);
	};

	makeSettingsForSurvey(nextProps: any) {
		const { booking: nextBooking } = nextProps;
		const emailField = getCustomFieldEmail(nextBooking);
		if (
			emailField &&
			checkEmail(emailField) &&
			!(this as any).showSurveyOnExit &&
			!isSurveyDone(SURVEY.CHECKOUT_EXIT)
		) {
			const state = { key: 'showExitSurvey' }; // state object
			history.pushState(state, 'showExitSurvey', '');
			(this as any).showSurveyOnExit = true;
		}
	}

	sendCheckoutStartedEvent = () => {
		// @ts-expect-error TS(2339): Property 'citiesMap' does not exist on type 'Reado... Remove this comment to see the full error message
		const { booking, pricing, citiesMap, product } = this.props;
		const { profileType } = this.getProcessedData();
		const { id, selectedDate, selectedTime } = booking;
		const cartValue = getRetailPriceInUSD(getBreakupObject(booking));
		const timeZone = citiesMap?.[getTourCityCode(product)]?.timeZone;
		trackEvent({
			eventName: 'Checkout Started',
			'Tour Group ID': id,
			'Is Group': profileType === PROFILE_TYPE.PER_GROUP,
			'Lead Time Days': computeDaysTillExperience(selectedDate, timeZone),
			'Flow Type': getAnalyticsFlowType(pricing, product),
			'Cart Value': cartValue,
			'Experience Date Time': experienceDateTimeToUTC({
				dateStr: selectedDate,
				timeStr: selectedTime,
				originalTimezone: timeZone,
				targetTimezone: 'UTC',
			}),
		});
	};

	sendPaymentSelectedEvent = (
		selectedPaymentMethod: any,
		supportedPaymentMethods: any,
	) => {
		const index = supportedPaymentMethods?.findIndex(
			({ paymentMethod }: any) => paymentMethod === selectedPaymentMethod,
		);

		trackEvent({
			eventName: 'Payment Option Selected',
			[ANALYTICS_PROPERTIES.PAYMENT_TYPE]: selectedPaymentMethod,
			[ANALYTICS_PROPERTIES.RANKING]: index + 1,
			[ANALYTICS_PROPERTIES.NO_OF_PAYMENT_OPTIONS]:
				supportedPaymentMethods?.length,
		});
	};

	makeSeatmapBooking = (
		successCallback: any,
		failureCallback: any,
		customPaymentInfo: any,
	) => {
		const {
			product,
			pricing,
			booking,
			paymentCard,
			user,
			makeSeatmapBooking,
			supportedPaymentMethods,
			paymentGatewayCredentials,
			customPaymentFieldValues,
		} = this.props;
		const { paymentMethod, userSubscribed } = this.state;
		const { id } = product;
		const { paymentGateway, paymentGatewayType } = getPaymentMethodInfo({
			supportedPaymentMethods,
			paymentMethod,
		});
		const { publicKey } = getPaymentGatewayCredentials({
			paymentGatewayCredentials,
			paymentGateway,
		});
		const externalPaymentSourceInfo =
			customPaymentInfo ||
			// @ts-expect-error TS(2538): Type 'null' cannot be used as an index type.
			customPaymentFieldValues?.[paymentMethod] ||
			null;
		const subscriptions = {
			whatsApp: userSubscribed,
		};
		const bookingRequest = {
			id,
			product,
			pricing,
			booking,
			paymentCard,
			customerEmail: getCustomerEmail(user, booking),
			comment: (this as any).comment,
			paymentGateway,
			paymentGatewayType,
			publicKey,
			paymentMethod,
			externalPaymentSourceInfo,
			subscriptions,
		};
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		return makeSeatmapBooking(
			bookingRequest,
			successCallback,
			failureCallback,
		);
	};

	handlePromoCodeApply = (promoObject: any) => {
		const { onPromoCodeApply } = this.props;
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		onPromoCodeApply(promoObject);
	};

	makeGooglePayBooking = async ({
		totalAmount,
		currencyCode,
		callback,
	}: any) => {
		const { host, supportedPaymentMethods, paymentGatewayCredentials } =
			this.props;
		const { paymentGateway } = getPaymentMethodInfo({
			supportedPaymentMethods,
			paymentMethod: PAYMENT_METHOD.GOOGLE_PAY,
		});
		const { publicKey, googlePayMerchantID, googlePaySignedJwt } =
			getPaymentGatewayCredentials({
				paymentGatewayCredentials,
				paymentGateway,
			});
		const {
			API_VERSION,
			API_VERSION_MINOR,
			CARD_PAYMENT_METHOD: GPAY_CARD_PAYMENT_METHOD,
			HEADOUT_ACQUIRER_BANK_COUNTRY_CODE: COUNTRY_CODE,
			MERCHANT_NAME,
		} = GOOGLE_PAY;
		const merchantOrigin = host;

		const gPayPaymentRequest = {
			apiVersion: API_VERSION,
			apiVersionMinor: API_VERSION_MINOR,
			allowedPaymentMethods: [
				{
					...GPAY_CARD_PAYMENT_METHOD,
					tokenizationSpecification:
						getGooglePayTokenizationSpecifications(publicKey),
				},
			],
			transactionInfo: {
				totalPriceStatus: 'FINAL',
				totalPrice: totalAmount.toString(),
				currencyCode,
				countryCode: COUNTRY_CODE, // This is the acquirer bank country code and not the users country code
			},
			merchantInfo: {
				merchantName: MERCHANT_NAME,
				merchantId: googlePayMerchantID,
				authJwt: googlePaySignedJwt,
				merchantOrigin,
			},
		};
		const googlePayClient = getGooglePayClient();
		try {
			const gPayResponse = await googlePayClient.loadPaymentData(
				gPayPaymentRequest,
			);
			const gPayInfo = JSON.parse(
				gPayResponse.paymentMethodData.tokenizationData.token,
			);

			// TODO: Add gpay success/failure events
			callback(
				() => {},
				() => {},
				gPayInfo,
			);
		} catch (err) {
			error(err);
		}
	};

	makeApplePayBooking = ({ totalAmount, currencyCode, callback }: any) => {
		// @ts-expect-error TS(2339): Property 'userGeoLocation' does not exist on type ... Remove this comment to see the full error message
		const { product, host, userGeoLocation } = this.props;
		const { id } = product;
		const tourCountry = getTourCountryCode(product);
		const { userCountryCode } = userGeoLocation || {};
		const merchantLabel = getHostPrimaryDomainName(host) || 'Headout';
		const request = {
			countryCode:
				userCountryCode || tourCountry || COUNTRY_CODES.US.ISO2,
			currencyCode,
			supportedNetworks: APPLE_PAY.SUPPORTED_NETWORKS,
			merchantCapabilities: APPLE_PAY.MERCHANT_CAPABILITIES,
			total: { label: merchantLabel, amount: totalAmount },
		};
		try {
			const session = new (window as any).ApplePaySession(
				APPLE_PAY.VERSION,
				request,
			);
			session.onvalidatemerchant = validateApplePayMerchant({
				session,
				tourCountry,
				merchantLabel,
			});
			session.begin();
			const onSuccess = () =>
				session.completePayment({
					status: 0,
				});
			const onFailure = () =>
				session.completePayment({
					status: 1,
				});
			session.onpaymentauthorized = (event: any) => {
				const applePaymentData = event.payment.token.paymentData;
				const {
					version,
					data,
					signature,
					header: {
						ephemeralPublicKey,
						publicKeyHash,
						transactionId,
					},
				} = applePaymentData;
				const applePayInfo = {
					version,
					data,
					signature,
					ephemeralPublicKey,
					publicKeyHash,
					transactionId,
				};
				trackEvent({
					eventName: 'Apple Pay Auth Successful',
					'Tour Group ID': id,
					'Currency Code': currencyCode,
					'Cart Value': totalAmount,
				});
				callback(onSuccess, onFailure, applePayInfo);
			};
			session.oncancel = () => {
				trackEvent({
					eventName: 'Apple Pay UI Dismissed',
					'Tour Group ID': id,
					'Currency Code': currencyCode,
					'Cart Value': totalAmount,
				});
			};
		} catch (e) {
			error(e);
		}
	};

	makeBooking = (
		successCallback: any,
		failureCallback: any,
		customPaymentInfo: any,
	) => {
		const {
			product,
			pricing,
			booking,
			paymentCard,
			user,
			makeBooking,
			supportedPaymentMethods,
			paymentGatewayCredentials,
			customPaymentFieldValues,
		} = this.props;
		const { paymentMethod, userSubscribed } = this.state;
		const { id } = product;
		const { paymentGateway, paymentGatewayType } = getPaymentMethodInfo({
			supportedPaymentMethods,
			paymentMethod,
		});
		const { publicKey } = getPaymentGatewayCredentials({
			paymentGatewayCredentials,
			paymentGateway,
		});
		const externalPaymentSourceInfo =
			customPaymentInfo ||
			// @ts-expect-error TS(2538): Type 'null' cannot be used as an index type.
			customPaymentFieldValues?.[paymentMethod] ||
			null;
		const subscriptions = {
			whatsApp: userSubscribed,
		};
		const bookingRequest = {
			id,
			product,
			pricing,
			booking,
			paymentCard,
			customerEmail: getCustomerEmail(user, booking),
			comment: (this as any).comment,
			paymentGateway,
			paymentGatewayType,
			publicKey,
			paymentMethod,
			externalPaymentSourceInfo,
			subscriptions,
		};
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		return makeBooking(bookingRequest, successCallback, failureCallback);
	};
}
