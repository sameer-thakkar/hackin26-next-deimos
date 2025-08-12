import { useState } from 'react';
import { useSelector } from 'react-redux';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/router';

import { Divider } from 'Containers/desktop/hopOnHopOff/components/Divider';

import Conditional from 'Components/common/conditional';
import { HtmlContent } from 'Components/common/htmlContent';
import { ContentSection } from 'Components/mobile/newSelectPage/details/components';
import {
	DetailsWrapper,
	Section,
	SectionHeader,
} from 'Components/mobile/newSelectPage/details/style';

import { getPinnedReviewsTrackingContext } from 'Utils/analytics';
import { pickByKeys } from 'Utils/object';
import PlatformUtils from 'Utils/platformUtils';
import { getCancellationPolicyContent } from 'Utils/productUtils';
import {
	getPinnedReviewsConfig,
	getReviewsFromStore,
	getReviewsWithImageUrls,
} from 'Utils/reviewUtils';
import { getCurrentLanguageCode, getProduct } from 'Utils/stateUtils';

import { sectionList } from 'Constants/constants';
import { strings } from 'Constants/strings';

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
	showHoHoExperimentV2?: boolean;
	showHopOnHopOffRevampExperiment?: boolean;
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

export const NewSelectPageDetailsSection: React.FC<
	TSelectPageDetailsSectionProps
> = ({
	tgid,
	showHoHoExperimentV2,
	showHopOnHopOffRevampExperiment,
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

	const labels: TSectionLabels = {
		highlights: strings.PP_HEADING_HIGHLIGHTS,
		ticketValidity: strings.VALIDITY.HEADING,
		cancellationPolicy: strings.CANCELLATION_POLICY_HEADING,
		operatingHours: strings.OPERATING_HOURS,
		faq: strings.HOHO.NEED_TO_KNOW,
		ticketDeliveryInfo: strings.MEETING_POINT,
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

	return (
		<DetailsWrapper id='details-section-wrapper'>
			<Conditional if={PlatformUtils.isDesktop()}>
				<PinnedReviewsSection
					reviews={pinnedReviews || []}
					isMobile={false}
					strings={{
						...pickByKeys(strings, [
							'REVIEWS_SECTION',
							'REVIEW_LOC',
							'ALL_PHOTOS',
						]),
						...{
							X_MORE: strings.ITINERARY.MORE,
							READ_MORE: strings.READ_MORE,
						},
						formatString: strings.formatString,
					}}
					shouldFocusProductCardOnCTAClick={true}
					lang={lang}
					onCTAClick={() => {}}
					trackingContext={getPinnedReviewsTrackingContext(product)}
					rating={averageRating}
					ratingsCount={reviewsCount}
					{...(exposeLoadMore && {
						onSeeMoreClick: () => {
							setShowReviewModal(true);
						},
					})}
				/>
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
			</Conditional>
			{sectionList.map(sectionName => {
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
							showHoHoExperimentV2={showHoHoExperimentV2}
							labels={labels}
							product={product}
							showHopOnHopOffRevampExperiment={
								showHopOnHopOffRevampExperiment
							}
							imageUploads={imageUploads}
							tgid={tgid}
							heroImageDimension={heroImageDimension}
							imageDimensions={imageDimensions}
						/>
					</Conditional>
				);
			})}

			<Conditional if={cancellationPolicyContent}>
				<Divider showDivider={showHopOnHopOffRevampExperiment}>
					<Section
						className='tab-detail-section'
						id='Cancellation Policy'
						data-tab-name={strings.CANCELLATION_POLICY_HEADING}
					>
						<SectionHeader
							$showHoHoExperimentV2={showHoHoExperimentV2}
						>
							{strings.CANCELLATION_POLICY_HEADING}
						</SectionHeader>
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
