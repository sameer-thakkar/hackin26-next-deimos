import React from 'react';
import { connect } from 'react-redux';
import withCookies from 'HOC/withCookies';
import Router, { withRouter } from 'next/router';
import styled from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';
import Heading from 'Components/common/heading';
import NonExperienceConfirmationPage from '../common/nonExperienceConfirmationPage';
import ProductCardList from 'Components/common/productCardList';
import VoucherConfirmation from 'Components/common/voucherConfirmation';
import FreeTourSection from 'Components/desktop/freeTourSection';
import {
	getNameFromUserFields,
	getUserEmailFromUserFields,
	updateBookingDateTimezone,
} from 'Utils/bookingUtils';
import { getFirstName } from 'Utils/stringUtils';
import OrderStatusSection from 'Components/desktop/orderStatusSection';
import WishlistModal from 'Components/desktop/wishlistModal';
import ReadMoreBox from 'Components/common/readMoreBox';
import HtmlSection from 'Components/common/htmlSection';
import { strings } from 'Constants/strings';
import Conditional from 'Components/common/conditional';
import PageLoader from 'Components/common/pageLoader';
import SafeBanner from 'Components/common/productPageRevamped/safetyBanner';
import DownloadAppSection from 'Components/desktop/downloadAppSection';
import {
	getAnalyticsFlowType,
	getQueryStringFromObject,
	isCityExcludedFromViewingTickets,
	isComboVariant,
} from 'Utils/bookingFlowUtils';
import { isBroadwayBTTFProduct } from 'Utils/categoryUtils';
import { List } from 'immutable';
import PropTypes from 'prop-types';
import {
	BOOKING_FLOW_STAGE,
	INSTANT_CHECKOUT_TOUR_IDS,
	ORDER_STATUS_API_POLLING_INTERVAL,
	ORDER_STATUS_TYPES,
	PAGE_TYPE,
	QUERY_PARAM,
	SAFETY_BANNERS_TYPE,
	SORT_TYPE,
} from 'Constants/constants';
import {
	getTourCityCode,
	isDigitalExperienceProduct as isDigitalExperienceProductfromProductUtils,
	isSafetyDetailsExists,
} from 'Utils/productUtils';
import {
	getStatusText,
	handleBookingStage,
	mapDispatchToProps,
	mapStateToProps,
	shouldDisableTranslate,
	showNonExperiencesConfirmationPage,
	trackLiveChatSales,
} from 'Utils/confirmationScreen';
import {
	sendVariableToDataLayer,
	setBookingFlowVariablesInDataLayer,
	trackConversion,
	trackOrderCompletion,
	trackPageView,
} from 'Utils/analytics';
import { notify } from 'Components/common/notify';
import {
	getConversionTrackingParameterFromUrl,
	removePageQuery,
} from 'Utils/urlUtils';
import { getLocalTimezone } from 'Utils/dateUtils';

import { withReducers } from 'Store/injectReducers';
import { productStore, similarProductStore } from 'Reducers/product';
import { productList } from 'Reducers/productList';
import { bookings, checkoutExtraInformation, seatSVGs } from 'Reducers/booking';
import { paymentCard } from 'Reducers/paymentCard';
import { fetchingStatus } from 'Reducers/fetch';
import {
	orderDetails,
	orderList,
	orderStatusConfirmation,
} from 'Reducers/order';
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
import { read, write } from 'Utils/localStoreUtils';
import { getSafetyBannerDescription } from 'Utils/safetyLabelUtils';
import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';

const VoucherAndFreeTourWrapper = styled.div`
	position: relative;
	margin: 3rem 0 2.8rem 4rem;
`;

