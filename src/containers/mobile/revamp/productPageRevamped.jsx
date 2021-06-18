import React from 'react';
import cookie from 'nookies';
import { withRouter } from 'next/router';
import PropTypes from 'prop-types';
import { fromJS, List } from 'immutable';
import styled from 'styled-components';
import withCookies from 'HOC/withCookies';
import ProductPageBase, { connectProductPage } from '../../common/productPage';
import { GMap } from 'Components/common/lazyGMap';
import DangerousHTML from 'Components/common/dangerousHTML';
import HtmlSection from 'Components/common/productPageRevamped/htmlSection';
import ReviewSection from 'Components/mobile/productPageRevamped/reviewSection';
import {
	getAddressAsString,
	getCancellationIfFlexiCancellationProduct,
	getExperienceLinkHref,
	getExperiencePageUrl,
	getPrimaryCategoryId,
	getPrimaryCategoryName,
	getVariantRelatedExpiryDate,
	isDigitalExperienceProduct as isDigitalExperienceProductfromProductUtils,
	isSafetyDetailsExists,
	showFlexiCancellationIfExists,
} from 'Utils/productUtils';
import { removeBodyScroll } from 'Utils/scrollUtils';
import {
	COOKIE,
	CUSTOM_DIMENSIONS_KEYS,
	GMAPS_AMP_IFRAME_SRC_URL,
	PAGE_TYPE,
	SAFETY_BANNERS_TYPE,
} from 'Constants/constants';
import Banner from 'Models/banner';
import CustomHeader from 'Components/mobile/productPageRevamped/customHeader';
import SimpleHeader from 'Components/mobile/productPageRevamped/simpleHeader';
import ContentBookButton from 'Components/mobile/productPageRevamped/contentBookButton';
import ProductCardGrid from 'Components/mobile/productPageRevamped/productCardGrid';
import { getReviewsWithImageUrls } from 'Utils/reviewUtils';
import PageLoader from 'Components/common/pageLoader';
import Summary from 'Components/common/productPageRevamped/summary';
import MissingAnyInfo from 'Components/common/productPageRevamped/missingAnyInfo';
import WhyHeadoutStrip from 'Components/mobile/productPageRevamped/whyHeadoutStrip';
import { strings } from 'Constants/strings';
import HelmetUtilities from 'Utils/helmetUtils';
import {
	sendVariableToDataLayer,
	trackEvent,
	trackPageView,
} from 'Utils/analytics';
import { updateUserAttributes } from 'Actions/user';
import Alert from 'Components/common/productPageRevamped/alert';
import Conditional from 'Components/common/conditional';
import FreeCancellationRibbon from 'Components/common/freeCancellationRibbon';
import FloatingRibbon from 'Components/common/productCardRibbon';

import { getBookingFlowUrl } from 'Utils/bookingFlowUtils';
import withAmp from 'HOC/withAmp';
import SafeBanner from 'Components/common/productPageRevamped/safetyBanner';
import SafeFlag from 'Components/common/safeFlag';
import RenderOneOf from 'Components/common/renderOneOf';
import { getGCloudApiKey } from 'Utils/keyUtils';

import { LocationSvg, MapsIconSvg } from 'Assets/svg/product';
import BannerCarousel from 'Components/mobile/productPageRevamped/bannerCarousel';
import ProductOverview from 'Components/mobile/productPageRevamped/productOverview';
import fonts from 'Static/typography/fonts';
import AccordionContentSection from 'Components/common/productPageRevamped/accordionContentSection';
import MapSection from 'Components/common/productPageRevamped/mapSection';
import colors from 'Static/typography/colors';

const ProductPageWrapper = styled.div`
	position: relative;
	width: 100%;
	margin: auto;
	overflow-x: hidden;
	background: white;

	font-family: ${fonts.HALYARD_TEXT};
	font-weight: ${fonts.FONT_WEIGHT.LIGHT};

	#short-summary-section {
		padding-bottom: 2.4rem;
		border-bottom: 1px solid ${colors.GREY.E2};
	}
`;

