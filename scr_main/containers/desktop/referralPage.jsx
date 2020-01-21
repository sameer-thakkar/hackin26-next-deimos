import React from 'react';
import { withCookies } from 'react-cookie';
import asDesktopServerPage from 'Server/desktop/asDesktopServerPage';
import ReferralPageBase, {
	connectReferralPage,
	serverFunctions,
} from '../common/referralPage';
import FeedSectionHeader from 'Components/core/common/feedSectionHeader';
import ViewAllLink from 'Components/desktop/viewAllLink';
import ReferralBanner from './referralBanner';
import HeadoutDescription from 'Components/common/headoutDescription';
import HeadoutReviewSection from 'Components/common/headoutReviewsSection';
import ReasonsWhySection from 'Components/common/reasonsWhy';
import CityCircleListSection from 'Components/desktop/cityCircleListSection';
import ProductCardList from 'Components/common/productCardList';

class ReferralElements extends ReferralPageBase {
	getCitiesAsArray() {
		const { citiesMap } = this.props;
		return citiesMap.toArray();
	}

	getProductList = () => {
		const { productIds } = this.props;
		if (productIds) {
			return (
				<ProductCardList
					productIds={productIds}
					showCityName
					className='experiences-products'
					listNameInAnalytics='Headout Picks'
				/>
			);
		}
		return '';
	};

	componentName = 'referralPage';

	render() {
		const {
			firstName,
			referrerImage,
			credit,
			primaryBannerImgUrl,
			secondaryBannerImgUrl,
			appDownloadLink,
			isCashback,
		} = this.getRenderVariables();
		return (
			<div className='invite-wrapper'>
				<ReferralBanner
					align='center'
					user={firstName}
					credit={credit}
					isCashback={isCashback}
					imgUrl={primaryBannerImgUrl}
					showLoginButtons={true}
					onSuccessLogin={this.onSuccessLogin}
					componentName='primary-static-banner'
					trackClick={this.trackClick}
					appDownloadLink={appDownloadLink}
					personImage={referrerImage}
				/>
				<HeadoutDescription />
				<div className='core-column-container'>
					<FeedSectionHeader title='See what people are saying about us' />
					<HeadoutReviewSection />
				</div>
				<ReferralBanner
					align='left'
					credit={credit}
					imgUrl={secondaryBannerImgUrl}
					isCashback={isCashback}
					onSuccessLogin={this.onSuccessLogin}
					componentName='secondary-static-banner'
					trackClick={this.trackClick}
					showLoginButtons={true}
					appDownloadLink={appDownloadLink}
					personImage={referrerImage}
				/>
				<div className='core-column-container reasons-why-section-wrapper'>
					<FeedSectionHeader title='Still not convinced? Here are 3 reasons to give Headout a try' />
					<ReasonsWhySection />
					<hr className='core-section-divider' />
				</div>
				<div className='core-column-container get-inspired-section-wrapper'>
					<FeedSectionHeader title='Get inspired with these awesome Headout experiences'>
						<ViewAllLink to='/' />
					</FeedSectionHeader>
					<div className='margin-adjust' />
					<div className='products-wrapper'>
						{this.getProductList()}
					</div>
					<hr className='core-section-divider' />
				</div>
				<div className='core-column-container'>
					<FeedSectionHeader title='Find Headout in 14 cities'>
						<ViewAllLink to='/' />
					</FeedSectionHeader>
					<CityCircleListSection cities={this.getCitiesAsArray()} />
				</div>
			</div>
		);
	}
}

const asReferralServerPage = asDesktopServerPage(serverFunctions);
const createReferralPage = comp =>
	asReferralServerPage(connectReferralPage(comp));

const ReferralPage = createReferralPage(ReferralElements);

export default withCookies(ReferralPage);