const ProductBookingWrapper = styled.div`
	margin-top: 9.8rem;

	.confirm-page-heading {
		.heading > h2 {
			color: ${colors.GREY_DS.G2};
			${getFontDetailsByLabel(TYPE_LABELS.DISPLAY_SMALL)};
		}
	}

	.confirm-ticket-heading .heading h2,
	.html-section h2 {
		color: ${colors.GREY_DS.G2};
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)};
		font-size: 2.4rem !important;
		margin-top: 1.2rem;
	}

	.html-section .html-content {
		a {
			color: ${colors.CANDY_1};
		}
	}

	.confirm-ticket-heading .heading h2 {
		margin-top: 0.4rem;
	}

	.html-content ul li {
		color: ${colors.GREY_DS.G2};
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_LARGE)};
	}

	.html-content h3,
	.html-content strong {
		color: ${colors.GREY_DS.G2};
	}

	.feed-container {
		margin: 7.2rem 0 8.45rem;

		.heading {
			display: none;
		}

		.heading-desc {
			span {
				text-transform: capitalize;
				${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)};
			}
		}
	}
`;

const Divider = styled.div`
	width: 100%;
	margin-top: 3rem;
	border-top: 1px solid ${colors.GREY['E2']};
`;

class ConfirmationPage extends React.Component {
	static propTypes = {
		product: PropTypes.object,
		pricing: PropTypes.object,
		booking: PropTypes.object,
		location: PropTypes.object,
		params: PropTypes.object,
		user: PropTypes.object,
		host: PropTypes.string,
		cookies: PropTypes.object,
		currentCity: PropTypes.object,
		currentCityCode: PropTypes.string,
		isFetchingOrderStatusConfirmation: PropTypes.bool,
		orderStatusConfirmation: PropTypes.object,
		fetchOrderStatusConfirmation: PropTypes.func.isRequired,
		ticketMap: PropTypes.object,
		fetchTickets: PropTypes.func,
		fetchProductList: PropTypes.func,
		setBookingStage: PropTypes.func,
		fetchItineraryDetails: PropTypes.func,
		trendingProductIds: PropTypes.instanceOf(List),
		citiesMap: PropTypes.object,
		city: PropTypes.object,
		productTags: PropTypes.array,
		isSelfCreditProduct: PropTypes.bool,
		isGiftCreditProduct: PropTypes.bool,
		isDiscountedFutureProduct: PropTypes.bool,
		logoConfig: PropTypes.object,
		originalTimezone: PropTypes.string,
	};

	state = {
		storeHasData: false,
		fetchedOrderStatus: false,
		bookingLoadedFromApi: false,
		fetchedTickets: false,
	};

	componentDidMount() {
		const {
			id,
			booking,
			params: { lang, piid, instantCheckout },
			fetchItineraryDetails,
			setInstantCheckoutType,
		} = this.props;
		window.scrollTo(0, 0);
		if (booking) {
			const instantCheckoutToursFromLocalStorage = read(
				INSTANT_CHECKOUT_TOUR_IDS,
			);
			const isTourInstantCheckoutType =
				instantCheckoutToursFromLocalStorage &&
				instantCheckoutToursFromLocalStorage.includes(String(id));
			if (instantCheckout) {
				if (!isTourInstantCheckoutType) {
					write(
						INSTANT_CHECKOUT_TOUR_IDS,
						instantCheckoutToursFromLocalStorage
							? [...instantCheckoutToursFromLocalStorage, id]
							: [id],
					);
				}
				setInstantCheckoutType({ id });
			}
			if (instantCheckoutToursFromLocalStorage) {
				if (isTourInstantCheckoutType) {
					setInstantCheckoutType({ id });
				}
			}
			this.setState({ storeHasData: true }, this.onPageLoad);
		} else {
			fetchItineraryDetails(lang, piid, this.onBookingStoreHydration);
			this.setState({ bookingLoadedFromApi: true });
		}
	}

