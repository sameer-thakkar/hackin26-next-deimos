import React from 'react';
import withCookies from 'HOC/withCookies';
import { withRouter } from 'next/router';
import ReferralPageBase, { connectReferralPage } from '../common/referralPage';
import FeedSectionHeader from 'Components/common/feedSectionHeader';
import ViewAllLink from 'Components/desktop/viewAllLink';
import ReferralBanner from './referralBanner';
import HeadoutDescription from 'Components/common/headoutDescription';
import HeadoutReviewSection from 'Components/common/headoutReviewsSection';
import ReasonsWhySection from 'Components/common/reasonsWhy';
import CityCircleListSection from 'Components/desktop/cityCircleListSection';
import ProductCardList from 'Components/common/productCardList';
import { strings } from 'Constants/strings';
import HelmetUtilities from 'Utils/helmetUtils';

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
				<HelmetUtilities {...this.props.helmetFunctions} />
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
					<FeedSectionHeader
						title={
							strings.REFERRAL_PAGE.HEADOUT_REVIEW.SECTION_TITLE
						}
					/>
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
					<FeedSectionHeader
						title={strings.REFERRAL_PAGE.REASONS_WHY.SECTION_TITLE}
					/>
					<ReasonsWhySection />
					<hr className='core-section-divider' />
				</div>
				<div className='core-column-container get-inspired-section-wrapper'>
					<FeedSectionHeader
						title={strings.REFERRAL_PAGE.GET_INSPIRED_SECTION.TITLE}
					>
						<ViewAllLink to='/' href={'/'} />
					</FeedSectionHeader>
					<div className='margin-adjust' />
					<div className='products-wrapper'>
						{this.getProductList()}
					</div>
					<hr className='core-section-divider' />
				</div>
				<div className='core-column-container'>
					<FeedSectionHeader
						title={strings.REFERRAL_PAGE.CITY_CARDS_SECTION.TITLE}
					>
						<ViewAllLink to='/' href={'/'} />
					</FeedSectionHeader>
					<CityCircleListSection cities={this.getCitiesAsArray()} />
				</div>
			</div>
		);
	}
}

const createReferralPage = comp => connectReferralPage(comp);

const ReferralPage = createReferralPage(ReferralElements);

export default withRouter(withCookies(ReferralPage));
