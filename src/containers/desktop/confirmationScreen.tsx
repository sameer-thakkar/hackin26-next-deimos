import React from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import withCookies from 'HOC/withCookies';

import CashbackSection from 'Containers/common/cashbackSection';

import Conditional from 'Components/common/conditional';
import Heading from 'Components/common/heading';
import HtmlSection from 'Components/common/htmlSection';
import { notify } from 'Components/common/notify';
import PageLoader from 'Components/common/pageLoader';
import ProductCardList from 'Components/common/productCardList';
import ReadMoreBox from 'Components/common/readMoreBox';
import VoucherConfirmation from 'Components/common/voucherConfirmation';
import DownloadAppSection from 'Components/desktop/downloadAppSection';
import OrderStatusSection from 'Components/desktop/orderStatusSection';
import WishlistModal from 'Components/desktop/wishlistModal';

import {
	sendVariableToDataLayer,
	setBookingFlowVariablesInDataLayer,
	trackConversion,
	trackOrderCompletion,
	trackPageView,
} from 'Utils/analytics';
import {
	getAnalyticsFlowType,
	isCityExcludedFromViewingTickets,
	isComboVariant,
} from 'Utils/bookingFlowUtils';
import {
	getNameFromUserFields,
	getUserEmailFromUserFields,
	updateBookingDateTimezone,
} from 'Utils/bookingUtils';
import {
	getCorrectBookingIdForPolicyContent,
	getStatusText,
	getStrictestPolicy,
	getStrictestTicketValidity,
	handleBookingStage,
	mapDispatchToProps,
	mapStateToProps,
	shouldDisableTranslate,
	trackLiveChatSales,
} from 'Utils/confirmationScreen';
import { getLocalTimezone } from 'Utils/dateUtils';
import { read, write } from 'Utils/localStorageUtils';
import {
	getCancellationPolicyContent,
	getTourCityCode,
	isDigitalExperienceProduct as isDigitalExperienceProductfromProductUtils,
} from 'Utils/productUtils';
import { getFirstName } from 'Utils/stringUtils';
import {
	getConversionTrackingParameterFromUrl,
	removePageQuery,
} from 'Utils/urlUtils';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	BOOKING_FLOW_STAGE,
	INSTANT_CHECKOUT_TOUR_IDS,
	ORDER_STATUS_API_POLLING_INTERVAL,
	ORDER_STATUS_TYPES,
	PAGE_TYPE,
	QUERY_PARAM,
	SORT_TYPE,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import TYPE_LABELS from 'Static/typography/labels';

const VoucherWrapper = styled.div`
	position: relative;
	margin: 3rem 0 2.8rem 4rem;
`;

