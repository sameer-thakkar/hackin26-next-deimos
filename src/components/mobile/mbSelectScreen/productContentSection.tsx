import {
	forwardRef,
	useCallback,
	useImperativeHandle,
	useMemo,
	useRef,
	useState,
} from 'react';
import styled from 'styled-components';

import AccordionContentSection from 'Components/common/accordionContentSection';
import Conditional from 'Components/common/conditional';
import MapSection from 'Components/common/mapSection';
import Summary from 'Components/common/summary';

import { trackEvent } from 'Utils/analytics';
import { getAccordionIndex, truncateNumber } from 'Utils/gen';
import {
	getAddressAsString,
	getCancellationPolicyContent,
	getTicketValidityContent,
} from 'Utils/productUtils';
import { getReviewsWithImageUrls } from 'Utils/reviewUtils';

import { ANALYTICS_PROPERTIES, PRODUCT_PAGE } from 'Constants/analytics';
import { strings } from 'Constants/strings';

import fonts from 'Static/typography/fonts';

import OperatingHoursTable from '../operatingHoursTable';
import ReviewSection from '../reviewSection';

interface ProductProps {
	product: any;
	lang: string;
	reviews: any[];
}

interface PoiData {
	id: string;
	operatingSchedules: any[];
}

const ProductWrapper = styled.div`
	border-radius: 1.2rem;
	padding: 2.4rem;
	display: flex;
	flex-direction: column;
	gap: 3.2rem;
	font-family: ${fonts.HALYARD.TEXT};
`;

