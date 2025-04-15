import React from 'react';
import Link from 'next/link';
import Router from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import withCookies from 'HOC/withCookies';

import HeadoutPitch from 'Containers/common/headoutPitch';
import ReviewsPageBase, {
	connectReviewsPage,
} from 'Containers/common/reviewsPage';

import { BrandLoader } from 'Components/common/brandLoader';
import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import BookButtonCard from 'Components/desktop/bookButtonCard';
import ReviewSection from 'Components/desktop/reviewSection';
import SideBarAlert from 'Components/desktop/sideBarAlert';

import { LeftArrowSvg } from 'Assets/svg/product';

import HelmetUtilities from 'Utils/helmetUtils';
import { getURLSlugForEntity } from 'Utils/productUtils';
import { getReviewsWithImageUrls } from 'Utils/reviewUtils';
import { sendAlertData } from 'Utils/subscriptionUtils';

import { ALERT_TYPE, REWRITE_NORMALISED_HREF_MAP } from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';

const ReviewsPageWrapper = styled.div`
	width: 75rem;
	margin: 2rem auto;
	font-family: ${fonts.HALYARD.TEXT};
`;

const ReviewsWrapperTop = styled.div`
	display: flex;
	justify-content: space-between;
`;

const ReviewsWrapper = styled.div`
	margin-right: 2.25rem;
	flex-grow: 1;
`;

const ProductNav = styled.div`
	display: flex;
	align-items: flex-start;
	padding-bottom: 0.75rem;
	margin-bottom: 1rem;
	border-bottom: 1px solid ${colors.GREY.E2};

	a {
		margin-right: 0.6875rem;
		margin-top: 0.25rem;
		padding: 0.625rem;
		border-radius: 100%;
		border: 1px solid ${colors.GREY.C4};

		svg {
			height: 1.25rem;
			width: 1.25rem;
		}
	}

	h1 {
		font-family: ${fonts.HALYARD.DISPLAY};
		font-weight: ${fonts.FONT_WEIGHT.MEDIUM};
		font-size: 1.875rem;
		letter-spacing: 0.025rem;
	}
`;

const StickyWrapper = styled.div`
	position: sticky;
	top: 9.375rem;
	width: 17.6875rem;
`;

const BookingCardColumn = styled.div`
	width: 17.6875rem;
`;

class ReviewsPageElements extends ReviewsPageBase {
	state = {
		isCalendarOpen: false,
		isButtonLoading: false,
	};

	userReviews = getReviewsWithImageUrls(this.props.reviews);

	showDateSelector = () => {
		this.setState({ isCalendarOpen: !this.state.isCalendarOpen });
	};

	setIsButtonLoading = (state: boolean) => {
		this.setState({ isButtonLoading: state });
	};

	render() {
		const {
			product,
			reviews,
			params,
			host,
			// @ts-expect-error TS(2339): Property 'helmetFunctions' does not exist on type ... Remove this comment to see the full error message
			helmetFunctions,
			// @ts-expect-error TS(2339): Property 'cookies' does not exist on type 'Readonl... Remove this comment to see the full error message
			cookies,
			user,
		} = this.props;
		const { isCalendarOpen, isButtonLoading } = this.state;

		if (!product || !reviews) {
			return <BrandLoader isLoading />;
		}

		const { id, name, listingPrice, city, reviewsDetails } = product;
		const { code } = city;
		const isInventoryAvailable = Boolean(listingPrice);
		const productLink = getURLSlugForEntity({
			product,
			paramLang: params.lang,
			relative: true,
		});
		const redirectScrollToVariantSection = (productLink: any) =>
			Router.replace(
				REWRITE_NORMALISED_HREF_MAP.EXPERIENCE_PAGE,
				`${productLink}?variantId=UNSELECTED`,
			);

		return (
			<>
				<HelmetUtilities {...helmetFunctions} />
				<ReviewsPageWrapper>
					<ReviewsWrapperTop>
						<ReviewsWrapper>
							<ProductNav>
								<Link
									className='product-link'
									// @ts-expect-error TS(2322): Type 'string | null' is not assignable to type 'Ur... Remove this comment to see the full error message
									href={productLink}
								>
									<LeftArrowSvg />
								</Link>
								<LSpan>
									<h1>{name}</h1>
								</LSpan>
							</ProductNav>

							{this.userReviews && this.userReviews.length > 0 ? (
								<ReviewSection
									params={params}
									userReviews={this.userReviews}
									showCount={20}
									product={product}
									showSortOption={true}
									reviewCountries={
										reviewsDetails.reviewCountries
									}
									compactHeader
									showPopup={false}
								/>
							) : null}
						</ReviewsWrapper>
						<BookingCardColumn>
							<StickyWrapper>
								<Conditional if={listingPrice}>
									<BookButtonCard
										// @ts-expect-error TS(2322): Type '{ cookies: any; product: any; host: string |... Remove this comment to see the full error message
										cookies={cookies}
										product={product}
										host={host}
										isButtonLoading={isButtonLoading}
										setIsButtonLoading={
											this.setIsButtonLoading
										}
										scrollToVariantSection={() =>
											redirectScrollToVariantSection(
												productLink,
											)
										}
										isCalendarOpen={isCalendarOpen}
										showDateSelector={this.showDateSelector}
									/>
								</Conditional>

								{isInventoryAvailable ? (
									''
								) : (
									<SideBarAlert
										tourId={id}
										imageSvgSymbol='emailBox'
										alertHeader={
											strings.INVENTORY_ALERT.ALERT_HEADER
										}
										alertContent={
											strings.INVENTORY_ALERT
												.ALERT_CONTENT
										}
										buttonText={
											strings.INVENTORY_ALERT.BUTTON_TEXT
										}
										buttonColor={colors.PINK}
										sendAlertData={sendAlertData}
										alertType={
											ALERT_TYPE.INVENTORY_NOT_AVAILABLE_ALERT
										}
										currentCityCode={code}
										user={user}
									/>
								)}
								<HeadoutPitch />
							</StickyWrapper>
						</BookingCardColumn>
					</ReviewsWrapperTop>
				</ReviewsPageWrapper>
			</>
		);
	}
}

const makeDesktopReviewsPage = (comp: any) =>
	withCookies(connectReviewsPage(comp));

const ReviewsPage = makeDesktopReviewsPage(ReviewsPageElements);

export default ReviewsPage;