const ProductBookingWrapper = styled.div`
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

	.product-page-confirm-wrapper {
		width: 120rem;

		.emoji-svg {
			width: 2rem;
			height: 2rem;
			margin-left: 0.4em;
		}

		.product-page-right {
			float: right;
			position: relative;
			width: 39em;
			min-height: 28em;

			a {
				text-decoration: none;
			}

			.gift-wrapper {
				width: 100%;
				height: 100%;
			}

			.biLink {
				width: 100%;
			}
		}

		.product-confirm-left {
			overflow: hidden;
			min-height: 25em;

			.payment-confirm {
				p {
					font-size: 1.6em !important;
					margin: 1em 0;
					line-height: 1.5em;
				}

				.chat-with-us {
					cursor: pointer;
					color: ${colors.LIGHT_BLUE};

					&:hover {
						text-decoration: underline;
					}
				}
			}

			.ticket-details-section {
				margin-bottom: 2em;
			}

			.html-section {
				.html-content {
					ul {
						li {
							font-size: 1.7rem;
						}
					}
				}
			}
		}

		.cashback-confirm,
		.payment-confirm {
			padding: 3em 1em 0;

			.cashback-svg,
			.payment-svg {
				margin-right: 2em;
				width: 3.6em;
				height: 3.6em;
				display: inline-block;

				svg {
					width: 3.6rem;
					height: 3.6rem;
				}
			}

			.confirm-text {
				font-family: ${fonts.HALYARD.DISPLAY};
				font-size: 1.6em;
				font-weight: 600;
				color: #545454;
			}
		}

		.cashback-confirm {
			padding-top: 1em;
			display: flex;
			align-items: center;
			margin-bottom: 3em;
		}

		.confirm-page-heading {
			margin-top: 0;
			display: inline-block;
			vertical-align: top;

			.heading {
				margin: 0;

				h2,
				span {
					font-weight: 600;
					font-family: ${fonts.HALYARD.DISPLAY};
					font-size: 1.5em;
					line-height: 1.5em;
				}

				.heading-spacing {
					display: none;
				}
			}

			.heading-desc {
				font-size: 1.6em;
				margin: 0;
				font-weight: 300;
				line-height: 1em;
			}
		}

		.confirm-ticket-heading {
			margin-top: 0;
			display: inline-block;
			vertical-align: top;

			.heading {
				margin: 0;

				h2,
				span {
					font-weight: 600;
					font-family: ${fonts.HALYARD.DISPLAY};
					font-size: 2em;
					line-height: 1.5em;
				}

				.heading-spacing {
					display: none;
				}
			}

			.heading-desc {
				font-size: 1.6em;
				margin: 0;
				font-weight: 300;
				line-height: 1em;
			}
		}

		.desktop-order-status-wrapper {
			margin: 3.2em -3.6em 4.8rem;
		}

		.ticket-details-section {
			.pinned-section-content {
				.title-ticket {
					font-size: 2.4em;
					font-weight: 500;
				}
			}
		}

		.feed-container {
			margin: 0;
			margin-top: 3em;
			padding-top: 0;

			.heading-container {
				display: flex;
				align-items: center;

				.heading {
					margin: 0 0 0.3em;
				}

				svg {
					margin: 0.5em 1.2em 0 0;
					width: 2.8em;
					height: 2.8em;
				}
			}

			.product-card-list-wrapper {
				margin-top: 2em;
				width: 100%;
			}
		}
	}

	.credits-share-wrapper {
		height: 11.5em;
		background: @purps;
		border-radius: 3px;

		.credits-share {
			color: white;

			.credits-share-text-wrapper {
				float: left;
				padding-left: 3em;
			}

			.credits-share-heading {
				font-family: ${fonts.HALYARD.DISPLAY};
				font-size: 1.8em;
				font-weight: 600;
				padding-top: 3.1rem;
				margin-right: 1.2rem;
			}

			.credits-share-text {
				font-family: ${fonts.HALYARD.TEXT};
				font-size: 1.6em;
				font-weight: 300;
				margin: 0.6rem auto 0.5rem auto;
			}

			.fb-login-wrapper {
				float: right;
				margin-top: 4em;
				margin-right: 3em;

				.fb-login-button {
					background: white;
					padding: 1em 1.2em;

					svg {
						fill: #3c5a99;
					}

					span {
						color: #3c5a99;
						margin-left: 1em;
						line-height: 1em;
					}
				}
			}
		}
	}

	.credits-more-wrapper {
		padding: 1.5rem 0.3rem;
		margin: 4em auto 0;

		.credits-more-wrapper-1 {
			float: left;
			padding-top: 2.5rem;
		}

		.credits-more-wrapper-2 {
			float: right;
		}

		.credits-more-wrapper-3 {
			float: left;
			width: 60em;
			padding-bottom: 2em;
		}

		.fb-login-wrapper {
			float: right;
			margin-top: 3em;

			.fb-login-button {
				border: solid 1px #3c5a99;
				border-radius: 2px;
				background: white;
				padding: 1.2em;

				svg {
					fill: #3c5a99;
				}

				span {
					color: #3c5a99;
					margin-left: 1em;
					line-height: 1em;
				}
			}
		}

		.credits-more {
			padding: 4rem 4rem 2rem 4rem;
			border-radius: 5px;
			background-color: #ffffff;
			box-shadow: 0 0 10px 0 rgba(0, 0, 0, 0.1);
			color: @charcoal;

			.credits-more-heading {
				font-family: ${fonts.HALYARD.DISPLAY};
				font-size: 2.4em;
				font-weight: 600;
			}

			.credits-more-desc {
				font-family: ${fonts.HALYARD.TEXT};
				font-size: 1.6em;
				font-weight: 300;
				margin: 1em auto 0;
			}

			.credits-more-social {
				margin: auto;
				display: flex;
				justify-content: center;

				.credits-more-email,
				.credits-more-text,
				.credits-more-twitter {
					width: 8em;
					margin: 0 1em;

					.svg {
						height: 4.8em;
						width: 4.8em;
						object-fit: contain;
						background-image: linear-gradient(
							135deg,
							#5cdbfd,
							#4fc3f7
						);
						border-radius: 10em;
						margin: auto;

						svg {
							width: 100%;
							height: 100%;
						}
					}

					.text {
						text-align: center;
						padding: 1em;
						font-size: 1.4em;
					}
				}
			}

			.share-link-wrapper {
				margin-top: 1em;
				box-shadow: none;

				.share-link-header {
					display: none;
				}

				.share-link-container {
					.link-button {
						background: #5cdbfd;
						background: -webkit-linear-gradient(
							24deg,
							#5cdbfd,
							#4fc3f7
						);
						background: -o-linear-gradient(24deg, #5cdbfd, #4fc3f7);
						background: linear-gradient(114deg, #5cdbfd, #4fc3f7);
					}
				}
			}
		}
	}

	.logo-container-confirmation {
		display: flex;

		.separator-logo {
			width: 2px;
			margin-right: 30px;
			background-color: ${colors.WHITE};
		}
	}
`;

