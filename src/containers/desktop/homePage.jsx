/* Node Modules */
import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { List } from 'immutable';
import exitIntentDetector from 'ouibounce';
import styled from 'styled-components';

/* Components/Containers */
import withCookies from 'HOC/withCookies';
import CityCardList from 'Components/common/cityCardListV2';
import ProductCardList from 'Components/common/productCardList';
import FeedSectionHeader from 'Components/common/feedSectionHeader';
import ViewAllLink from 'Components/desktop/viewAllLink';
import DownloadSection from 'Components/desktop/downloadSection';
import UniversalSearchStrip from 'Components/common/universalSearchStrip';
import BannerCarousel from 'Components/desktop/bannerCarousel';
import WishlistModal from 'Components/desktop/wishlistModal';
import TopAttractionSection from 'Components/desktop/topAttractionSection';
import SafeBanner from 'Components/common/safeBanner';
import ThingsToDoSection from 'Components/desktop/thingsToDoSection';

/* Constants */
import {
	BANNERS_PLATFORM,
	GLOBAL_CITY_CODE,
	SAFETY_BANNERS_TYPE,
	SEARCH_LOCATION,
	SORT_TYPE,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

/* Utils */
import {
	mapDispatchToProps,
	mapStateToProps,
	mergeProps,
	sendHomePageViewEvent,
} from 'Utils/homePage';
import HelmetUtilities from 'Utils/helmetUtils';
import { getExitIntentConfiguration } from 'Utils/analytics';
import {
	getSafetyBannerDescription,
	getSafetyBannerHeading,
} from 'Utils/safetyLabelUtils';

/* Styled Components */
const SpaceBlock = styled.div`
	width: 100vw;
	height: 9.6em;
`;

class HomePage extends React.Component {
	static propTypes = {
		citiesMap: PropTypes.object,
		bannerImages: PropTypes.array,
		bannerImageClickUrls: PropTypes.array,
		trendingProductIds: PropTypes.instanceOf(List),
		bestSellerProductIds: PropTypes.instanceOf(List),
		onMountDispatch: PropTypes.func,
		onUpdateDispatch: PropTypes.func,
		inTransition: PropTypes.bool,
		user: PropTypes.object,
		cookies: PropTypes.object,
		host: PropTypes.string,
		handleSearchBarDropdown: PropTypes.func,
		countryCode: PropTypes.string,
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
			headoutPicksProductIds,
			cookies,
			location,
			helmetFunctions,
			setFetchNearbyCities,
			handleSearchBarDropdown,
			searchBarDropdownStatus,
			countryCode,
		} = this.props;
		const { query } = location;
		if (inTransition) {
			return null;
		}
		const { lang } = query;
		const safetyBannerDescription = getSafetyBannerDescription({
			countryCode,
			type: SAFETY_BANNERS_TYPE.CITY_PAGE,
		});
		const safetyBannerHeading = getSafetyBannerHeading(countryCode);
		return (
			<div className='feed-page-wrapper'>
				<HelmetUtilities {...helmetFunctions} />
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
					searchBarDropdownStatus={searchBarDropdownStatus}
					handleSearchBarDropdown={handleSearchBarDropdown}
				/>
				<div className='core-column-container'>
					<SafeBanner
						type={SAFETY_BANNERS_TYPE.CITY_PAGE}
						heading={safetyBannerHeading}
						description={safetyBannerDescription}
					/>
				</div>
				<div className='core-column-container'>
					<FeedSectionHeader title={strings.HOME_PAGE.CITIES_HEADING}>
						<ViewAllLink
							href={`${
								lang && lang !== 'en' ? `/[lang]` : ''
							}/cities`}
							to={`${
								lang && lang !== 'en' ? `/${lang}` : ''
							}/cities`}
						/>
					</FeedSectionHeader>
					<CityCardList
						renderImagesInServer
						isHomePage
						paramLang={lang}
					/>
				</div>
				<div className='core-column-container'>
					<FeedSectionHeader
						title={strings.CTP_CFP_HEADOUT_PICKS.title}
					></FeedSectionHeader>
					<ProductCardList
						productIds={headoutPicksProductIds}
						showCityName
						className='home-page'
						listNameInAnalytics='Headout Picks'
					/>
				</div>
				<TopAttractionSection
					lang={lang}
					isGlobalHomePage
					cityCode={GLOBAL_CITY_CODE}
					isHomePage
				/>
				<ThingsToDoSection
					isGlobalHomePage
					cityCode={GLOBAL_CITY_CODE}
					lang={lang}
				/>
				<SpaceBlock />
				<DownloadSection />
				<WishlistModal />
			</div>
		);
	}
}

const connectPage = connect(mapStateToProps, mapDispatchToProps, mergeProps);

const createHomePage = comp => connectPage(comp);

export default createHomePage(withCookies(HomePage));
