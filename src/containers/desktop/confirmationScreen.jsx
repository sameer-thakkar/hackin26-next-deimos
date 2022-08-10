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
import DownloadAppSection from 'Components/desktop/downloadAppSection';
import {
	getAnalyticsFlowType,
	getQueryStringFromObject,
	isCityExcludedFromViewingTickets,
	isComboVariant,
} from 'Utils/bookingFlowUtils';
import PropTypes from 'prop-types';
import {
	BOOKING_FLOW_STAGE,
	INSTANT_CHECKOUT_TOUR_IDS,
	ORDER_STATUS_API_POLLING_INTERVAL,
	ORDER_STATUS_TYPES,
	PAGE_TYPE,
	QUERY_PARAM,
	SORT_TYPE,
} from 'Constants/constants';
import {
	getCancellationPolicyContent,
	getTourCityCode,
	isDigitalExperienceProduct as isDigitalExperienceProductfromProductUtils,
} from 'Utils/productUtils';
import {
	getCorrectBookingIdForPolicyContent,
	getStatusText,
	getStrictestPolicy,
	getStrictestTicketValidity,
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
import { read, write } from 'Utils/localStorageUtils';
import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';
import CashbackSection from 'Components/common/cashbackSection';
import { ANALYTICS_PROPERTIES } from 'Constants/analytics';

const VoucherWrapper = styled.div`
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
		citiesMap: PropTypes.object,
		city: PropTypes.object,
		productTags: PropTypes.array,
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
			product,
			pricing,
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
		} else {
			fetchItineraryDetails({
				lang,
				piid,
				callback: this.onBookingStoreHydration,
			});
			this.setState({ bookingLoadedFromApi: true });
		}

		if (booking && product && pricing) {
			this.setState({ storeHasData: true }, this.onPageLoad);
		}
	}

	componentDidUpdate() {
		const {
			booking,
			orderStatusConfirmation,
			ticketMap,
			fetchTickets,
			currentCityCode,
			product,
			pricing,
		} = this.props;
		const { storeHasData, fetchedTickets } = this.state;
		if (!booking || !product || !pricing) return;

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
			!Object.entries(ticketMap)?.length &&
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
		const { product, booking, pricing, params, location, setBookingStage } =
			this.props;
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
			'Itinerary ID': itineraryId,
			'Flow Type': flowType,
		});
		sendVariableToDataLayer({
			name: 'customerEmail',
			value: email,
		});
		sendVariableToDataLayer({
			name: ANALYTICS_PROPERTIES.ITINERARY_ID,
			value: itineraryId,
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
		const { booking, product, pricing, orderStatusConfirmation, location } =
			this.props;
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
		const shouldTrackConversion =
			getConversionTrackingParameterFromUrl(location);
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
			orderStatusConfirmation,
			ticketMap,
			product,
			pricing,
			isFetchingOrderStatusConfirmation,
			user,
			productTags,
			originalTimezone,
			currenciesMap,
			cookies,
			host,
		} = this.props;
		const {
			faq,
			ticketDeliveryInfo,
			inclusions,
			exclusions,
			additionalInfo,
			confirmedTicketInfo,
		} = product;
		const { bookingLoadedFromApi } = this.state;
		const isDigitalExperienceProduct =
			isDigitalExperienceProductfromProductUtils(product);
		const targetTimezone = getLocalTimezone();
		const ticketInfo = confirmedTicketInfo || ticketDeliveryInfo;
		const {
			bookingId,
			userFields,
			bookingResponse,
			stage,
			selectedVariantId,
			itineraryDetails,
		} = booking;
		const {
			cancellationPolicy: cancellationPolicyMap = {},
			reschedulePolicy: reschedulePolicyMap = {},
			ticketValidity: ticketValidityMap = {},
		} = itineraryDetails ?? bookingResponse;
		const [ticketValidityBookingId, ticketValidity] =
			getStrictestTicketValidity({
				ticketValidityMap,
			});
		const [cancellationPolicyBookingId, cancellationPolicy] =
			getStrictestPolicy({
				policyMap: cancellationPolicyMap,
				isCancellationPolicy: true,
			});
		const [reschedulePolicyBookingId, reschedulePolicy] =
			getStrictestPolicy({
				policyMap: reschedulePolicyMap,
			});
		const name = getNameFromUserFields({ userFields });
		const userName = getFirstName(name);
		const email = getUserEmailFromUserFields({ userFields });
		const imageNumber = 1;
		const { id: itineraryId, status: bookingStatus } = bookingResponse;
		const disableTranslate = shouldDisableTranslate({ product, params });
		const isCombo = isComboVariant(pricing, selectedVariantId);
		const bookingIdForPolicyContent = getCorrectBookingIdForPolicyContent({
			cancellationPolicyBookingId,
			reschedulePolicyBookingId,
			ticketValidityBookingId,
			cancellationPolicy,
			reschedulePolicy,
		});
		const cancellationPolicyContent = getCancellationPolicyContent({
			cancellationPolicy,
			reschedulePolicy,
			ticketValidity,
			isPostBookingFlow: true,
			booking,
			bookingId: bookingIdForPolicyContent,
		});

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

		return (
			<ProductBookingWrapper className='product-booking-wrapper'>
				<div className='product-page-wrapper product-page-confirm-wrapper'>
					<div className='product-page-right'>
						<VoucherWrapper>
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
								currenciesMap={currenciesMap}
							/>
						</VoucherWrapper>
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
									itineraryId={itineraryId}
								/>
							</div>
						</div>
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
						<Conditional if={faq}>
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
						<Conditional if={additionalInfo}>
							<ReadMoreBox height={200}>
								<HtmlSection
									heading={strings.PP_HEADING_ADD_INFO}
									htmlContent={additionalInfo}
									disableTranslate={disableTranslate}
								/>
							</ReadMoreBox>
						</Conditional>
						<Conditional if={cancellationPolicyContent}>
							<ReadMoreBox height={1000}>
								<HtmlSection
									htmlContent={cancellationPolicyContent}
									disableTranslate={disableTranslate}
								/>
							</ReadMoreBox>
						</Conditional>
					</div>
					<Divider></Divider>
					<div className='feed-container'>
						<CashbackSection
							product={product}
							booking={booking}
							city={currentCity}
							user={user}
							cookies={cookies}
							host={host}
						/>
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

const ConfirmationScreen = withCookies(
	withRouter(connect(mapStateToProps, mapDispatchToProps)(ConfirmationPage)),
);

export default ConfirmationScreen;