const BannerContainer = styled.div`
	position: relative;
`;

const PhotosBannerContainer = styled.div`
	position: relative;
	width: 100%;
	margin-top: -5em;
`;

const PhotosOverlayWrapper = styled.div`
	height: 100%;
	display: flex;
	align-items: center;
	background: #000;
`;

const ProductWrapper = styled.div`
	border-radius: 1.6rem 1.6rem 0 0;
	padding: 2.4rem;
	position: relative;
	bottom: 1.6rem;
	background-color: white;
`;

const ContentOverlay = styled.div`
	position: fixed;
	height: 100%;
	width: 100%;
	top: 0px;
	z-index: 200;
	background: white;
`;

const ContentOverlayWrapper = styled.div`
	display: flex;
	flex-direction: column;
	height: 100%;

	.black-header {
		color: #fff;
		background: #000;
		box-shadow: none;

		svg {
			fill: white;
		}
	}
`;

const OverlayBodyContainer = styled.div`
	flex: 1;
	overflow: hidden;
	overflow-y: scroll;
	padding-top: 5em;
`;

const OverlayFooterContainer = styled.div`
	box-shadow: 0 -2.5px 12.5px 0 rgba(0, 0, 0, 0.08);
`;

const ReviewOverlayWrapper = styled.div`
	padding: 0 2.4rem 2.4rem;
	z-index: 101;
	background-color: white;
`;

const SimilarProductsContainer = styled.div`
	margin-top: 4rem;
	margin-bottom: 2.4rem;
`;

const FeedSectionHeader = styled.div`
	font-family: ${fonts.HALYARD_DISPLAY};
	font-size: 2.4rem;
	font-weight: 500;
	letter-spacing: 0.08rem;
	margin-bottom: 1.4rem;
`;

const BookNowCTA = styled.div`
	position: fixed;
	left: 0;
	bottom: 0;
	width: 100%;
	padding: 1.6rem 2.4rem 2rem;
	z-index: 97;
	background-color: ${colors.WHITE};
	box-shadow: 0px -2px 12px rgba(84, 84, 84, 0.1);
`;

const MapOverlayWrapper = styled.div`
	height: calc(100vh - 5em);
	width: 100%;
	position: absolute;
`;

const MapSectionWrapper = styled.div`
	position: absolute;
	bottom: 2.4em;
	padding: 2.4rem;
	width: 100%;
`;

const MapDetailsContent = styled.div`
	width: 100%;
	height: 100%;
	padding: 2em;
	background-color: #ffffff;
	position: relative;
	z-index: 10;
	margin-bottom: -2em;
	box-shadow: 0 2.5px 12.5px 0 rgba(0, 0, 0, 0.08);
	display: flex;
	flex-direction: column;
	border-radius: 0.4em;

	p {
		margin: 0;
	}

	.details-content-address {
		p {
			font-size: 1.4em;
			text-align: left;
		}
	}

	svg {
		width: 1.5em;
	}
`;

const DetailsContentMarker = styled.div`
	margin: 0.4em 1em 0;
	display: flex;
	align-items: flex-start;

	svg {
		margin-top: 0.6rem;
		margin-right: 0.8rem;
		width: 1.5rem;
		min-width: 1.5em;
		height: 1.5em;
	}
`;

const ViewInMapsWrapper = styled.div`
	color: ${colors.BEACH};
	margin-left: auto;
	display: flex;
	align-items: center;
	font-weight: 400;
`;

const MapsIconSvgWrapper = styled.div`
	display: inline-block;
	height: 1.4em;
	width: 1.4em;
	margin-right: 1em;

	svg {
		fill: ${colors.BEACH};
		height: 100%;
		width: 100%;
	}
`;

class ProductPageElements extends ProductPageBase {
	static propTypes = {
		product: PropTypes.object, // product might not exist on navigation from one product to another
		reviews: PropTypes.object,
		topReviews: PropTypes.object,
		currentCity: PropTypes.object.isRequired,
		similarProductIds: PropTypes.object,
		citiesMap: PropTypes.object.isRequired,
		params: PropTypes.object.isRequired,
		location: PropTypes.object.isRequired,
		host: PropTypes.string.isRequired,
		amp: PropTypes.bool,
	};

