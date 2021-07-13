import React from 'react';
import Link from 'next/link';
import { withRouter } from 'next/router';
import withCookies from 'HOC/withCookies';
import ReferralPageBase, { connectReferralPage } from '../common/referralPage';
import Heading from 'Components/common/heading';
import ProductCardGrid from 'Components/mobile/productCardGrid';
import CityCardList from 'Components/mobile/cityCardList';
import ReferralBanner from './referralBanner';
import ReasonsWhySection from 'Components/common/reasonsWhy';
import HeadoutReviewSection from 'Components/common/headoutReviewsSection';
import { strings } from 'Constants/strings';
import HelmetUtilities from 'Utils/helmetUtils';
import LH2 from 'Components/common/localizedTags/localizedHeading2';

class ReferralElements extends ReferralPageBase {
	getProductList = () => (
		<ProductCardGrid
			productIds={this.props.productIds}
			showCityName={false}
			showMoreText=''
			showShowMore={false}
		/>
	);

	componentName = 'referralPage';

	render() {
		const { citiesMap } = this.props;
		const {
			referrerImage,
			firstName,
			credit,
			primaryBannerImgUrl,
			secondaryBannerImgUrl,
			appDownloadLink,
			isCashback,
		} = this.getRenderVariables();
		return (
			<div className='referral-wrapper'>
				<HelmetUtilities {...this.props.helmetFunctions} />
				<ReferralBanner
					type='primary'
					credit={credit}
					showLoginButtons={true}
					appDownloadLink={appDownloadLink}
					user={firstName}
					imgUrl={primaryBannerImgUrl}
					componentName='primary-banner'
					trackClick={this.trackClick}
					isCashback={isCashback}
					onSuccessLogin={this.onSuccessLogin}
					personImage={referrerImage}
				/>
				<div className='referral-container review-section'>
					<Heading className='referral-header'>
						<LH2>
							{strings.REFERRAL_PAGE.HEADOUT_REVIEW.SECTION_TITLE}
						</LH2>
					</Heading>
					<HeadoutReviewSection />
					<hr className='core-section-divider' />
				</div>
				<div className='referral-container reasons-why-section-wrapper'>
					<Heading
						heading={strings.GMHS_WHY_HEADOUT}
						className='referral-header'
					/>
					<ReasonsWhySection mobile={true} />
				</div>
				<ReferralBanner
					type='secondary'
					credit={credit}
					user={firstName}
					showLoginButtons={true}
					isCashback={isCashback}
					appDownloadLink={appDownloadLink}
					imgUrl={secondaryBannerImgUrl}
					componentName='secondary-banner'
					trackClick={this.trackClick}
					onSuccessLogin={this.onSuccessLogin}
					personImage={referrerImage}
				/>
				<div className='get-inspired-section-wrapper'>
					<Heading className='referral-header'>
						<LH2>
							{
								strings.REFERRAL_PAGE.GET_INSPIRED_SECTION
									.TITLE_MOBILE
							}
						</LH2>
					</Heading>
					{this.getProductList()}
					<Link
						prefetch={false}
						className='view-all-button'
						href={'/cities'}
					>
						<a className='view-all-button'>
							{strings.CPEX_VIEW_ALL}
						</a>
					</Link>
					<hr className='core-section-divider' />
				</div>
				<div className='city-cards'>
					<Heading className='referral-header'>
						<LH2>
							{strings.REFERRAL_PAGE.CITY_CARDS_SECTION.TITLE}
						</LH2>
					</Heading>
					<CityCardList
						cities={citiesMap}
						className='city-card-list'
					/>
					<hr className='core-section-divider' />
				</div>
			</div>
		);
	}
}

const createReferralPage = comp => connectReferralPage(comp);

const ReferralPage = createReferralPage(ReferralElements);

export default withRouter(withCookies(ReferralPage));
