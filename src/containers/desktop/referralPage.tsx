import React from 'react';
import { withRouter } from 'next/router';

import withCookies from 'HOC/withCookies';

import FeedSectionHeader from 'Components/common/feedSectionHeader';
import HeadoutDescription from 'Components/common/headoutDescription';
import HeadoutReviewSection from 'Components/common/headoutReviewsSection';
import ProductCardList from 'Components/common/productCardList';
import ReasonsWhySection from 'Components/common/reasonsWhy';
import ViewAllLink from 'Components/desktop/viewAllLink';

import { createSanitisedIdentifer } from 'Utils/gen';
import HelmetUtilities from 'Utils/helmetUtils';

import { strings } from 'Constants/strings';

import ReferralPageBase, { connectReferralPage } from '../common/referralPage';

import ReferralBanner from './referralBanner';

class ReferralElements extends ReferralPageBase {
	getCitiesAsArray() {
		const { citiesMap } = this.props;
		return citiesMap;
	}

	getProductList = () => {
		// @ts-expect-error TS(2339): Property 'productIds' does not exist on type 'Read... Remove this comment to see the full error message
		const { productIds } = this.props;
		if (productIds) {
			return (
				<ProductCardList
					productIds={productIds}
					showCityName
					parentIdentifier={createSanitisedIdentifer(
						'strings.REFERRAL_PAGE.GET_INSPIRED_SECTION.TITLE',
					)}
				/>
			);
		}
		return '';
	};

	componentName = 'referralPage';

	render() {
		const {
			referrerImage,
			credit,
			primaryBannerImgUrl,
			secondaryBannerImgUrl,
			appDownloadLink,
			isCashback,
		} = this.getRenderVariables();
		return (
			<div className='invite-wrapper'>
				<HelmetUtilities {...(this.props as any).helmetFunctions} />
				<ReferralBanner
					align='center'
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
			</div>
		);
	}
}

const createReferralPage = (comp: any) => connectReferralPage(comp);

const ReferralPage = createReferralPage(ReferralElements);

// @ts-expect-error TS(2345): Argument of type 'typeof (Anonymous class)' is not... Remove this comment to see the full error message
export default withRouter(withCookies(ReferralPage));