const Divider = styled.div`
	width: 100%;
	margin-top: 3rem;
	border-top: 1px solid ${colors.GREY['E2']};
`;

type Props = {
	product?: any;
	pricing?: any;
	booking?: any;
	location?: any;
	params?: any;
	user?: any;
	host?: string;
	cookies?: any;
	currentCity?: any;
	currentCityCode?: string;
	isFetchingOrderStatusConfirmation?: boolean;
	orderStatusConfirmation?: any;
	fetchOrderStatusConfirmation: (...args: any[]) => any;
	ticketMap?: any;
	fetchTickets?: (...args: any[]) => any;
	fetchProductList?: (...args: any[]) => any;
	setBookingStage?: (...args: any[]) => any;
	fetchItineraryDetails?: (...args: any[]) => any;
	citiesMap?: any;
	city?: any;
	productTags?: any[];
	logoConfig?: any;
	originalTimezone?: string;
};

type State = any;

class ConfirmationPage extends React.Component<Props, State> {
	state = {
		storeHasData: false,
		fetchedOrderStatus: false,
		bookingLoadedFromApi: false,
		fetchedTickets: false,
	};

	componentDidMount() {
		const {
			// @ts-expect-error TS(2339): Property 'id' does not exist on type 'Readonly<Pro... Remove this comment to see the full error message
			id,
			booking,
			params: { lang, piid, instantCheckout },
			fetchItineraryDetails,
			// @ts-expect-error TS(2339): Property 'setInstantCheckoutType' does not exist o... Remove this comment to see the full error message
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
			// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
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
				// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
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
			window?.clearInterval((this as any).apiCallTimer);
		}
	}

	componentWillUnmount() {
		window?.clearInterval((this as any).apiCallTimer);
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
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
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
		// @ts-expect-error TS(2554): Expected 2 arguments, but got 1.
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
			productIds={(this.props as any).trendingProductIds}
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

	startApiCallTimer = (itineraryId: any) => {
		(this as any).apiCallTimer = setInterval(() => {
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
			originalTimezone,
			// @ts-expect-error TS(2339): Property 'currenciesMap' does not exist on type 'R... Remove this comment to see the full error message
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
			id,
			bookingId,
			userFields,
			bookingResponse,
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
			isBookingFlow: true,
			booking,
			bookingId: bookingIdForPolicyContent,
		});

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
											// @ts-expect-error TS(2322): Type '{ htmlContent: any; disableTranslate: boolea... Remove this comment to see the full error message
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
									// @ts-expect-error TS(2322): Type '{ htmlContent: any; disableTranslate: boolea... Remove this comment to see the full error message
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
												// @ts-expect-error TS(2322): Type '{ heading: any; htmlContent: any; disableTra... Remove this comment to see the full error message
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
												// @ts-expect-error TS(2322): Type '{ heading: any; htmlContent: any; disableTra... Remove this comment to see the full error message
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
									// @ts-expect-error TS(2322): Type '{ heading: any; htmlContent: any; disableTra... Remove this comment to see the full error message
									heading={strings.PP_HEADING_ADD_INFO}
									htmlContent={additionalInfo}
									disableTranslate={disableTranslate}
								/>
							</ReadMoreBox>
						</Conditional>

						<Conditional if={cancellationPolicyContent}>
							<ReadMoreBox height={1000}>
								<HtmlSection
									// @ts-expect-error TS(2322): Type '{ htmlContent: string; disableTranslate: boo... Remove this comment to see the full error message
									htmlContent={cancellationPolicyContent}
									disableTranslate={disableTranslate}
								/>
							</ReadMoreBox>
						</Conditional>
					</div>
					<Divider></Divider>
					<div className='feed-container'>
						<CashbackSection
							// @ts-expect-error TS(2769): No overload matches this call.
							product={product}
							booking={booking}
							city={currentCity}
							user={user}
							cookies={cookies}
							host={host}
						/>
						<div className='heading-container'>
							<Heading
								// @ts-expect-error TS(2322): Type '{ heading: any; headingDesc: any; className:... Remove this comment to see the full error message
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
				{/* @ts-expect-error TS(2769): No overload matches this call. */}
				<DownloadAppSection isMid={true} />
			</ProductBookingWrapper>
		);
	}
}

const ConfirmationScreen = withCookies(
	withRouter(connect(mapStateToProps, mapDispatchToProps)(ConfirmationPage)),
);

export default ConfirmationScreen;