	state = {
		overlayVisible: false,
		overlayHeader: 'header stuff',
		overlayBody: 'body stuff',
		overlayFooter: null,
		overlayHeaderClass: '',
		showPushNotification: false,
		openNextStepModal: false,
	};

	componentDidMount() {
		super.componentDidMount();
		const {
			router,
			onOpenSafetyDetailsModal,
			cookies: cookiesFromProps,
			product,
			isAmp,
		} = this.props;
		const {
			query: { safeModalActive },
		} = router;
		if (safeModalActive) {
			onOpenSafetyDetailsModal();
		}
		// Flexi cancellation experiment
		if (!isAmp) {
			const updatedHsid =
				cookiesFromProps.get(COOKIE.SANDBOX_ID) ||
				cookie.get()[COOKIE.SANDBOX_ID];

			this.showFlexiCancellation = showFlexiCancellationIfExists(
				product,
				fromJS({
					[COOKIE.SANDBOX_ID]: updatedHsid,
				}),
			);
		}

		this.sendAnalyticsEvents();
	}

	componentDidUpdate(prevProps) {
		super.componentDidUpdate(prevProps);

		const { product, isAmp, cookies: cookiesFromProps } = this.props;

		const updatedHsid =
			cookiesFromProps.get(COOKIE.SANDBOX_ID) ||
			cookie.get()[COOKIE.SANDBOX_ID];

		if (
			prevProps.cookies.get(COOKIE.SANDBOX_ID) !== updatedHsid &&
			!isAmp &&
			this.showFlexiCancellation === undefined
		) {
			this.showFlexiCancellation = showFlexiCancellationIfExists(
				product,
				fromJS({
					[COOKIE.SANDBOX_ID]: updatedHsid,
				}),
			);
		}
	}

	componentWillUnmount() {
		removeBodyScroll(false);
	}

	onOverlayCloseClick = () => {
		removeBodyScroll(false);
		this.setState({
			overlayVisible: false,
		});
	};

	routeToBookingFlow = () => {
		const {
			product: { id },
			router: {
				query: { lang },
			},
		} = this.props;
		if (typeof window !== 'undefined') {
			const { protocol, hostname } = window.location;
			window.location = `${protocol}//${hostname}${getBookingFlowUrl({
				id,
				lang,
			})}`;
		}
	};

	handleNextStepModalClick = val => {
		this.setState({
			openNextStepModal: val,
		});
	};

	getBanners = () => {
		const { product } = this.props;
		const { imageUploads } = product;
		return imageUploads.map(
			image =>
				new Banner({
					imageUrl: image.get('url'),
					redirectUrl: '',
					imageHtml: '',
					alt: image.get('alt'),
				}),
		);
	};

	setOverlay = (header, body, footer, headerClass = '') => {
		document.body.style.overflow = 'hidden';
		this.setState({
			overlayVisible: true,
			overlayHeader: header,
			overlayBody: body,
			overlayFooter: footer,
			overlayHeaderClass: headerClass,
		});
	};

	showMapOverlay = () => {
		const { product } = this.props;
		// product might not exist on navigation from one product to another
		if (!product) {
			return;
		}
		const { startLocation } = product;
		const { longitude, latitude } = startLocation;
		const header = <SimpleHeader text={strings.PP_HEADING_WHERE} />;
		const address = getAddressAsString(product);
		const body = (
			<MapOverlayWrapper>
				<GMap
					lat={latitude}
					lng={longitude}
					height={'100%'}
					zoom={14}
					loadingMessage={''}
					visible={true}
					options={{
						scrollwheel: false,
						mapTypeControl: false,
						fullscreenControlOptions: false,
						zoomControlOptions: false,
						fullscreenControl: false,
						zoomControl: false,
						disableDefaultUI: true,
						gestureHandling: 'greedy', // Allow single finger scroll
					}}
				/>
				<MapSectionWrapper>
					<MapDetailsContent onClick={this.showMapOverlay}>
						<DetailsContentMarker>
							<LocationSvg />
							<DangerousHTML
								className='details-content-address'
								html={`<p>${address}</p>`}
							/>
						</DetailsContentMarker>

						<ViewInMapsWrapper
							onClick={() => {
								window.open(
									`https://www.google.com/maps/place/${latitude}+${longitude}/@${latitude},${longitude},12z`,
								);
							}}
						>
							<MapsIconSvgWrapper>
								<MapsIconSvg />
							</MapsIconSvgWrapper>
							<span>{strings.PP_LABEL_VIEW_GMAP}</span>
						</ViewInMapsWrapper>
					</MapDetailsContent>
				</MapSectionWrapper>
			</MapOverlayWrapper>
		);
		this.setOverlay(header, body, null);
	};

