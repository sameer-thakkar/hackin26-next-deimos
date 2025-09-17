import { useState } from 'react';
import { useSelector } from 'react-redux';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/router';

import { Text } from '@headout/eevee';

import RoutesSection from 'Containers/common/hohoExperiencePage/routesSection';
import { Divider } from 'Containers/desktop/hopOnHopOff/components/Divider';

import Conditional from 'Components/common/conditional';
import { HtmlContent } from 'Components/common/htmlContent';
import { ContentSection } from 'Components/mobile/newSelectPage/details/components';
import {
	DetailsWrapper,
	Section,
} from 'Components/mobile/newSelectPage/details/style';

import { getPinnedReviewsTrackingContext } from 'Utils/analytics';
import { pickByKeys } from 'Utils/object';
import PlatformUtils from 'Utils/platformUtils';
import {
	getCancellationPolicyContent,
	getTicketValidityContent,
	isGuidedTourFlow,
	isSingleVariantProduct,
} from 'Utils/productUtils';
import {
	getPinnedReviewsConfig,
	getReviewsFromStore,
	getReviewsWithImageUrls,
} from 'Utils/reviewUtils';
import { getCurrentLanguageCode, getProduct } from 'Utils/stateUtils';

import { sectionList } from 'Constants/constants';
import { strings } from 'Constants/strings';

import { UserReviewCards } from '../hopOnHopOff/contentSections/reviewCards';
import RenderOneOf from '../renderOneOf';

const PinnedReviewsSection = dynamic(() =>
	import(
		/* webpackChunkName: 'PinnedReviewsSection' */ '@headout/espeon/components/ReviewsSection'
	).then(m => m.PinnedReviewsSection),
);

const ReviewSection = dynamic(
	() =>
		import(
			/* webpackChunkName: 'ReviewSection' */ 'Components/desktop/reviewSection'
		),
);

type TSelectPageDetailsSectionProps = {
	tgid: number;
	heroImageDimension?: {
		width: number;
		height: number;
	};
	imageDimensions?: {
		width: number;
		height: number;
	};
};

type TSectionLabels = {
	[K in (typeof sectionList)[number]]: string;
};

