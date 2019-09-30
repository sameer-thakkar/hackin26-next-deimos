import React from 'react';
import { List } from 'immutable';
import { withCookies } from 'react-cookie';
import exitIntentDetector from 'ouibounce';
import { sendAlertData } from 'Utils/subscriptionUtils';
import ProductPageBase, {
    connectProductPage,
    serverFunctions,
} from 'Containers/common/productPage';
import asDesktopServerPage from 'Server/desktop/asDesktopServerPage';
import LazyGMap from 'Components/core/common/lazyGMap';
import Lspan from 'Components/core/common/localizedTags/localizedSpan';
import BookButtonCard from 'Containers/desktop/bookButtonCard';
import ProductOverview from 'Components/desktop/productOverview';
import HeadoutPitch from 'Components/common/headoutPitch';
import SideBarAlert from 'Components/desktop/sideBarAlert';
import HtmlSection from 'Components/common/htmlSection';
import ReviewSection from 'Components/desktop/reviewSection';
import ProductUtils from 'Utils/productUtils';
import ProductCardList from 'Components/common/productCardList';
import Analytics from 'Utils/analytics';
import VideoCarousel from 'Components/desktop/videoCarousel';
import PRODUCT_VIDEOS from 'Constants/productVideos';
import {
    ALERT_TYPE,
    CUSTOM_DIMENSIONS_KEYS,
    INVENTORY_ALERT,
} from 'Constants/constants';
import { strings } from 'Constants/strings';
import WishlistModal from 'Components/desktop/wishlistModal';
import EmbedSvg from 'Components/core/common/embedSVG';
import Sticky from 'Components/core/common/sticky';
import PageLoader from 'Components/core/common/pageLoader';
import ReviewUtils from 'Utils/reviewUtils';
import ProductAnalytics from 'Components/common/productAnalytics';
import FeedSectionHeader from 'Components/core/common/feedSectionHeader';
import ReadMoreBox from 'Components/core/common/readMoreBox';
import Summary from 'Components/common/summary';
import MissingAnyInfo from 'Components/common/missingAnyInfo';

class ProductPageElements extends ProductPageBase {
    productPageSvg = require('Static/svg/product.svg');

    componentDidMount() {
        super.componentDidMount();
        const { product, topReviews } = this.props;
        if (product && topReviews) {
            this.preCalculate(this.props);
        }
        this.sendAnalyticEvents();
    }

    componentDidUpdate(prevProps, prevState) {
        const { product, topReviews } = this.props;
        super.componentDidUpdate(prevProps, prevState);
        if (product && product !== prevProps.product) {
            this.setupExitIntent();
        }
        if (product && topReviews) {
            this.preCalculate(this.props);
        }
    }

    preCalculate = props => {
        this.address = ProductUtils.getAddressAsString(props.product);
        this.userReviews = ReviewUtils.getReviewsWithImageUrls(
            props.product.get('id'),
            props.topReviews,
        );
    };

    getFullWidthCarousel = () => {
        const { id, imageUploads = new List() } = this.props.product;
        if (imageUploads.size > 0) {
            return (
                <VideoCarousel
                    className='full-width'
                    width={1080}
                    height={540}
                    images={imageUploads}
                    videoId={PRODUCT_VIDEOS[id]}
                />
            );
        }
        return null;
    };

    getColumnWidthCarousel = () => {
        const { id, imageUploads = new List() } = this.props.product;
        if (imageUploads.size > 0) {
            return (
                <VideoCarousel
                    className='column-width'
                    width={800}
                    height={500}
                    images={imageUploads}
                    videoId={PRODUCT_VIDEOS[id]}
                />
            );
        }
        return null;
    };

    componentName = 'product-content-page';

    sendAnalyticEvents = () => {
        const { product } = this.props;
        // product might not exist on navigation from one product to another
        if (!product) {
            return;
        }
        const { id } = product;
        const primaryCategoryName = ProductUtils.getPrimaryCategoryName(
            product,
        );
        const primaryCategoryId = ProductUtils.getPrimaryCategoryId(product);
        Analytics.sendVariableToDataLayer({
            name: CUSTOM_DIMENSIONS_KEYS.PRIMARY_CATEGORY_NAME,
            value: primaryCategoryName,
        });
        Analytics.sendVariableToDataLayer({
            name: CUSTOM_DIMENSIONS_KEYS.PRIMARY_CATEGORY_ID,
            value: primaryCategoryId,
        });
        // Analytics Desktop Events # Experience Viewed
        Analytics.trackEvent({
            eventName: 'Experience Viewed',
            tourGroupID: id,
        });
    };