	componentDidUpdate() {
		const {
			booking,
			orderStatusConfirmation,
			ticketMap,
			fetchTickets,
			currentCityCode,
		} = this.props;
		const { storeHasData, fetchedTickets } = this.state;

		if (!booking) return;

		const {
			bookingResponse: { secureId, status: bookingStatus },
			stage,
		} = booking;
		const orderStatusText = getStatusText(
			orderStatusConfirmation,
			bookingStatus,
		);
		if (
			orderStatusText === ORDER_STATUS_TYPES.COMPLETED &&
			!ticketMap?.size &&
			!fetchedTickets &&
			!isCityExcludedFromViewingTickets(currentCityCode)
		) {
			this.setState({ fetchedTickets: true }, () =>
				fetchTickets({ secureId }),
			);
		}
		this.sendAnalyticsEvents();
		if (!storeHasData && stage === BOOKING_FLOW_STAGE.CONFIRMATION) {
			this.setState({ storeHasData: true }, this.onPageLoad);
		}
		if (
			orderStatusText === ORDER_STATUS_TYPES.COMPLETED ||
			orderStatusText === ORDER_STATUS_TYPES.CANCELLED
		) {
			window?.clearInterval(this.apiCallTimer);
		}
	}

	componentWillUnmount() {
		window?.clearInterval(this.apiCallTimer);
	}

	onBookingStoreHydration = () => {
		const {
			product,
			booking,
			pricing,
			params,
			location,
			setBookingStage,
		} = this.props;
		const { bookingResponse } = booking;
		const { pricePayableClientCurrencyCode } = bookingResponse;
		setBookingFlowVariablesInDataLayer(
			product,
			pricing,
			pricePayableClientCurrencyCode,
		);
		handleBookingStage(booking, pricing, params, location, setBookingStage);
	};

	onPageLoad = () => {
		const {
			product,
			booking,
			fetchProductList,
			pricing,
			orderStatusConfirmation,
		} = this.props;
		const {
			bookingResponse: { id: itineraryId, status: bookingStatus },
			userFields,
		} = booking;
		const email = getUserEmailFromUserFields({ userFields });
		const orderStatusText = getStatusText(
			orderStatusConfirmation,
			bookingStatus,
		);
		fetchProductList({
			cityCode: getTourCityCode(product),
			params: `sort-type=${SORT_TYPE.TRENDING}`,
		});
		if (
			orderStatusText !== ORDER_STATUS_TYPES.COMPLETED &&
			orderStatusText !== ORDER_STATUS_TYPES.CANCELLED
		) {
			this.startApiCallTimer(itineraryId);
		}
		const flowType = getAnalyticsFlowType(pricing);
		trackPageView({
			pageType: PAGE_TYPE.ORDER_CONFIRMATION,
			'Flow Type': flowType,
		});
		sendVariableToDataLayer({
			name: 'customerEmail',
			value: email,
		});
	};

	getProductList = () => (
		<ProductCardList
			productIds={this.props.trendingProductIds}
			showCityName={false}
			listNameInAnalytics='Suggested Products'
		/>
	);

	sendAnalyticsEvents = () => {
		const {
			booking,
			product,
			pricing,
			orderStatusConfirmation,
			location,
		} = this.props;
		const { fetchedOrderStatus } = this.state;
		const {
			bookingResponse: {
				id: itineraryId,
				status: bookingStatus,
				pricePayableUsd,
				pricePayable,
			},
		} = booking;
		const { storeHasData } = this.state;
		const shouldTrackConversion = getConversionTrackingParameterFromUrl(
			location,
		);
		const orderStatus = getStatusText(
			orderStatusConfirmation,
			bookingStatus,
		);
		if (
			orderStatus !== ORDER_STATUS_TYPES.UNCAPTURED &&
			!fetchedOrderStatus &&
			storeHasData &&
			shouldTrackConversion
		) {
			this.setState(
				{
					fetchedOrderStatus: true,
				},
				() => {
					trackConversion({
						product,
						pricePayableUsd,
						itineraryId,
						booking,
						pricing,
						pricePayable,
					});
					trackOrderCompletion({
						booking,
						pricing,
						product,
					});
					trackLiveChatSales(booking, false);
				},
			);
			notify.show('Booking Successful', 'success', 3000);
			removePageQuery(QUERY_PARAM.TRACK_CONVERSION);
		}
	};

