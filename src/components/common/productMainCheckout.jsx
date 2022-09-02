import React from 'react';
import PropTypes from 'prop-types';
import Router from 'next/router';
import styled from 'styled-components';
import { formatPrice } from 'Utils/gen';
import {
	getAddressAsString,
	getTourCityCode,
	getTourCountryCode,
} from 'Utils/productUtils';
import { getSeatDetails } from 'Utils/seatmapUtils';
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
	getPaxSelectionGuide,
} from 'Utils/breakupUtils';
import {
	sendVariableToDataLayer,
	trackEvent,
	trackPageView,
} from 'Utils/analytics';
import { getCustomFieldEmail } from 'Utils/userFieldUtils';
import { checkEmail } from 'Utils/validationUtils';
import { isSurveyDone, markSurveyShown } from 'Utils/surveyUtils';
import {
	getAnalyticsFlowType,
	getBookButtonText,
	isComboVariant,
} from 'Utils/bookingFlowUtils';
import {
	APPLE_PAY,
	BOOKING_FLOW_TYPE,
	COUNTRY_CODES,
	PAGE_TYPE,
	PAYMENT_METHOD,
	EXPRESS_CHECKOUT_OPTIONS,
	PROFILE_TYPE,
	QUERY_PARAM,
	SURVEY,
	THREE_DS_REDIRECT_TYPE,
	GOOGLE_PAY,
} from 'Constants/constants';
import LP from 'Components/common/localizedTags/localizedParagraph';
import { strings } from 'Constants/strings';
import Conditional from 'Components/common/conditional';
import MultiPaymentMethodSelection from 'Components/common/multiPaymentMethodSelection';
import BookingPaymentDetails from 'Components/mobile/bookingPaymentDetails';
import CheckoutFootnote from 'Containers/common/checkoutFootnote';
import {
	computeDaysTillExperience,
	experienceDateTimeToUTC,
} from 'Utils/dateUtils';
import { getFontDetailsByLabel } from '@headout/aer';
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';
import BreakupItemTooltip from './priceBreakupItemWithTooltip';
import PlatformUtils from 'Utils/platformUtils';
import { error } from 'Utils/logUtils';
import {
	confirmPayment,
	validateApplePayMerchant,
	getGooglePayClient,
	getGooglePayTokenizationSpecifications,
} from 'Utils/paymentUtils';
import { getHostPrimaryDomainName } from 'Utils/hostUtils';
import {
	getQueryFromURLByName,
	removeMultiplePageQueries,
} from 'Utils/urlUtils';
import { notify } from 'Components/common/notify';
import { getTour } from 'Utils/pricingUtils';
import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { getABTestingVariant } from 'Utils/experiments/experimentUtils';
import { EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';
import PaymentMethodSelection from 'Components/mobile/paymentMethodSelection';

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
	margin: 2rem 0;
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
	};

	state = {
		forceValidate: false,
		exitSurveyVisible: false,
		userSubscribed: true,
		checkoutStarted: false,
		paymentMethod: null,
		showBookButton: true,
		showMultiPayments: false,
	};

	componentDidMount() {
		const {
			pricing,
			paymentMethodsInfo,
			booking: { selectedVariantId },
			product: { id },
			location,
			flowType,
			cookies,
		} = this.props;
		let multiPaymentsVariant = getABTestingVariant(
			EXPERIMENT_NAMES.MULTI_PAYMENTS,
			cookies,
			false,
		);
		// Force multi payments ui
		if (cookies['show-mp-ck'] === 'true') {
			multiPaymentsVariant = VARIANTS.SHOW_MULTI_PAYMENTS;
		}
		if (multiPaymentsVariant === VARIANTS.SHOW_MULTI_PAYMENTS) {
			this.setState({ showMultiPayments: true });
		}
		sendVariableToDataLayer({
			name: 'Payment UI Shown',
			value: multiPaymentsVariant,
		});

		const { paymentMethod } = this.state;

		this.isCombo = isComboVariant(pricing, selectedVariantId);
		const analyticsFlowType = getAnalyticsFlowType(pricing);
		trackPageView({
			pageType: PAGE_TYPE.CHECKOUT,
			'Flow Type': analyticsFlowType,
		});

		if (
			!paymentMethod &&
			paymentMethodsInfo &&
			EXPRESS_CHECKOUT_OPTIONS.includes(
				paymentMethodsInfo[0]?.paymentMethod,
			) &&
			multiPaymentsVariant === VARIANTS.SHOW_MULTI_PAYMENTS
		) {
			this.setState({
				paymentMethod: paymentMethodsInfo[0]?.paymentMethod,
			});
		} else if (
			!paymentMethod &&
			multiPaymentsVariant === VARIANTS.SHOW_DROPDOWN_PAYMENTS
		) {
			this.setState({
				paymentMethod:
					paymentMethodsInfo?.[0]?.paymentMethod ||
					PAYMENT_METHOD.CARD,
			});
		}

		this.setUserSubscriptionStatus();

		this.handle3DSFailureRedirection(location);

		if (flowType === BOOKING_FLOW_TYPE.SEATMAP) {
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

	handle3DSFailureRedirection = location => {
		const { setPaymentError, id } = this.props;
		const redirectType = getQueryFromURLByName(
			location,
			QUERY_PARAM.REDIRECT,
		);
		const secureId = getQueryFromURLByName(location, QUERY_PARAM.SECURE_ID);
		const ckoSessionId = getQueryFromURLByName(
			location,
			QUERY_PARAM.CKO_SESSION_ID,
		);
		if (
			redirectType === THREE_DS_REDIRECT_TYPE.FAILURE &&
			secureId &&
			ckoSessionId
		) {
			const status = 'fail';
			confirmPayment({ secureId, sessionId: ckoSessionId, status });
			setPaymentError({
				id,
				error: {
					message: strings.PAYMENT_VERIFICATION_FAILED,
					code: 8000,
				},
			});
		}
		removeMultiplePageQueries([
			QUERY_PARAM.REDIRECT,
			QUERY_PARAM.SECURE_ID,
			QUERY_PARAM.CKO_SESSION_ID,
		]);
	};

	setUserSubscriptionStatus = () => {
		const { userSubscribed } = this.state;
		sendVariableToDataLayer({
			name: 'userSubscribed',
			value: userSubscribed,
		});
	};

	sendBookButtonClickedEvent = ({ isValid }) => {
		const {
			pricing,
			product: { id },
		} = this.props;
		const { paymentMethod, userSubscribed } = this.state;
		const flowType = getAnalyticsFlowType(pricing);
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

	getProcessedData = () => {
		const {
			product,
			pricing,
			booking,
			productTags,
			isSelfCreditProduct,
			isGiftCreditProduct,
			availableSeatsMap,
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
			selectionMap = {},
			groupSize = 0,
		} = booking;
		const { totalCashback, pricePayableClientCurrencyAmount } =
			bookingResponse;

		const billableCurrency = getBillableCurrency(breakup);
		const billablePrice = getBillablePrice(breakup);
		let billablePriceAsString = null;
		const paxSelectionGuide = getPaxSelectionGuide(breakup);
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
			isSelfCreditProduct,
			isGiftCreditProduct,
			paxValidation,
			paxAvailability,
			paxSelectionGuide,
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
		const {
			forceValidate,
			paymentMethod,
			userSubscribed,
			showMultiPayments,
		} = this.state;
		return (
			<div className='payment-section-wrapper'>
				<Conditional if={paymentMethodsInfo?.length > 1}>
					{showMultiPayments ? (
						<MultiPaymentMethodSelection
							selectedPaymentMethod={paymentMethod}
							onChange={paymentMethod => {
								this.setState({
									paymentMethod,
									forceValidate: false,
								});
								this.sendPaymentSelectedEvent(
									paymentMethod,
									paymentMethodsInfo,
								);
							}}
							paymentMethodsInfo={paymentMethodsInfo}
							setFieldValue={onSettingCustomPaymentFieldValue}
							customFieldValues={customPaymentFieldValues}
							forceValidate={forceValidate}
							renderCardDetails={() => (
								<BookingPaymentDetails
									forceValidate={forceValidate}
								/>
							)}
						/>
					) : (
						<div>
							<PaymentMethodSelection
								selectedPaymentMethod={paymentMethod}
								onChange={paymentMethod => {
									this.setState({
										paymentMethod,
										forceValidate: false,
									});
									this.sendPaymentSelectedEvent(
										paymentMethod,
										paymentMethodsInfo,
									);
								}}
								paymentMethodsInfo={paymentMethodsInfo}
								setFieldValue={onSettingCustomPaymentFieldValue}
								customFieldValues={customPaymentFieldValues}
								forceValidate={forceValidate}
								renderCardDetails={() => (
									<BookingPaymentDetails
										forceValidate={forceValidate}
									/>
								)}
							/>
							<Conditional
								if={paymentMethod === PAYMENT_METHOD.CARD}
							>
								<BookingPaymentDetails
									forceValidate={forceValidate}
								/>
							</Conditional>
						</div>
					)}
				</Conditional>

				{this.renderTotalPayableSection()}
				<CheckoutFootnote
					onCheckboxToggle={this.onCheckboxToggle}
					host={host}
					checkboxState={!userSubscribed}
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
		const timeZone = citiesMap?.[getTourCityCode(product)]?.timeZone;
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

	sendPaymentSelectedEvent = (selectedPaymentMethod, paymentMethodsInfo) => {
		const index = paymentMethodsInfo?.findIndex(
			({ paymentMethod }) => paymentMethod === selectedPaymentMethod,
		);

		trackEvent({
			eventName: 'Payment Option Selected',
			[ANALYTICS_PROPERTIES.PAYMENT_TYPE]: selectedPaymentMethod,
			[ANALYTICS_PROPERTIES.RANKING]: index + 1,
			[ANALYTICS_PROPERTIES.NO_OF_PAYMENT_OPTIONS]:
				paymentMethodsInfo?.length,
		});
	};

	makeSeatmapBooking = (
		successCallback,
		failureCallback,
		customPaymentInfo,
	) => {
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
		const { paymentMethod, userSubscribed } = this.state;
		const { id } = product;
		const externalPaymentSourceInfo =
			customPaymentInfo ||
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
			comment: this.comment,
			paymentGateway,
			paymentGatewayType,
			paymentGatewayKey,
			paymentMethod,
			externalPaymentSourceInfo,
			subscriptions,
		};
		return makeSeatmapBooking(
			bookingRequest,
			successCallback,
			failureCallback,
		);
	};

	handlePromoCodeApply = promoObject => {
		const { onPromoCodeApply } = this.props;
		onPromoCodeApply(promoObject);
	};

	makeGooglePayBooking = async ({ totalAmount, currencyCode, callback }) => {
		const {
			host,
			paymentGatewayKey,
			googlePayMerchantId,
			googlePaySignedJwt,
		} = this.props;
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
						getGooglePayTokenizationSpecifications(
							paymentGatewayKey,
						),
				},
			],
			transactionInfo: {
				totalPriceStatus: 'FINAL',
				totalPrice: totalAmount.toString(),
				currencyCode,
				countryCode: COUNTRY_CODE, // This is the aquirer bank country code and not the users country code
			},
			merchantInfo: {
				merchantName: MERCHANT_NAME,
				merchantId: googlePayMerchantId,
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

	makeApplePayBooking = ({ totalAmount, currencyCode, callback }) => {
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
			const session = new window.ApplePaySession(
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
			session.onpaymentauthorized = event => {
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

	makeBooking = (successCallback, failureCallback, customPaymentInfo) => {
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
		const { paymentMethod, userSubscribed } = this.state;
		const { id } = product;
		const externalPaymentSourceInfo =
			customPaymentInfo ||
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
			comment: this.comment,
			paymentGateway,
			paymentGatewayType,
			paymentGatewayKey,
			paymentMethod,
			externalPaymentSourceInfo,
			subscriptions,
		};
		return makeBooking(bookingRequest, successCallback, failureCallback);
	};
}
