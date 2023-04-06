import React from 'react';
import Link from 'next/link';
import { withRouter } from 'next/router';

import withCookies from 'HOC/withCookies';

import Heading from 'Components/common/heading';
import HeadoutReviewSection from 'Components/common/headoutReviewsSection';
import LH2 from 'Components/common/localizedTags/localizedHeading2';
import ReasonsWhySection from 'Components/common/reasonsWhy';
import CityCardList from 'Components/mobile/cityCardList';
import RevampedProductCardGrid from 'Components/mobile/revampedProductCardGrid';

import HelmetUtilities from 'Utils/helmetUtils';

import { strings } from 'Constants/strings';

import ReferralPageBase, { connectReferralPage } from '../common/referralPage';

import ReferralBanner from './referralBanner';

class ReferralElements extends ReferralPageBase {
	getProductList = () => (
		<RevampedProductCardGrid
			// @ts-expect-error TS(2769): No overload matches this call.
			productIds={(this.props as any).productIds}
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
			credit,
			primaryBannerImgUrl,
			secondaryBannerImgUrl,
			appDownloadLink,
			isCashback,
		} = this.getRenderVariables();
		return (
			<div className='referral-wrapper'>
				<HelmetUtilities {...(this.props as any).helmetFunctions} />
				<ReferralBanner
					type='primary'
					credit={credit}
					showLoginButtons={true}
					appDownloadLink={appDownloadLink}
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
						// @ts-expect-error
						heading={strings.GMHS_WHY_HEADOUT}
						className='referral-header'
					/>
					<ReasonsWhySection mobile={true} />
				</div>
				<ReferralBanner
					type='secondary'
					credit={credit}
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

const createReferralPage = (comp: any) => connectReferralPage(comp);

const ReferralPage = createReferralPage(ReferralElements);

// @ts-expect-error TS(2345): Argument of type 'typeof (Anonymous class)' is not... Remove this comment to see the full error message
export default withRouter(withCookies(ReferralPage));