	startApiCallTimer = itineraryId => {
		this.apiCallTimer = setInterval(() => {
			this.props.fetchOrderStatusConfirmation(itineraryId);
		}, ORDER_STATUS_API_POLLING_INTERVAL);
	};

	showViewBooking = !!this.props.user;

	render() {
		const { storeHasData } = this.state;
		if (!storeHasData) {
			return <PageLoader />;
		}
		const {
			params,
			booking,
			currentCity,
			currentCityCode,
			orderStatusConfirmation,
			ticketMap,
			product,
			pricing,
			isFetchingOrderStatusConfirmation,
			user,
			cookies,
			host,
			productTags,
			logoConfig,
			originalTimezone,
			countryCode,
		} = this.props;
		const {
			faq,
			cancellation,
			ticketDeliveryInfo,
			inclusions,
			exclusions,
			additionalInfo,
			confirmedTicketInfo,
			allTags,
		} = product;
		const { bookingLoadedFromApi } = this.state;
		const isDigitalExperienceProduct = isDigitalExperienceProductfromProductUtils(
			product,
		);
		const targetTimezone = getLocalTimezone();
		const ticketInfo = confirmedTicketInfo || ticketDeliveryInfo;
		const {
			id,
			bookingId,
			userFields,
			bookingResponse,
			stage,
			selectedVariantId,
		} = booking;
		const name = getNameFromUserFields({ userFields });
		const userName = getFirstName(name);
		const email = getUserEmailFromUserFields({ userFields });
		const { phoneNumber } = currentCity;
		const imageNumber = 1;
		const {
			id: itineraryId,
			freeTourInfo,
			status: bookingStatus,
		} = bookingResponse;
		const disableTranslate = shouldDisableTranslate({ product, params });
		const isBroadwayProduct = isBroadwayBTTFProduct(id);
		const isCombo = isComboVariant(pricing, selectedVariantId);

		if (showNonExperiencesConfirmationPage(productTags)) {
			if (user) {
				Router.replace(
					`/profile/[profileTypePage]?${getQueryStringFromObject({
						profileTypePage: 'credits',
					})}`,
					`/profile/credits?${getQueryStringFromObject({
						profileTypePage: 'credits',
					})}`,
				);
				return null;
			}
			return (
				<NonExperienceConfirmationPage
					booking={booking}
					isConfirmationStage={
						stage === BOOKING_FLOW_STAGE.CONFIRMATION
					}
					productTags={productTags}
					user={user}
				/>
			);
		}

		const safetyBannerDescription = getSafetyBannerDescription({
			countryCode,
			type: SAFETY_BANNERS_TYPE.EXPERIENCE_PAGE,
		});

		return (
			<ProductBookingWrapper className='product-booking-wrapper'>
				<div className='product-page-wrapper product-page-confirm-wrapper'>
					<div className='product-page-right'>
						<VoucherAndFreeTourWrapper>
							<VoucherConfirmation
								booking={
									isDigitalExperienceProduct &&
									bookingLoadedFromApi
										? updateBookingDateTimezone({
												booking,
												originalTimezone,
												targetTimezone,
										  })
										: booking
								}
								product={product}
								pricing={pricing}
								imageNumber={imageNumber}
								showViewBooking={this.showViewBooking}
								params={params}
								ticketMap={ticketMap}
							/>
							{freeTourInfo?.get('id') ? (
								<FreeTourSection
									freeTourInfo={freeTourInfo}
									currentCity={currentCity}
									itineraryId={itineraryId}
								/>
							) : null}
						</VoucherAndFreeTourWrapper>
					</div>
					<div className='product-confirm-left'>
						<div className='payment-confirm'>
							<Heading className='confirm-page-heading'>
								<h2>
									{strings.formatString(
										strings.DPCP_ALL_SET,
										userName,
									)}
								</h2>
							</Heading>
							<Conditional if={!isBroadwayProduct}>
								<div className='desktop-order-status-wrapper in-confirmation-page'>
									<OrderStatusSection
										isFetching={
											isFetchingOrderStatusConfirmation
										}
										orderStatusText={getStatusText(
											orderStatusConfirmation,
											bookingStatus,
										)}
										bookingId={bookingId}
										email={email}
										ticketMap={ticketMap}
										isCombo={isCombo}
									/>
								</div>
							</Conditional>
						</div>
						<Conditional if={isSafetyDetailsExists(allTags)}>
							<div className='safe-banner-wrapper'>
								<SafeBanner
									type={SAFETY_BANNERS_TYPE.EXPERIENCE_PAGE}
									heading={strings.SAFE_EXPERIENCE.HEADING}
									description={safetyBannerDescription}
								/>
							</div>
						</Conditional>
						<Heading className='confirm-ticket-heading'>
							<h2>{strings.DPCP_HOW_IT_WORKS}</h2>
						</Heading>
						<Conditional if={ticketInfo}>
							<div className='ticket-details-section'>
								<div className='pinned-section-content'>
									<span>
										<HtmlSection
											htmlContent={ticketInfo}
											disableTranslate={disableTranslate}
										/>
									</span>
								</div>
							</div>
						</Conditional>
						<Conditional if={!isBroadwayProduct && faq}>
							<ReadMoreBox height={350}>
								<HtmlSection
									htmlContent={faq}
									disableTranslate={disableTranslate}
								/>
							</ReadMoreBox>
						</Conditional>
						<Conditional if={inclusions || exclusions}>
							<div className='incl-excl-wrapper'>
								<Conditional if={inclusions}>
									<ReadMoreBox height={1000}>
										<div className='incl-wrapper'>
											<HtmlSection
												heading={
													strings.PP_HEADING_INCLUSIONS
												}
												htmlContent={inclusions}
												disableTranslate={
													disableTranslate
												}
											/>
										</div>
									</ReadMoreBox>
								</Conditional>
								<Conditional if={exclusions}>
									<ReadMoreBox height={1000}>
										<div className='excl-wrapper'>
											<HtmlSection
												heading={
													strings.PP_HEADING_EXCLUSIONS
												}
												htmlContent={exclusions}
												disableTranslate={
													disableTranslate
												}
											/>
										</div>
									</ReadMoreBox>
								</Conditional>
							</div>
						</Conditional>
						<Conditional if={!isBroadwayProduct && additionalInfo}>
							<ReadMoreBox height={200}>
								<HtmlSection
									heading={strings.PP_HEADING_ADD_INFO}
									htmlContent={additionalInfo}
									disableTranslate={disableTranslate}
								/>
							</ReadMoreBox>
						</Conditional>
						<Conditional if={!isBroadwayProduct && cancellation}>
							<ReadMoreBox height={1000}>
								<HtmlSection
									htmlContent={cancellation}
									disableTranslate={disableTranslate}
								/>
							</ReadMoreBox>
						</Conditional>
					</div>
					<Divider></Divider>
					<div className='feed-container'>
						<div className='heading-container'>
							<Heading
								heading={strings.DPCP_HANDPICK_ACTIVIY.title}
								headingDesc={
									strings.DPCP_HANDPICK_ACTIVIY.description
								}
								className='confirm-page-heading'
							/>
						</div>
						{this.getProductList()}
					</div>
					<WishlistModal />
				</div>
				<DownloadAppSection isMid={true} />
			</ProductBookingWrapper>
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
	orderList,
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

const ConfirmationScreen = withReducers(
	withCookies(
		withRouter(
			connect(mapStateToProps, mapDispatchToProps)(ConfirmationPage),
		),
	),
	reducers,
);

export default ConfirmationScreen;
