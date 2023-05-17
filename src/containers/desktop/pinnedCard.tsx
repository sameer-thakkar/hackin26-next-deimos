// @ts-nocheck

import { useEffect, useRef, useState } from 'react';
import { connect } from 'react-redux';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { withRouter } from 'next/router';
import styled from 'styled-components';

import { getFontDetailsByLabel } from '@headout/aer';

import {
	ProductName,
	ProductNameWrapper,
	ProductTitleRatingsWrapper,
} from 'Containers/desktop/productPage';

import Alert from 'Components/common/alert';
import Conditional from 'Components/common/conditional';
import DangerousHTML from 'Components/common/dangerousHTML';
import HtmlSection from 'Components/common/htmlSection';
import L1Booster from 'Components/common/l1Booster';
import LH3 from 'Components/common/localizedTags/localizedHeading3';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import PriceBlock from 'Components/common/priceBlock';
import {
	PriceContainer,
	ProductRatingContainer,
	Ratings,
	Reviews,
} from 'Components/common/productCardComponent';

import { ChevronRightSvgNew, StarSvg } from 'Assets/svg/feedPage';

import useABTesting from 'Hooks/useABTesting';
import {
	getExperiencePageEventCommonProperties,
	trackEvent,
} from 'Utils/analytics';
import { getABTestingVariantBySandboxId } from 'Utils/experiments/experimentUtils';
import { getAccordionIndex, truncateNumber } from 'Utils/gen';
import { sanitiseURLProtocol } from 'Utils/imageUtils';
import {
	getCancellationPolicyContent,
	getDescriptorList,
	getProductCardClickUrl,
	getProductCashback,
	getSuffixNameFromTag,
} from 'Utils/productUtils';
import {
	getCity,
	getHost,
	getProduct,
	getProductCard,
	getSandboxID,
	getUser,
} from 'Utils/stateUtils';
import { getBookingLandingStageUrl } from 'Utils/urlUtils';

import { fetchProduct } from 'Thunks/product';