	showReviewsOverlay = () => {
		// TODO: This is the only reason why I have to stick with review api still being fetched in common
		// for every page (desktop, amp and mobile). This needs to be transitioned to a async fetch when overlay is opened.
		const { product, reviews } = this.props;
		// product might not exist on navigation from one product to another
		if (!product) {
			return;
		}
		const { id, reviewsDetails } = product;
		const {
			reviewsCount,
			ratingsCount,
			averageRating,
			ratingsSplit,
		} = reviewsDetails;
		const userReviews = getReviewsWithImageUrls(id, reviews);
		const header = (
			<SimpleHeader text={`${reviewsCount} customer reviews`} />
		);
		const body = (
			<ReviewOverlayWrapper>
				<ReviewSection
					userReviews={userReviews}
					averageRating={averageRating}
					collapsed={false}
					reviewsCount={reviewsCount}
					ratingsCount={ratingsCount}
					ratingsSplit={ratingsSplit}
				/>
			</ReviewOverlayWrapper>
		);
		this.setOverlay(header, body, null);
	};

	showPhotosOverlay = () => {
		const body = (
			<PhotosOverlayWrapper>
				<PhotosBannerContainer>
					<BannerCarousel
						banners={this.getBanners()}
						className='photos-overlay-banner'
						pageType={PAGE_TYPE.EXPERIENCE}
						isOverlay
					/>
				</PhotosBannerContainer>
			</PhotosOverlayWrapper>
		);

		const header = <SimpleHeader text='Photos' />;

		this.setOverlay(header, body, null, 'black-header');
	};

	showAddress = isDigitalExperienceProduct => {
		const { amp, product } = this.props;
		if (!product) return;
		const { startLocation } = product;
		const { longitude, latitude } = startLocation;
		const address = getAddressAsString(product);
		const disableTranslate = this.shouldDisableTranslate();

		if (!address && isDigitalExperienceProduct) return;

		if (amp) {
			return (
				<AccordionContentSection
					heading={strings.PP_HEADING_WHERE}
					isOpenOverride
				>
					{!latitude ? null : (
						<div className='map-section'>
							<amp-iframe
								width='150'
								height='100'
								sandbox='allow-scripts allow-same-origin'
								layout='responsive'
								src={`${GMAPS_AMP_IFRAME_SRC_URL}?key=${getGCloudApiKey()}&q=${latitude},${longitude}&zoom=12`}
							/>
						</div>
					)}
				</AccordionContentSection>
			);
		}

		return (
			<AccordionContentSection
				heading={strings.PP_HEADING_WHERE}
				isOpenOverride
			>
				<MapSection
					disableTranslate={disableTranslate}
					latitude={latitude}
					longitude={longitude}
					address={address}
					onAddressClick={this.showMapOverlay}
					isMobile
				/>
			</AccordionContentSection>
		);
	};