export const DetailsSection: React.FC<TSelectPageDetailsSectionProps> = ({
	tgid,
	heroImageDimension,
	imageDimensions,
}) => {
	const { query } = useRouter();

	const { product, pinnedReviews, lang, pinnedReviewsConfig } = useSelector(
		(state: any) => {
			const product = getProduct(state, tgid);
			return {
				product,
				pinnedReviews: getReviewsFromStore(
					state?.reviewStore,
					tgid,
					'pinned',
				),
				lang: getCurrentLanguageCode(state),
				pinnedReviewsConfig: getPinnedReviewsConfig(state, `${tgid}`),
			};
		},
	);

	const { reviewsDetails } = product;

	const { averageRating, reviewsCount, reviewCountries } = reviewsDetails;

	const { exposeLoadMore } = pinnedReviewsConfig ?? {};

	const {
		cancellationPolicyV2: cancellationPolicy,
		reschedulePolicy,
		ticketValidity,
		imageUploads,
	} = product;
	const isSingleVariant = isSingleVariantProduct(product);

	const labels: TSectionLabels = {
		inclusions: strings.PP_HEADING_INCLUSIONS,
		exclusions: strings.PP_HEADING_EXCLUSIONS,
		highlights: strings.PP_HEADING_HIGHLIGHTS,
		itinerary: strings.ITINERARY.TAB,
		ticketValidity: strings.VALIDITY.HEADING,
		cancellationPolicy: strings.CANCELLATION_POLICY_HEADING,
		operatingHours: strings.OPERATING_HOURS,
		faq: strings.HOHO.NEED_TO_KNOW,
		ticketDeliveryInfo: strings.PP_HEADING_MY_TICKETS,
		startLocation: strings.PP_HEADING_WHERE,
		additionalInfo: strings.PP_HEADING_ADD_INFO,
		needToKnow: strings.HOHO.NEED_TO_KNOW,
	};

	const cancellationPolicyContent = getCancellationPolicyContent({
		cancellationPolicy,
		reschedulePolicy,
		ticketValidity,
	});

	const [showReviewModal, setShowReviewModal] = useState(false);

	const isDesktop = PlatformUtils.isDesktop();

	return (
		<DetailsWrapper id='details-section-wrapper'>
			<RenderOneOf
				positionalConditions={[
					isDesktop && pinnedReviews?.length > 0,
					pinnedReviews?.length > 0,
				]}
			>
				<>
					<div
						id='Guest Stories'
						data-tab-name='Guest Stories'
						className='tab-detail-section'
					>
						<PinnedReviewsSection
							reviews={pinnedReviews || []}
							isMobile={false}
							strings={{
								...pickByKeys(strings, ['REVIEWS_SECTION']),
								REVIEW_CARD: {
									MODAL_TITLE:
										strings.REVIEWS_SECTION
											.REVIEW_CARD_MODAL_TITLE,
									VERIFIED_PARTNER_REVIEW:
										strings.REVIEWS_SECTION.VERIFIED_REVIEW,
									VERIFIED_BOOKING:
										strings.REVIEWS_SECTION.TRUST_VB_TAG,
									X_MORE: strings.PARTNER_INFO.X_MORE,
									READ_MORE: strings.READ_MORE,
									READ_LESS: strings.SEE_LESS,
									REVIEW_LOC: {
										VIEW_ORIGINAL:
											strings.REVIEW_LOC.VIEW_ORIGINAL,
										VIEW_ORIGINAL_NO_LANG:
											strings.REVIEW_LOC
												.VIEW_ORIGINAL_NO_LANG,
										TRANSLATE: strings.REVIEW_LOC.TRANSLATE,
										LANGUAGES: {
											EN: strings.REVIEW_LOC.LANGUAGES.EN,
											ES: strings.REVIEW_LOC.LANGUAGES.ES,
											FR: strings.REVIEW_LOC.LANGUAGES.FR,
											IT: strings.REVIEW_LOC.LANGUAGES.IT,
											DE: strings.REVIEW_LOC.LANGUAGES.DE,
											PT: strings.REVIEW_LOC.LANGUAGES.PT,
											NL: strings.REVIEW_LOC.LANGUAGES.NL,
										},
									},
								},
								formatString: strings.formatString,
							}}
							shouldFocusProductCardOnCTAClick={true}
							lang={lang}
							onCTAClick={() => {}}
							trackingContext={getPinnedReviewsTrackingContext({
								product,
								isSelectPage: true,
							})}
							rating={averageRating}
							ratingsCount={reviewsCount}
							{...(exposeLoadMore && {
								onSeeMoreClick: () => {
									setShowReviewModal(true);
								},
							})}
						/>
					</div>
					<Conditional if={showReviewModal}>
						<ReviewSection
							product={product}
							params={query}
							userReviews={getReviewsWithImageUrls(
								product?.topReviews,
							)}
							reviewCountries={reviewCountries}
							averageRating={averageRating}
							showCount={5}
							collapsed
							compactHeader
							totalReviews={reviewsCount}
							isPopupOpen={showReviewModal}
							handleModalClose={() => setShowReviewModal(false)}
							onlyShowPopup
						/>
					</Conditional>
				</>
				<UserReviewCards tgid={Number(tgid)} />
			</RenderOneOf>
			{sectionList
				.filter(
					sectionName =>
						isSingleVariant ||
						isGuidedTourFlow(product) ||
						(sectionName !== 'inclusions' &&
							sectionName !== 'exclusions'),
				)
				.map(sectionName => {
					if (sectionName === 'itinerary') {
						return <RoutesSection key={sectionName} />;
					}
					if (
						sectionName === 'ticketValidity' &&
						getTicketValidityContent({
							ticketValidity: product.ticketValidity,
						})
					) {
						return (
							<ContentSection
								key={sectionName}
								sectionName={sectionName}
								labels={labels}
								product={product}
								imageUploads={imageUploads}
								tgid={tgid}
								heroImageDimension={heroImageDimension}
								imageDimensions={imageDimensions}
							/>
						);
					}
					return (
						<Conditional
							key={sectionName}
							if={
								product?.[sectionName] &&
								typeof product?.[sectionName] === 'string'
							}
						>
							<ContentSection
								sectionName={sectionName}
								labels={labels}
								product={product}
								imageUploads={imageUploads}
								tgid={tgid}
								heroImageDimension={heroImageDimension}
								imageDimensions={imageDimensions}
							/>
						</Conditional>
					);
				})}

			<Conditional if={cancellationPolicyContent}>
				<Divider>
					<Section
						className='tab-detail-section'
						id='Cancellation Policy'
						data-tab-name={strings.CANCELLATION_POLICY_HEADING}
					>
						<Text
							textStyle={
								isDesktop ? 'heading.regular' : 'heading.small'
							}
							color='semantic.text.grey.2'
							marginBottom={isDesktop ? 'space.8' : 'space.4'}
						>
							{strings.CANCELLATION_POLICY_HEADING}
						</Text>
						<HtmlContent
							htmlContent={cancellationPolicyContent}
							disableTranslate
						/>
					</Section>
				</Divider>
			</Conditional>
		</DetailsWrapper>
	);
};