import { ANALYTICS_PROPERTIES, PRODUCT_PAGE } from 'Constants/analytics';
import { PRODUCT_CARD_TYPE } from 'Constants/constants';
import { descriptorSvg } from 'Constants/descriptorSvg';
import { EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const ProductCardMediaCarousel = dynamic(
	() => import('Components/common/mediaCarousel'),
);
const Drawer = dynamic(() => import('Components/common/sideDrawer'), {
	ssr: false,
});
const AccordionContentSection = dynamic(
	() => import('Components/common/accordionContentSection'),
	{
		ssr: false,
	},
);
const Summary = dynamic(() => import('Components/common/summary'), {
	ssr: false,
});
const ProductRating = dynamic(
	() => import('Components/desktop/productRating'),
	{
		ssr: false,
	},
);

const PinnedCardWrapper = styled.div`
	display: grid;
	background-color: ${colors.GREY['F8']};
	height: 256px;
	border-radius: 1.6rem;
	width: 100%;
	position: relative;
	grid-template-areas:
		'image heading descriptors'
		'image rating descriptors'
		'image booster descriptors'
		'image price descriptors';
	grid-template-columns: 38.3em 1.8936170213fr 1fr;
	margin-top: 2.4em;
`;

const ProductImage = styled.div`
	grid-template-areas: 'image';
	height: 256px;
	width: 38.4em;
	border-radius: 1.6rem 0 0 1.6rem;
	overflow: hidden;
`;

const ProductContentSection = styled.div<{ isDrawerExp: boolean }>`
	padding: ${({ isDrawerExp }) => (isDrawerExp ? '1.8rem' : '3.2rem')} 2.4em
		2.4em;
	display: flex;
	flex-direction: column;
	.pinned-card-summary {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)}
		margin-top: 1.4rem;
		overflow: hidden;
		display: -webkit-box;
		-webkit-line-clamp: 2;
		-webkit-box-orient: vertical;
		& * {
			display: none;
		}
		& :first-child {
			display: block;
		}
	}
`;
const ProductHeadingLink = styled.a`
	overflow: hidden;
	display: -webkit-box !important;
	-webkit-line-clamp: 2;
	-webkit-box-orient: vertical;
	margin-bottom: 8px;

	.product-name {
		width: 95%;
		color: ${colors.GREY['44']};
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
	}
`;

const ProductBoostersL3 = styled.div`
	margin: 1.4rem 0 0;
	height: 2rem;
	.l3-boosters {
		color: ${colors.BLUE_TERTIARY};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)};
	}
`;

const ProductDescriptorsSection = styled.div`
	grid-template-areas: 'descriptors';
	margin-right: 2.4em;
	display: flex;

	.content {
		display: flex;
		flex-direction: column;
		flex-grow: 1;
		gap: 2em;
	}
`;
const SummaryContainer = styled.div`
	position: relative;
`;

const VDivider = styled.div`
	border-left: 1px dashed ${colors.GREY['E2']};
	height: calc(100% - 6.4em);
	margin-top: 3.2em;
	width: 2.4em;
`;

const ProductDescriptorsContent = styled.div`
	display: flex;
	justify-content: start;
	flex-wrap: wrap;
	margin-top: 2.4rem;
`;

const Descriptor = styled.div`
	display: grid;
	grid-template-columns: 1.6em auto;
	grid-column-gap: 0.8rem;
	margin-bottom: 1.2em;
	width: 50%;
	span.descriptor-name {
		color: ${colors.GREY['66']};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
	}

	svg {
		height: 1.6em;
		width: 1.6em;
	}
`;
const DrawerContainer = styled.div`
	.px-4 {
		padding: 0 4rem;
	}
	font-family: 'halyard-text';
	.short-summary {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_LARGE)}
		border-top: none;
		padding-bottom: 2.4rem;
		border-bottom: 1px solid ${colors.GREY_DS.G6};
	}
	.accordion-content {
		margin-top: 3.2rem;
		ul {
			list-style: square;
			li::marker {
				font-size: 0.8rem;
				line-height: 100%;
			}
		}
	}
`;
const DrawerProductHeader = styled.div`
	position: sticky;
	top: 0;
	background-color: ${colors.WHITE};
	z-index: 100;
	padding: 2rem 4rem 1rem;
	box-shadow: 0px 2px 6px rgba(0, 0, 0, 0.08);
	margin-bottom: 4.8rem;
`;
const DrawerPriceBlock = styled.div`
	display: flex;
	justify-content: space-between;
	margin-bottom: 1rem;
`;

const PinnedCardCTA = styled.button`
	background-color: ${colors.PURPS};
	display: flex;
	justify-content: center;
	align-items: center;
	padding: 1.1rem 1.6rem 1.3rem;
	border-radius: 0.6rem;
	text-align: center;
	width: 25.2rem;
	height: 4.4rem;
	color: ${colors.WHITE};
	${getFontDetailsByLabel(TYPE_LABELS.BUTTON_MEDIUM)};
`;
const MoreBtn = styled.span`
	display: inline-flex !important;
	justify-items: center;
	align-items: baseline;
	color: ${colors.PURPS};
	font-family: 'halyard-text';
	font-weight: 400;
	font-size: 14px;
	line-height: 16px;
	letter-spacing: 0.2px;
	text-decoration: underline;
	cursor: pointer;
	svg {
		margin-left: 6px;
	}
`;

interface Props {
	productCardInfo: any;
	cityInfo: object;
	lang: string;
	hsid: any;
}

const PINNED_IMAGE = {
	WIDTH: 384,
	HEIGHT: 256,
};

const PinnedCardComponent = (props: Props) => {
	const {
		hsid,
		productCardInfo = {},
		productData = {},
		lang,
		getProductData,
	} = props;

	const {
		id,
		name,
		imageUrl,
		listingPrice,
		averageRating,
		reviewCount,
		ratingCount,
		productURL,
		listingAvailability,
		media: { productImages },
		highlights,
		shortSummary,
		inclusions,
		exclusions,
		faq,
		ticketValidityContent,
		summary,
		allTags,
		vendorSanitaryInfo,
		vendorSanitaryImages,
		cancellationPolicyV2: cancellationPolicy,
		reschedulePolicy,
		ticketValidity,
		ticketDeliveryInfo: ticketInfo,
		tourGroupUrl,
	} = { ...productCardInfo, ...productData };

	const cancellationPolicyContent = getCancellationPolicyContent({
		cancellationPolicy,
		reschedulePolicy,
		ticketValidity,
	});

	const [isOpen, setIsOpen] = useState(false);
	const ctaRef = useRef<HTMLButtonElement>(null);
	const variant = useABTesting({
		shouldResolveVariant: true,
		EXPERIMENT_TYPE: EXPERIMENT_NAMES.PINNED_CARD_SIDE_DRAWER,
		sandboxId: hsid,
	});
	const showDrawerExperiment = variant === VARIANTS.SHOW_DRAWER;

	useEffect(() => {
		if (showDrawerExperiment) getProductData({ id, lang });
	}, [id, lang, getProductData, showDrawerExperiment]);

	const sendCtaEvent = (
		clickedCTA: boolean,
		isSideDrawerCTA: boolean = false,
	) => {
		const eventInformation = {
			eventName: 'Experience Card Clicked',
			'Tour Group ID': id,
			'Card Type': isSideDrawerCTA
				? 'Side Drawer'
				: PRODUCT_CARD_TYPE.PINNED,
			'CTA Clicked': clickedCTA,
		};
		trackEvent(eventInformation);
	};

	const handleClick = e => {
		if (showDrawerExperiment) {
			sendCtaEvent(true, isOpen ? true : false);
			const clickUrl = getBookingLandingStageUrl(tourGroupUrl);
			window.open(clickUrl, '_blank');
		} else {
			e.stopPropagation();
			e.preventDefault();
			sendCtaEvent(e.target === ctaRef?.current);
			const clickUrl =
				productURL ||
				getProductCardClickUrl({
					productCard: productCardInfo,
					paramLang: lang,
				});
			window.open(clickUrl, '_blank');
		}
		return;
	};
	const sendTitleLinkEvent = () => {
		sendCtaEvent(false);
	};
	const sendRatingEvent = () => {
		trackEvent({
			eventName: 'Ratings Widget Clicked',
			...getExperiencePageEventCommonProperties(productData),
		});
	};
	const handleRatingsClick = () => {
		sendRatingEvent();
		const clickUrl =
			(productURL ||
				getProductCardClickUrl({
					productCard: productCardInfo,
					paramLang: lang,
				})) + '#reviews-section';
		window.open(clickUrl, '_blank');

		return false;
	};

	const sendMoreCtaEvent = () => {
		const eventInformation = {
			eventName: 'Collection Page CTA Clicked',
			'Tour Group ID': id,
			'CTA Type': 'Pinned Card More Details',
			'CTA Clicked': true,
		};
		trackEvent(eventInformation);
		sendDrawerEvents(true);
	};
	const handleMoreBtnClick = e => {
		e.stopPropagation();
		e.preventDefault();
		sendMoreCtaEvent();
		setIsOpen(true);
	};

	const trackSectionViews = (
		sectionName: string,
		expanded: boolean,
		target: EventTarget,
	) => {
		const index =
			getAccordionIndex({
				target,
				selector: '.accordion-content',
			}) + 1;
		trackEvent({
			eventName: 'Collection Page Accordion Viewed',
			[ANALYTICS_PROPERTIES.SECTION]: sectionName,
			Expanded: expanded,
			[ANALYTICS_PROPERTIES.RANKING]: index,
			...getExperiencePageEventCommonProperties(productData),
		});
	};

	const sendDrawerEvents = isOpenAction => {
		const eventInformation = {
			eventName:
				'Collection Page Drawer ' +
				(isOpenAction ? 'Opened' : 'Closed'),
			'Tour Group ID': id,
			'Drawer Type': 'Pinned Card Side Drawer',
		};
		trackEvent(eventInformation);
	};

	const trackSectionInteraction = ({
		accordionState,
		extractedHeading,
		target,
	}: {
		accordionState: boolean;
		extractedHeading: string;
		target: EventTarget;
	}) => {
		const index =
			getAccordionIndex({ target, selector: '.accordion-content' }) + 1;

		trackEvent({
			eventName: 'Collection Page Accordion Clicked',
			[ANALYTICS_PROPERTIES.SECTION]: extractedHeading,
			[ANALYTICS_PROPERTIES.EXPANDED]: !accordionState,
			[ANALYTICS_PROPERTIES.RANKING]: index,
		});
	};

	const shouldDisableTranslate = () => {
		const { language } = props.productCardInfo;
		return language === props.lang.toUpperCase();
	};

	const disableTranslate = shouldDisableTranslate();
	const suffixProductName = getSuffixNameFromTag(allTags);
	const constructStructuralData = averageRating > 0 && ratingCount > 0;
	const productUrl =
		productURL ||
		getProductCardClickUrl({
			productCard: productCardInfo,
			paramLang: lang,
		});
	const prefixedImageUrl = sanitiseURLProtocol(imageUrl);
	const cashback = getProductCashback(productCardInfo);
	const descriptorsList = getDescriptorList(productCardInfo)
		?.filter(x => x)
		?.slice(0, 4);
	const paxAvailabilityOnNextDate =
		listingAvailability?.['nextAvailableDate']?.['availability'];
	const paxRemainingOnNextDate =
		listingAvailability?.['nextAvailableDate']?.['remaining'];
	const hasSellingOutFastBooster =
		paxAvailabilityOnNextDate === 'LIMITED'
			? paxRemainingOnNextDate && paxRemainingOnNextDate < 9
			: false;
	const hasFreeCancellation = cancellationPolicy
		? cancellationPolicy?.['cancellable']
		: false;

	return (
		<>
			<PinnedCardWrapper
				{...(constructStructuralData && {
					itemProp: 'product',
					itemScope: true,
					itemType: 'https://schema.org/Product',
				})}
				tabIndex={0}
				onClick={!showDrawerExperiment ? handleClick : null}
				role={!showDrawerExperiment && 'button'}
			>
				<meta itemProp='url' content={productUrl} />
				<meta itemProp='name' content={name} />
				<meta itemProp='image' content={prefixedImageUrl} />
				<Conditional if={hasFreeCancellation}>
					<L1Booster
						style={{
							top: '1.2rem',
							left: '1.2rem',
						}}
						boosterText={strings.PPD_FREE_CANCEL}
					/>
				</Conditional>
				<ProductImage>
					<ProductCardMediaCarousel
						images={productImages}
						width={PINNED_IMAGE.WIDTH}
						height={PINNED_IMAGE.HEIGHT}
						id={id}
					/>
				</ProductImage>
				<ProductContentSection isDrawerExp={showDrawerExperiment}>
					<Link prefetch={false} href={productUrl} passHref>
						<ProductHeadingLink
							target='_blank'
							rel='noopener noreferrer'
							className='block'
							onClick={sendTitleLinkEvent}
						>
							<LH3 className={'product-name block'}>{name}</LH3>
						</ProductHeadingLink>
					</Link>
					<ProductRatingContainer
						className='product-review-wrapper pinned-cards-rating-container'
						{...(constructStructuralData && {
							itemProp: 'aggregateRating',
							itemScope: true,
							itemType: 'https://schema.org/AggregateRating',
						})}
					>
						<Ratings>
							<div className='product-rating'>
								<LSpan className={'rating-count'}>
									{averageRating
										? averageRating.toFixed(1)
										: strings.CMN_NEW}
								</LSpan>
								<Conditional if={averageRating}>
									<StarSvg className='star-svg' />
								</Conditional>
							</div>
							<Conditional if={constructStructuralData}>
								<meta itemProp='bestRating' content={'5'} />
								<meta itemProp='worstRating' content={'1'} />
								<meta
									itemProp='ratingValue'
									content={averageRating}
								/>
								<meta
									itemProp='ratingCount'
									content={ratingCount}
								/>
								<meta
									itemProp='reviewCount'
									content={reviewCount}
								/>
								<Reviews
									className={
										'review-count pinned-card-review-count'
									}
								>
									({truncateNumber(ratingCount)})
								</Reviews>
							</Conditional>
						</Ratings>
					</ProductRatingContainer>
					<Conditional if={showDrawerExperiment}>
						<div css={{ position: 'relative' }}>
							<DangerousHTML
								className='pinned-card-summary'
								html={shortSummary}
							/>
						</div>
					</Conditional>
					<Conditional if={hasSellingOutFastBooster}>
						<ProductBoostersL3>
							<Conditional if={hasSellingOutFastBooster}>
								<LSpan className={'l3-boosters'}>
									{strings.BOOSTERS.SELLING_OUT_FAST}
								</LSpan>
							</Conditional>
						</ProductBoostersL3>
					</Conditional>
					<ProductDescriptorsContent
						topMargin={!hasSellingOutFastBooster}
					>
						{descriptorsList.map(item => {
							const { icon, label } = item;
							const DescriptorSVG = descriptorSvg[icon];
							return (
								<Descriptor key={label}>
									<DescriptorSVG />
									<LSpan className={'descriptor-name'}>
										{label}
									</LSpan>
								</Descriptor>
							);
						})}
					</ProductDescriptorsContent>
				</ProductContentSection>
				<ProductDescriptorsSection>
					<VDivider />
					<div className='content'>
						<PriceContainer $isPinnedCard>
							<PriceBlock
								isPinnedCard
								listingPrice={listingPrice}
								showSavings={true}
								cashback={cashback}
							/>
						</PriceContainer>
						<PinnedCardCTA ref={ctaRef} onClick={handleClick}>
							{strings.CBB_CHECK_AVAIL}
						</PinnedCardCTA>
						<Conditional if={showDrawerExperiment}>
							<MoreBtn
								className='block'
								onClick={handleMoreBtnClick}
							>
								{strings.COLLECTIONS_PAGE.PINNED_CARD_READ_MORE}
								<ChevronRightSvgNew
									height={10}
									stroke={colors.PURPS}
								/>
							</MoreBtn>
						</Conditional>
					</div>
				</ProductDescriptorsSection>
			</PinnedCardWrapper>

			<Conditional if={showDrawerExperiment}>
				<Drawer
					isOpen={isOpen}
					onClose={() => {
						sendDrawerEvents(false);
						setIsOpen(false);
					}}
					position='right'
					style={{
						width: '50%',
						maxWidth: '708px',
					}}
				>
					<DrawerContainer>
						<>
							<DrawerProductHeader>
								<ProductTitleRatingsWrapper>
									<ProductNameWrapper>
										<ProductName data-qa-marker='product-name'>
											{name}
											{suffixProductName}
										</ProductName>
									</ProductNameWrapper>
									<Conditional
										if={constructStructuralData > 0}
									>
										<ProductRating
											reviewsCount={reviewCount}
											numRatings={ratingCount}
											avgRating={averageRating}
											onClick={handleRatingsClick}
										/>
									</Conditional>
								</ProductTitleRatingsWrapper>
								<DrawerPriceBlock>
									<PriceBlock
										isPinnedCard
										listingPrice={listingPrice}
										showSavings={true}
										cashback={cashback}
									/>
									<PinnedCardCTA onClick={handleClick}>
										{strings.CBB_CHECK_AVAIL}
									</PinnedCardCTA>
								</DrawerPriceBlock>
							</DrawerProductHeader>
							<div className='px-4'>
								<Conditional if={shortSummary}>
									<div className='short-summary'>
										<HtmlSection
											// @ts-expect-error
											htmlContent={shortSummary}
											disableTranslate={disableTranslate}
										/>
									</div>
								</Conditional>
								<Conditional
									if={
										vendorSanitaryInfo &&
										vendorSanitaryImages
									}
								>
									<Alert
										info={vendorSanitaryInfo}
										images={vendorSanitaryImages}
									/>
								</Conditional>
								<Conditional if={inclusions}>
									<AccordionContentSection
										heading={strings.PP_HEADING_INCLUSIONS}
										sectionLabel={
											PRODUCT_PAGE.PP_HEADING_INCLUSIONS
										}
										htmlContent={inclusions}
										disableTranslate={disableTranslate}
										trackSectionViews={trackSectionViews}
										trackSectionClick={
											trackSectionInteraction
										}
										isAccordionPanelOpen
									/>
								</Conditional>
								<Conditional if={exclusions}>
									<AccordionContentSection
										heading={strings.PP_HEADING_EXCLUSIONS}
										sectionLabel={
											PRODUCT_PAGE.PP_HEADING_EXCLUSIONS
										}
										htmlContent={exclusions}
										disableTranslate={disableTranslate}
										trackSectionViews={trackSectionViews}
										trackSectionClick={
											trackSectionInteraction
										}
										isAccordionPanelOpen
									/>
								</Conditional>
								<Conditional if={!highlights && summary}>
									<Summary
										content={summary}
										sectionLabel={
											PRODUCT_PAGE.PP_HEADING_SUMMARY
										}
										disableTranslate={disableTranslate}
										sectionMaxHeights={350}
										trackSectionViews={trackSectionViews}
										trackSectionClick={
											trackSectionInteraction
										}
										isAccordionPanelOpen
									/>
								</Conditional>
								<Conditional if={cancellationPolicyContent}>
									<AccordionContentSection
										sectionLabel={
											PRODUCT_PAGE.PP_HEADING_CANCELLATION_POLICY
										}
										htmlContent={cancellationPolicyContent}
										disableTranslate={disableTranslate}
										trackSectionViews={trackSectionViews}
										trackSectionClick={
											trackSectionInteraction
										}
										isAccordionPanelOpen
									/>
								</Conditional>
								<Conditional if={ticketValidityContent}>
									<AccordionContentSection
										sectionLabel={
											PRODUCT_PAGE.PP_HEADING_TICKET_VALIDITY
										}
										// @ts-expect-error
										htmlContent={ticketValidityContent}
										disableTranslate={disableTranslate}
										trackSectionViews={trackSectionViews}
										trackSectionClick={
											trackSectionInteraction
										}
									/>
								</Conditional>
								<Conditional if={highlights && summary}>
									<Summary
										sectionLabel={
											PRODUCT_PAGE.PP_HEADING_SUMMARY
										}
										content={summary}
										disableTranslate={disableTranslate}
										sectionMaxHeights={350}
										trackSectionViews={trackSectionViews}
										trackSectionClick={
											trackSectionInteraction
										}
									/>
								</Conditional>
								<Conditional if={faq}>
									<AccordionContentSection
										sectionLabel={
											PRODUCT_PAGE.PP_HEADING_FAQ
										}
										htmlContent={faq}
										disableTranslate={disableTranslate}
										trackSectionViews={trackSectionViews}
										trackSectionClick={
											trackSectionInteraction
										}
									/>
								</Conditional>
								<Conditional if={ticketInfo}>
									<AccordionContentSection
										heading={strings.PP_HEADING_MY_TICKETS}
										sectionLabel={
											PRODUCT_PAGE.PP_HEADING_MY_TICKETS
										}
										htmlContent={ticketInfo}
										disableTranslate={disableTranslate}
										trackSectionViews={trackSectionViews}
										trackSectionClick={
											trackSectionInteraction
										}
									/>
								</Conditional>
							</div>
						</>
					</DrawerContainer>
				</Drawer>
			</Conditional>
		</>
	);
};

const mapStateToProps = (state, ownProps) => {
	const {
		id,
		router: {
			query: { lang },
		},
	} = ownProps;
	const productCardInfo = getProductCard(state, id);
	const cityCode = productCardInfo?.['cityCode'];
	const cityInfo = getCity(state, cityCode);
	return {
		user: getUser(state),
		host: getHost(state),
		hsid: getSandboxID(state),
		productData: getProduct(state, id),
		productCardInfo,
		cityInfo,
		lang,
		cookies: ownProps.cookies,
	};
};
const mapDispatchToProps = {
	getProductData: fetchProduct,
};
const PinnedCard = withRouter(
	connect(mapStateToProps, mapDispatchToProps)(PinnedCardComponent),
);

export default PinnedCard;