    setupExitIntent = () => {
        const productPropertiesAnalytics = ProductUtils.getProductPropertiesForAnalytics(
            this.props.product,
        );
        exitIntentDetector(
            false,
            Analytics.getExitIntentConfiguration({
                properties: productPropertiesAnalytics,
            }),
        );
    };

    render() {
        const {
            product,
            topReviews,
            currentCity,
            similarProductIds,
            lang,
            pathname,
            host,
        } = this.props;
        if (!product || !topReviews || !currentCity) {
            return <PageLoader />;
        }
        const {
            id,
            summary,
            shortSummary,
            highlights,
            faq,
            cancellation,
            adhoc,
            ticketDeliveryInfo: ticketInfo,
            inclusions,
            exclusions,
            additionalInfo,
            startLocation,
            listingPrice,
            reviewsDetails,
            name,
            city,
        } = product;

        const { longitude, latitude } = startLocation;

        const { reviewsCount, averageRating } = reviewsDetails;

        const { code } = city;

        const isInventoryAvailable = Boolean(listingPrice);

        const disableTranslate = this.shouldDisableTranslate();

        return (
            <div>
                <div className='product-page-wrapper product-page-content-wrapper no-header-margin'>
                    <div className='product-wrapper-top'>
                        <div className='product-wrapper'>
                            {this.getColumnWidthCarousel()}
                            <ProductOverview
                                lang={lang}
                                product={product}
                                disableTranslate={disableTranslate}
                            />
                            {shortSummary ? (
                                <HtmlSection
                                    id='short-summary-section'
                                    htmlContent={shortSummary}
                                    disableTranslate={disableTranslate}
                                />
                            ) : null}
                            {highlights ? (
                                <ReadMoreBox height={1000}>
                                    <HtmlSection
                                        heading={strings.PP_HEADING_HIGHLIGHTS}
                                        htmlContent={highlights}
                                        disableTranslate={disableTranslate}
                                    />
                                </ReadMoreBox>
                            ) : null}
                            {summary ? (
                                <Summary
                                    content={summary}
                                    disableTranslate={disableTranslate}
                                    sectionMaxHeights={350}
                                />
                            ) : null}
                            {inclusions || exclusions ? (
                                <div className='incl-excl-wrapper'>
                                    {inclusions ? (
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
                                    ) : null}
                                    {exclusions ? (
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
                                    ) : null}
                                </div>
                            ) : null}
                            {faq ? (
                                <ReadMoreBox height={350}>
                                    <HtmlSection
                                        htmlContent={faq}
                                        disableTranslate={disableTranslate}
                                    />
                                </ReadMoreBox>
                            ) : null}
                            {cancellation ? (
                                <ReadMoreBox height={1000}>
                                    <HtmlSection
                                        htmlContent={cancellation}
                                        disableTranslate={disableTranslate}
                                    />
                                </ReadMoreBox>
                            ) : null}
                            {topReviews.size > 0 ? (
                                <ReviewSection
                                    product={product}
                                    lang={lang}
                                    userReviews={this.userReviews}
                                    averageRating={averageRating}
                                    showCount={3}
                                    collapsed={true}
                                    totalReviews={reviewsCount}
                                />
                            ) : null}
                            {ticketInfo ? (
                                <ReadMoreBox height={250}>
                                    <HtmlSection
                                        heading={strings.PP_HEADING_MY_TICKETS}
                                        htmlContent={ticketInfo}
                                        disableTranslate={disableTranslate}
                                    />
                                </ReadMoreBox>
                            ) : null}
                            {this.address ? (
                                <ReadMoreBox height={3000}>
                                    <div className='map-section-wrapper'>
                                        <div className='sub-header'>
                                            <Lspan>
                                                {strings.PP_HEADING_WHERE}
                                            </Lspan>
                                        </div>
                                        <p
                                            className={`product-address ${
                                                disableTranslate
                                                    ? 'notranslate'
                                                    : ''
                                                }`}
                                        >
                                            {this.address}
                                        </p>
                                        {latitude ? (
                                            <div
                                                className='view-in-maps-wrapper'
                                                onClick={() => {
                                                    window.open(
                                                        `https://www.google.com/maps/place/${latitude}+${longitude}/@${latitude},${longitude},12z`,
                                                    );
                                                }}
                                            >
                                                <div className='maps-icon-svg'>
                                                    <EmbedSvg
                                                        path={
                                                            this.productPageSvg
                                                        }
                                                        symbolID='maps-icon'
                                                    />
                                                </div>
                                                <Lspan>
                                                    {strings.PP_LABEL_VIEW_GMAP}
                                                </Lspan>
                                            </div>
                                        ) : null}
                                        {latitude ? (
                                            <div className='map-section'>
                                                <LazyGMap
                                                    lat={latitude}
                                                    lng={longitude}
                                                    width='100%'
                                                    height='30em'
                                                    zoom={14}
                                                    loadingMessage={
                                                        'Loading map ...'
                                                    }
                                                    options={{
                                                        scrollwheel: false,
                                                    }}
                                                />
                                            </div>
                                        ) : null}
                                    </div>
                                </ReadMoreBox>
                            ) : null}
                            {additionalInfo ? (
                                <ReadMoreBox height={200}>
                                    <HtmlSection
                                        heading={strings.PP_HEADING_ADD_INFO}
                                        htmlContent={additionalInfo}
                                        disableTranslate={disableTranslate}
                                    />
                                </ReadMoreBox>
                            ) : null}
                            {adhoc ? (
                                <ReadMoreBox height={200}>
                                    <HtmlSection
                                        htmlContent={adhoc}
                                        disableTranslate={disableTranslate}
                                    />
                                </ReadMoreBox>
                            ) : null}
                            <MissingAnyInfo product={product} />
                        </div>
                        <Sticky>
                            <div className='product-wrapper-right'>
                                <BookButtonCard product={product} host={host} id={id} />
                                {isInventoryAvailable ? (
                                    ''
                                ) : (
                                    <SideBarAlert
                                        tourId={id}
                                        imageSvgSymbol='emailBox'
                                        alertHeader={
                                            INVENTORY_ALERT.ALERT_HEADER
                                        }
                                        alertContent={
                                            INVENTORY_ALERT.ALERT_CONTENT
                                        }
                                        buttonText={INVENTORY_ALERT.BUTTON_TEXT}
                                        buttonColor={
                                            INVENTORY_ALERT.BUTTON_COLOR
                                        }
                                        sendAlertData={sendAlertData}
                                        alertType={
                                            ALERT_TYPE.INVENTORY_NOT_AVAILABLE_ALERT
                                        }
                                        currentCityCode={code}
                                    />
                                )}
                                {/* <SupportCard currentCity={this.props.currentCity} /> */}
                                <HeadoutPitch host={host} />
                            </div>
                        </Sticky>
                    </div>
                    {similarProductIds.size ? (
                        <div className='similar-products-container'>
                            <div className='similar-product-list-wrapper'>
                                <FeedSectionHeader
                                    title={strings.formatString(
                                        strings.PP_HEADING_SIMILAR_PROD,
                                        name,
                                    )}
                                />
                                <ProductCardList
                                    productIds={similarProductIds}
                                    showCityName={false}
                                    listNameInAnalytics='Similar Products'
                                    elementsToShow={3}
                                    elementsToSlide={2}
                                    lang={lang}
                                />
                            </div>
                        </div>
                    ) : null}
                </div>
                <WishlistModal />
                {product && currentCity ? (
                    <ProductAnalytics
                        product={product}
                        currentCity={currentCity}
                    />
                ) : null}
            </div>
        );
    }
}

// const asDesktopProductPage = asDesktopServerPage(serverFunctions);
// const makeDesktopProductPage = comp =>
//     asDesktopProductPage(connectProductPage(comp));

const ProductPage = connectProductPage(ProductPageElements);

export default withCookies(ProductPage);
