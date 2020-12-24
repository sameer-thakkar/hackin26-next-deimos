import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { List } from 'immutable';
import exitIntentDetector from 'ouibounce';
import withCookies from 'HOC/withCookies';
import CityCardList from 'Components/common/cityCardListV2';
import CategoryCardList from 'Components/common/categoryCardList';
import ProductCardList from 'Components/common/productCardList';
import FeedSectionHeader from 'Components/common/feedSectionHeader';
import ViewAllLink from 'Components/desktop/viewAllLink';
import DownloadSection from 'Components/desktop/downloadSection';
import UniversalSearchStrip from 'Components/common/universalSearchStrip';
import BannerCarousel from 'Components/desktop/bannerCarousel';
import {
	BANNERS_PLATFORM,
	SAFETY_BANNERS_TYPE,
	SEARCH_LOCATION,
	SORT_TYPE,
} from 'Constants/constants';
import WishlistModal from 'Components/desktop/wishlistModal';
import { strings } from 'Constants/strings';
import {
	mapDispatchToProps,
	mapStateToProps,
	mergeProps,
	sendHomePageViewEvent,
} from 'Utils/homePage';
import HelmetUtilities from 'Utils/helmetUtils';
import EmergencyBanner from 'Components/common/emergencyBanner';
import SafeBanner from 'Components/common/safeBanner';
import { getExitIntentConfiguration } from 'Utils/analytics';

class HomePage extends React.Component {
	static propTypes = {
		citiesMap: PropTypes.object.isRequired,
		categoryIds: PropTypes.instanceOf(List).isRequired,
		bannerImages: PropTypes.array,
		bannerImageClickUrls: PropTypes.array,
		trendingProductIds: PropTypes.instanceOf(List).isRequired,
		bestSellerProductIds: PropTypes.instanceOf(List).isRequired,
		onMountDispatch: PropTypes.func.isRequired,
		onUpdateDispatch: PropTypes.func.isRequired,
		inTransition: PropTypes.bool,
		user: PropTypes.object,
		cookies: PropTypes.object.isRequired,
		host: PropTypes.string.isRequired,
	};

	componentDidMount() {
		this.props.onMountDispatch();
		sendHomePageViewEvent();
		exitIntentDetector(false, getExitIntentConfiguration({}));
	}

	componentDidUpdate() {
		this.props.onUpdateDispatch();
	}

	render() {
		const {
			host,
			inTransition,
			bestSellerProductIds,
			categoryIds,
			cookies,
			location,
			helmetFunctions,
			setFetchNearbyCities,
			onHideEmergencyBanner,
			showEmergencyBanner,
		} = this.props;
		const { query } = location;
		if (inTransition) {
			return null;
		}
		const { lang } = query;
		return (
			<div className='feed-page-wrapper'>
				<HelmetUtilities {...helmetFunctions} />
				<EmergencyBanner
					isGlobalHomePage={true}
					onHideEmergencyBanner={onHideEmergencyBanner}
					showEmergencyBanner={showEmergencyBanner}
				/>
				<BannerCarousel
					bannerParams={`platform=${BANNERS_PLATFORM.DESKTOP}`}
				/>
				<UniversalSearchStrip
					cookies={cookies}
					host={host}
					searchLocation={SEARCH_LOCATION.MID}
					location={location}
					query={query}
					lang={lang}
					setFetchNearbyCities={setFetchNearbyCities}
				/>
				<div className='core-column-container'>
					<SafeBanner
						type={SAFETY_BANNERS_TYPE.CITY_PAGE}
						heading={strings.SAFE_EXPERIENCE.HEADING}
						description={
							strings.SAFE_EXPERIENCE.GENERAL_DESCRIPTION
						}
					/>
				</div>
				<div className='core-column-container'>
					<FeedSectionHeader
						title={strings.CITY_DROPDOWN.CAROUSEL_HEADING}
					>
						<ViewAllLink
							href={`${
								lang && lang !== 'en' ? `/[lang]` : ''
							}/cities`}
							to={`${
								lang && lang !== 'en' ? `/${lang}` : ''
							}/cities`}
						/>
					</FeedSectionHeader>

					<CityCardList renderImagesInServer={true} />
				</div>
				<div className='core-column-container'>
					<FeedSectionHeader
						title={strings.CTP_CFP_HEADOUT_PICKS.title}
					>
						<ViewAllLink
							href={`${
								lang && lang !== 'en' ? `/${lang}` : ''
							}/tours/[city]?sort-type=${SORT_TYPE.POPULARITY}`}
							to={`${
								lang && lang !== 'en' ? `/${lang}` : ''
							}/tours/new-york?sort-type=${SORT_TYPE.POPULARITY}`}
						/>
					</FeedSectionHeader>
					<ProductCardList
						productIds={bestSellerProductIds}
						showCityName
						className='home-page'
						listNameInAnalytics='Headout Picks'
					/>
				</div>
				<div className='core-column-container'>
					<FeedSectionHeader title={strings.CFP_OUR_COLLECTIONS} />
					<CategoryCardList
						categoryIds={categoryIds}
						limit={16}
						className='category-card-list'
						categoryClickTarget='_blank'
					/>
				</div>
				<DownloadSection />
				<WishlistModal />
			</div>
		);
	}
}

const connectPage = connect(mapStateToProps, mapDispatchToProps, mergeProps);

const createHomePage = comp => connectPage(comp);

export default createHomePage(withCookies(HomePage));