export const ProductContentSection = forwardRef(
	({ product, lang, reviews }: ProductProps, ref) => {
		const {
			summary,
			highlights,
			faq,
			adhoc,
			ticketDeliveryInfo: ticketInfo,
			inclusions,
			exclusions,
			additionalInfo,
			reviewsDetails,
			topReviews,
			cancellationPolicyV2: cancellationPolicy,
			reschedulePolicy,
			ticketValidity,
			startLocation,
			poiInfo,
		} = product;

		const [showMoreReviewsClickCount, setShowMoreReviewsClickCount] =
			useState(0);

		const reviewRef = useRef<HTMLDivElement>(null);
		const address = getAddressAsString(product);
		const { longitude, latitude } = startLocation;
		const disableTranslate = product.language === lang.toUpperCase();

		const cancellationPolicyContent = useMemo(
			() =>
				getCancellationPolicyContent({
					cancellationPolicy,
					reschedulePolicy,
					ticketValidity,
				}),
			[cancellationPolicy, reschedulePolicy, ticketValidity],
		);

		const ticketValidityContent = useMemo(
			() =>
				getTicketValidityContent({
					ticketValidity,
				}),
			[ticketValidity],
		);

		const showOpSchedule = useMemo(
			() =>
				poiInfo?.some(
					(poiData: PoiData) => poiData.operatingSchedules.length > 0,
				),
			[poiInfo],
		);

		const topUserReviews = useMemo(
			() => getReviewsWithImageUrls(topReviews),
			[topReviews],
		);

		const kFormattedRatingsCount = truncateNumber(
			reviewsDetails.ratingsCount,
		);

		const trackShowMoreReviewsClicks = useCallback(() => {
			const clickCount = showMoreReviewsClickCount + 1;
			setShowMoreReviewsClickCount(clickCount);
			trackEvent({
				eventName: 'Show More Reviews Clicked',
				'Click Count': clickCount,
			});
		}, [showMoreReviewsClickCount]);

		const showReviewsOverlay = useCallback(() => {
			if (!product) {
				return null;
			}
			const { reviewsDetails } = product;
			const { reviewsCount, ratingsCount, averageRating, ratingsSplit } =
				reviewsDetails;

			const userReviews = getReviewsWithImageUrls(reviews);

			return (
				<ReviewSection
					userReviews={userReviews}
					averageRating={averageRating}
					collapsed={false}
					reviewsCount={reviewsCount}
					ratingsCount={ratingsCount}
					ratingsSplit={ratingsSplit}
					showSortOption={false}
					sortType={strings.MOST_RELEVANT}
					product={product}
					paginationStep={5}
					isOnSelectPage={true}
					trackShowMoreReviewsClicks={trackShowMoreReviewsClicks}
				/>
			);
		}, [product, reviews, trackShowMoreReviewsClicks]);

		const trackSectionViews = useCallback(
			(sectionName: string, expanded: boolean, target: EventTarget) => {
				const index = getAccordionIndex({
					target,
					selector: '.accordion-content',
				});
				if (index === -1) return;

				trackEvent({
					eventName: 'Content Tab Section Viewed',
					[ANALYTICS_PROPERTIES.SECTION]: sectionName,
					[ANALYTICS_PROPERTIES.EXPANDED]: expanded,
					[ANALYTICS_PROPERTIES.RANKING]: index + 1,
				});
			},
			[],
		);

		const scrollToReviews = useCallback(() => {
			if (!reviewRef.current) return;
			reviewRef.current.scrollIntoView({
				behavior: 'smooth',
				block: 'start',
				inline: 'nearest',
			});
		}, []);

		const trackSectionClick = useCallback(
			({
				accordionState: action,
				extractedHeading,
				target,
			}: {
				accordionState: boolean;
				extractedHeading: string;
				target: EventTarget;
			}) => {
				const index = getAccordionIndex({
					target,
					selector: '.accordion-content',
				});
				if (index === -1) return;
				trackEvent({
					eventName: 'Content Tab Section Clicked',
					[ANALYTICS_PROPERTIES.SECTION]: extractedHeading,
					[ANALYTICS_PROPERTIES.ACTION]: action ? 'Open' : 'Close',
					[ANALYTICS_PROPERTIES.RANKING]: index + 1,
				});
			},
			[],
		);

		useImperativeHandle(ref, () => ({
			scrollToReviews,
		}));

		const { showRatings } = reviewsDetails;
		return (
			<ProductWrapper>
				<Conditional if={highlights}>
					<AccordionContentSection
						size='md'
						heading={strings.PP_HEADING_HIGHLIGHTS}
						sectionLabel={PRODUCT_PAGE.PP_HEADING_HIGHLIGHTS}
						htmlContent={highlights}
						disableTranslate={disableTranslate}
						trackSectionViews={trackSectionViews}
						trackSectionClick={trackSectionClick}
						isAccordionPanelOpen
					/>
				</Conditional>
				<Conditional if={inclusions}>
					<AccordionContentSection
						size='md'
						heading={strings.PP_HEADING_INCLUSIONS}
						sectionLabel={PRODUCT_PAGE.PP_HEADING_INCLUSIONS}
						htmlContent={inclusions}
						disableTranslate={disableTranslate}
						trackSectionViews={trackSectionViews}
						trackSectionClick={trackSectionClick}
					/>
				</Conditional>
				<Conditional if={exclusions}>
					<AccordionContentSection
						size='md'
						heading={strings.PP_HEADING_EXCLUSIONS}
						sectionLabel={PRODUCT_PAGE.PP_HEADING_EXCLUSIONS}
						htmlContent={exclusions}
						disableTranslate={disableTranslate}
						trackSectionViews={trackSectionViews}
						trackSectionClick={trackSectionClick}
					/>
				</Conditional>
				<Conditional if={!highlights && summary}>
					<Summary
						content={summary}
						sectionLabel={PRODUCT_PAGE.PP_HEADING_SUMMARY}
						disableTranslate={disableTranslate}
						sectionMaxHeights={150}
						size='md'
						trackSectionViews={trackSectionViews}
						trackSectionClick={trackSectionClick}
					/>
				</Conditional>
				<Conditional if={cancellationPolicyContent}>
					<AccordionContentSection
						size='md'
						sectionLabel={
							PRODUCT_PAGE.PP_HEADING_CANCELLATION_POLICY
						}
						htmlContent={cancellationPolicyContent}
						disableTranslate={disableTranslate}
						trackSectionViews={trackSectionViews}
						trackSectionClick={trackSectionClick}
					/>
				</Conditional>
				<Conditional if={ticketValidityContent}>
					<AccordionContentSection
						size='md'
						sectionLabel={PRODUCT_PAGE.PP_HEADING_TICKET_VALIDITY}
						// @ts-expect-error TS(2322): Type 'string | null' is not assignable to type 'st... Remove this comment to see the full error message
						htmlContent={ticketValidityContent}
						disableTranslate={disableTranslate}
						trackSectionViews={trackSectionViews}
						trackSectionClick={trackSectionClick}
					/>
				</Conditional>
				<Conditional if={highlights && summary}>
					<Summary
						sectionLabel={PRODUCT_PAGE.PP_HEADING_SUMMARY}
						content={summary}
						disableTranslate={disableTranslate}
						sectionMaxHeights={150}
						size='md'
						trackSectionViews={trackSectionViews}
						trackSectionClick={trackSectionClick}
					/>
				</Conditional>
				<Conditional if={showOpSchedule}>
					<AccordionContentSection
						size='md'
						sectionLabel={PRODUCT_PAGE.PP_OPERATING_HOURS}
						heading={strings.OPERATING_HOURS}
						disableTranslate={disableTranslate}
						trackSectionViews={trackSectionViews}
						trackSectionClick={trackSectionClick}
					>
						{poiInfo?.map((poiData: any, index: number) => (
							<OperatingHoursTable
								data={poiData}
								key={poiData.id + index}
								lang={lang}
							/>
						))}
					</AccordionContentSection>
				</Conditional>
				<Conditional if={faq}>
					<AccordionContentSection
						size='md'
						sectionLabel={PRODUCT_PAGE.PP_HEADING_FAQ}
						htmlContent={faq}
						disableTranslate={disableTranslate}
						trackSectionViews={trackSectionViews}
						trackSectionClick={trackSectionClick}
					/>
				</Conditional>
				<Conditional if={ticketInfo}>
					<AccordionContentSection
						size='md'
						heading={strings.PP_HEADING_MY_TICKETS}
						sectionLabel={PRODUCT_PAGE.PP_HEADING_MY_TICKETS}
						htmlContent={ticketInfo}
						disableTranslate={disableTranslate}
						trackSectionViews={trackSectionViews}
						trackSectionClick={trackSectionClick}
					/>
				</Conditional>
				<Conditional
					if={
						showRatings &&
						topUserReviews &&
						topUserReviews.length > 0
					}
				>
					<div ref={reviewRef}>
						<AccordionContentSection
							heading={
								strings.PPRS_RATINGS_AND_REVIEWS +
								` (${kFormattedRatingsCount})`
							}
							size='md'
							trackSectionViews={trackSectionViews}
							trackSectionClick={trackSectionClick}
							sectionLabel={PRODUCT_PAGE.PPRS_RATINGS_AND_REVIEWS}
							isAccordionPanelOpen
						>
							{showReviewsOverlay()}
						</AccordionContentSection>
					</div>
				</Conditional>

				<Conditional if={address}>
					<AccordionContentSection
						size='md'
						heading={strings.PP_HEADING_WHERE}
						sectionLabel={PRODUCT_PAGE.PP_HEADING_WHERE}
						trackSectionViews={trackSectionViews}
						trackSectionClick={trackSectionClick}
					>
						{/* @ts-expect-error TS(2741): Property 'onAddressClick' is missing in type '{ ad... Remove this comment to see the full error message */}
						<MapSection
							address={address}
							showMap={false}
							disableTranslate={disableTranslate}
							latitude={latitude}
							longitude={longitude}
						/>
					</AccordionContentSection>
				</Conditional>

				<Conditional if={additionalInfo}>
					<AccordionContentSection
						size='md'
						heading={strings.PP_HEADING_ADD_INFO}
						sectionLabel={PRODUCT_PAGE.PP_HEADING_ADD_INFO}
						htmlContent={additionalInfo}
						disableTranslate={disableTranslate}
						trackSectionViews={trackSectionViews}
						trackSectionClick={trackSectionClick}
					/>
				</Conditional>

				<Conditional if={adhoc}>
					<AccordionContentSection
						size='md'
						htmlContent={adhoc}
						disableTranslate={disableTranslate}
						trackSectionViews={trackSectionViews}
						trackSectionClick={trackSectionClick}
					/>
				</Conditional>
			</ProductWrapper>
		);
	},
);

ProductContentSection.displayName = 'ProductContentSection';