	sendAnalyticsEvents = () => {
		const { product, currentCity } = this.props;
		// product might not exist on navigation from one product to another
		if (!product || !currentCity) {
			return;
		}
		const { id } = product;
		const { displayName: cityName } = currentCity;
		const primaryCategoryName = getPrimaryCategoryName(product);
		const primaryCategoryId = getPrimaryCategoryId(product);
		sendVariableToDataLayer({
			name: CUSTOM_DIMENSIONS_KEYS.PRIMARY_CATEGORY_NAME,
			value: primaryCategoryName,
		});
		sendVariableToDataLayer({
			name: CUSTOM_DIMENSIONS_KEYS.PRIMARY_CATEGORY_ID,
			value: primaryCategoryId,
		});
		trackPageView({
			pageType: PAGE_TYPE.EXPERIENCE,
		});
		trackEvent({
			eventName: 'Experience Details Viewed',
			'Tour Group ID': id,
		});
		updateUserAttributes({
			lastCityViewed: cityName,
			lastProductViewed: id,
		});
	};

	render() {
		const {
			product,
			lang,
			params,
			host,
			reviews,
			topReviews,
			helmetFunctions,
			similarProductIds,
			cookies,
			pricing,
			amp,
			booking,
			query,
		} = this.props;
		const {
			overlayVisible,
			overlayHeaderClass,
			overlayHeader,
			overlayBody,
			overlayFooter,
			openNextStepModal,
		} = this.state;
		if (!product || !reviews || !topReviews) {
			return <PageLoader />;
		}
		const {
			id,
			summary,
			shortSummary,
			highlights,
			faq,
			cancellation: cancellationPolicy,
			adhoc,
			ticketDeliveryInfo: ticketInfo,
			inclusions,
			name: headerTitle,
			exclusions,
			additionalInfo,
			imageUploads = new List(),
			currency,
			listingPrice,
			hasFreeCancellation,
			allTags,
		} = product;
		const isDigitalExperienceProduct = isDigitalExperienceProductfromProductUtils(
			product,
		);
		const topUserReviews = getReviewsWithImageUrls(id, topReviews);
		const { reviewsDetails } = product;
		const {
			reviewsCount,
			ratingsCount,
			averageRating,
			ratingsSplit,
		} = reviewsDetails;
		const disableTranslate = this.shouldDisableTranslate();
		const { vendorSanitaryInfo, vendorSanitaryImages } = product;

		const cancellation =
			getCancellationIfFlexiCancellationProduct(
				this.showFlexiCancellation,
			) ?? cancellationPolicy;

		return (
			<ProductPageWrapper key='content-page'>
				<HelmetUtilities {...helmetFunctions} />
				{imageUploads.size > 0 ? (
					<BannerContainer>
						<RenderOneOf
							positionalConditions={[
								isSafetyDetailsExists(allTags),
								isDigitalExperienceProduct,
							]}
						>
							<SafeFlag shadow isProductPage isMobile />
							<FloatingRibbon string={strings.ONLINE} />

							{/* Flexi cancellation experiment */}
							{this.showFlexiCancellation !== undefined &&
							!this.showFlexiCancellation ? null : (
								<FreeCancellationRibbon
									hasFreeCancellation={hasFreeCancellation}
								/>
							)}
						</RenderOneOf>

						<BannerCarousel
							banners={this.getBanners()}
							className='main-page-banner'
							onClick={this.showPhotosOverlay}
							pageType={PAGE_TYPE.EXPERIENCE}
						/>
					</BannerContainer>
				) : null}
				<ProductWrapper>
					<ProductOverview
						product={product}
						disableTranslate={true}
						cookies={cookies}
						showFlexiCancellation={this.showFlexiCancellation}
					/>
					<Conditional if={isSafetyDetailsExists(allTags) && !amp}>
						<SafeBanner
							isMobile
							type={SAFETY_BANNERS_TYPE.EXPERIENCE_PAGE}
							heading={strings.SAFE_EXPERIENCE.HEADING}
							description={
								strings.SAFE_EXPERIENCE.EXPERIENCE_DESCRIPTION
							}
						/>
					</Conditional>
					{shortSummary ? (
						<HtmlSection
							id='short-summary-section'
							htmlContent={shortSummary}
							disableTranslate={disableTranslate}
						/>
					) : null}
					<Conditional
						if={vendorSanitaryInfo && vendorSanitaryImages}
					>
						<Alert
							info={vendorSanitaryInfo}
							images={vendorSanitaryImages}
						/>
					</Conditional>
					{highlights ? (
						<AccordionContentSection
							heading={strings.PP_HEADING_HIGHLIGHTS}
							htmlContent={highlights}
							disableTranslate={disableTranslate}
							isOpenOverride
						/>
					) : null}
					{inclusions || exclusions ? (
						<>
							{inclusions ? (
								<AccordionContentSection
									heading={strings.PP_HEADING_INCLUSIONS}
									htmlContent={inclusions}
									disableTranslate={disableTranslate}
									isOpenOverride
								/>
							) : null}
							{exclusions ? (
								<AccordionContentSection
									heading={strings.PP_HEADING_EXCLUSIONS}
									htmlContent={exclusions}
									disableTranslate={disableTranslate}
									isOpenOverride
								/>
							) : null}
						</>
					) : null}
					{cancellation ? (
						<AccordionContentSection
							htmlContent={cancellation}
							disableTranslate={disableTranslate}
						/>
					) : null}
					{summary ? (
						<Summary
							content={summary}
							disableTranslate={disableTranslate}
							sectionMaxHeights={150}
						/>
					) : null}
					{faq ? (
						<AccordionContentSection
							htmlContent={faq}
							disableTranslate={disableTranslate}
						/>
					) : null}
					{ticketInfo ? (
						<AccordionContentSection
							heading={strings.PP_HEADING_MY_TICKETS}
							htmlContent={ticketInfo}
							disableTranslate={disableTranslate}
						/>
					) : null}
					{topUserReviews.size > 0 ? (
						<div id='reviews-section'>
							<AccordionContentSection
								heading={strings.PPRS_RATINGS_AND_REVIEWS}
								isOpenOverride
							>
								<ReviewSection
									onShowMoreClick={this.showReviewsOverlay}
									userReviews={topUserReviews}
									averageRating={averageRating}
									collapsed={true}
									reviewsCount={reviewsCount}
									ratingsCount={ratingsCount}
									ratingsSplit={ratingsSplit}
									product={product}
								/>
							</AccordionContentSection>
						</div>
					) : null}

					{this.showAddress(isDigitalExperienceProduct)}

					{additionalInfo ? (
						<AccordionContentSection
							heading={strings.PP_HEADING_ADD_INFO}
							htmlContent={additionalInfo}
							disableTranslate={disableTranslate}
						/>
					) : null}
					{adhoc ? (
						<AccordionContentSection
							htmlContent={adhoc}
							disableTranslate={disableTranslate}
						/>
					) : null}

					{!amp ? <MissingAnyInfo product={product} /> : null}

					{similarProductIds.size > 0 && lang === 'en' ? (
						<SimilarProductsContainer>
							<FeedSectionHeader>
								Similar Experiences
							</FeedSectionHeader>
							<ProductCardGrid
								productIds={similarProductIds}
								showCityName={false}
								showMoreText=''
								showMoreLink=''
								shoeMoreLinkHref=''
								horizontal={true}
							/>
						</SimilarProductsContainer>
					) : null}
					<WhyHeadoutStrip placement='productPage' host={host} />
				</ProductWrapper>
				<BookNowCTA>
					<ContentBookButton
						handleNextStepModalClick={() =>
							this.handleNextStepModalClick(true)
						}
					/>
				</BookNowCTA>
				{overlayVisible && (
					<ContentOverlay>
						<ContentOverlayWrapper>
							<CustomHeader
								className={overlayHeaderClass}
								onSVGClick={this.onOverlayCloseClick}
							>
								<div>{overlayHeader}</div>
							</CustomHeader>
							<OverlayBodyContainer>
								{overlayBody}
							</OverlayBodyContainer>
							<OverlayFooterContainer>
								{overlayFooter}
							</OverlayFooterContainer>
						</ContentOverlayWrapper>
					</ContentOverlay>
				)}
			</ProductPageWrapper>
		);
	}
}

const ProductPage = connectProductPage(ProductPageElements);
export default withRouter(withCookies(withAmp(ProductPage)));
