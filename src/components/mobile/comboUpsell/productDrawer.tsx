/* eslint-disable jsx-a11y/alt-text */
/* eslint-disable @next/next/no-img-element */
import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import cookie from 'nookies';

import AccordionContentSection from 'Components/common/accordionContentSection';
import Conditional from 'Components/common/conditional';
import HtmlSection from 'Components/common/htmlSection';
import Summary from 'Components/common/summary';

import {
	getExperiencePageEventCommonProperties,
	trackEvent,
} from 'Utils/analytics';
import { getAccordionIndex } from 'Utils/gen';
import { getImgixUrl } from 'Utils/imageUtils';
import {
	getCancellationPolicyContent,
	getTicketValidityContent,
} from 'Utils/productUtils';
import {
	getCurrentLanguageCode,
	getIsProductFetching,
	getProduct,
} from 'Utils/stateUtils';

import { fetchProduct } from 'Thunks/product';

import { ANALYTICS_PROPERTIES, PRODUCT_PAGE } from 'Constants/analytics';
import { strings } from 'Constants/strings';

import Alert from '../alert';
import ProductOverview from '../productOverview';
import SlideUpPopup from '../slideUpPopup';

import UpsellBottomBar from './comboUpsellbottomBar';
import ProductDrawerSkeleton from './productDrawerSkeleton';
import {
	UpsellProductDrawer,
	UpsellProductDrawerImage,
	UpsellProductDrawerInfo,
} from './styles';

const PRODUCT_DRAWER_IMAGE_DIMENSIONS = {
	WIDTH: 327,
	HEIGHT: 202,
};

interface IProductScreenContent {
	product: any;
	isFetchingProduct: boolean;
	cookies: any;
}

const ProductDrawerContent = ({
	product,
	isFetchingProduct,
	cookies,
}: IProductScreenContent) => {
	const disableTranslate = true;

	if (!product || isFetchingProduct) {
		return <ProductDrawerSkeleton />;
	}

	const trackSectionViews = (
		sectionName: string,
		expanded: boolean,
		target: EventTarget,
	) => {
		const index = getAccordionIndex({
			target,
			selector: '.accordion-content',
		});
		if (index === -1) return;

		trackEvent({
			eventName: 'Experience Page Section Viewed',
			[ANALYTICS_PROPERTIES.SECTION]: sectionName,
			[ANALYTICS_PROPERTIES.EXPANDED]: expanded,
			[ANALYTICS_PROPERTIES.RANKING]: index + 1,
			...getExperiencePageEventCommonProperties(product),
		});
	};

	const trackSectionInteraction = ({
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
			eventName: 'Experience Page Section Clicked',
			[ANALYTICS_PROPERTIES.SECTION]: extractedHeading,
			[ANALYTICS_PROPERTIES.ACTION]: !action ? 'Open' : 'Close',
			[ANALYTICS_PROPERTIES.RANKING]: index + 1,
		});
	};

	const {
		media: {
			productImages: [{ url: imageUrl }],
		},
		// id,
		summary,
		shortSummary,
		highlights,
		faq,
		ticketDeliveryInfo: ticketInfo,
		inclusions,
		exclusions,
		vendorSanitaryInfo,
		vendorSanitaryImages,
		cancellationPolicyV2: cancellationPolicy,
		reschedulePolicy,
		ticketValidity,
		additionalInfo,
		adhoc,
	} = product ?? {};

	const cancellationPolicyContent = getCancellationPolicyContent({
		cancellationPolicy,
		reschedulePolicy,
		ticketValidity,
	});

	const ticketValidityContent = getTicketValidityContent({
		ticketValidity,
	});

	return (
		<UpsellProductDrawer>
			<UpsellProductDrawerImage>
				<img
					src={getImgixUrl({
						url: imageUrl,
						width: PRODUCT_DRAWER_IMAGE_DIMENSIONS.WIDTH,
						height: PRODUCT_DRAWER_IMAGE_DIMENSIONS.HEIGHT,
					})}
					className='upsell-prd-image'
				/>
			</UpsellProductDrawerImage>
			<UpsellProductDrawerInfo>
				<ProductOverview
					//@ts-expect-error No overload matches this call.
					product={product}
					disableTranslate={true}
					cookies={cookies}
				/>

				<Conditional if={shortSummary}>
					<div className='short-summary'>
						<HtmlSection
							// @ts-expect-error Type '{ htmlContent: any; disableTranslate: boolean; }' is not assignable to
							htmlContent={shortSummary}
							disableTranslate={disableTranslate}
						/>
					</div>
				</Conditional>

				<Conditional if={vendorSanitaryInfo && vendorSanitaryImages}>
					<Alert
						info={vendorSanitaryInfo}
						images={vendorSanitaryImages}
					/>
				</Conditional>

				<Conditional if={highlights}>
					<AccordionContentSection
						heading={strings.PP_HEADING_HIGHLIGHTS}
						sectionLabel={PRODUCT_PAGE.PP_HEADING_HIGHLIGHTS}
						htmlContent={highlights}
						disableTranslate={disableTranslate}
						trackSectionViews={trackSectionViews}
						trackSectionClick={trackSectionInteraction}
						isAccordionPanelOpen
					/>
				</Conditional>

				<Conditional if={inclusions}>
					<AccordionContentSection
						heading={strings.PP_HEADING_INCLUSIONS}
						sectionLabel={PRODUCT_PAGE.PP_HEADING_INCLUSIONS}
						htmlContent={inclusions}
						disableTranslate={disableTranslate}
						trackSectionViews={trackSectionViews}
						trackSectionClick={trackSectionInteraction}
					/>
				</Conditional>

				<Conditional if={exclusions}>
					<AccordionContentSection
						heading={strings.PP_HEADING_EXCLUSIONS}
						sectionLabel={PRODUCT_PAGE.PP_HEADING_EXCLUSIONS}
						htmlContent={exclusions}
						disableTranslate={disableTranslate}
						trackSectionViews={trackSectionViews}
						trackSectionClick={trackSectionInteraction}
					/>
				</Conditional>

				<Conditional if={!highlights && summary}>
					<Summary
						content={summary}
						sectionLabel={PRODUCT_PAGE.PP_HEADING_SUMMARY}
						disableTranslate={disableTranslate}
						sectionMaxHeights={350}
						trackSectionViews={trackSectionViews}
						trackSectionClick={trackSectionInteraction}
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
						trackSectionClick={trackSectionInteraction}
					/>
				</Conditional>

				<Conditional if={ticketValidityContent}>
					<AccordionContentSection
						sectionLabel={PRODUCT_PAGE.PP_HEADING_TICKET_VALIDITY}
						// @ts-expect-error
						htmlContent={ticketValidityContent}
						disableTranslate={disableTranslate}
						trackSectionViews={trackSectionViews}
						trackSectionClick={trackSectionInteraction}
					/>
				</Conditional>

				<Conditional if={highlights && summary}>
					<Summary
						sectionLabel={PRODUCT_PAGE.PP_HEADING_SUMMARY}
						content={summary}
						disableTranslate={disableTranslate}
						sectionMaxHeights={350}
						trackSectionViews={trackSectionViews}
						trackSectionClick={trackSectionInteraction}
					/>
				</Conditional>

				<Conditional if={faq}>
					<AccordionContentSection
						sectionLabel={PRODUCT_PAGE.PP_HEADING_FAQ}
						htmlContent={faq}
						disableTranslate={disableTranslate}
						trackSectionViews={trackSectionViews}
						trackSectionClick={trackSectionInteraction}
					/>
				</Conditional>

				<Conditional if={ticketInfo}>
					<AccordionContentSection
						heading={strings.PP_HEADING_MY_TICKETS}
						sectionLabel={PRODUCT_PAGE.PP_HEADING_MY_TICKETS}
						htmlContent={ticketInfo}
						disableTranslate={disableTranslate}
						trackSectionViews={trackSectionViews}
						trackSectionClick={trackSectionInteraction}
					/>
				</Conditional>

				<Conditional if={additionalInfo}>
					<AccordionContentSection
						heading={strings.PP_HEADING_ADD_INFO}
						sectionLabel={PRODUCT_PAGE.PP_HEADING_ADD_INFO}
						htmlContent={additionalInfo}
						disableTranslate={disableTranslate}
						trackSectionViews={trackSectionViews}
						trackSectionClick={trackSectionInteraction}
					/>
				</Conditional>

				<Conditional if={adhoc}>
					<AccordionContentSection
						htmlContent={adhoc}
						disableTranslate={disableTranslate}
						trackSectionViews={trackSectionViews}
						trackSectionClick={trackSectionInteraction}
					/>
				</Conditional>
			</UpsellProductDrawerInfo>
		</UpsellProductDrawer>
	);
};

interface IProductScreenBottomDrawer {
	id: number | null;
	isProductSelected: boolean;
	visible: boolean;
	heading: string;
	onBottomDrawerClose: () => void;
	onProductSelection: (recommendedTourGroupId: number | null) => void;
}

const ProductScreenBottomDrawer = ({
	id,
	isProductSelected,
	visible,
	heading,
	onBottomDrawerClose,
	onProductSelection,
}: IProductScreenBottomDrawer) => {
	const dispatch = useDispatch();
	const { product, lang, cookies, isFetchingProduct } = useSelector(state => {
		return {
			product: getProduct(state, id),
			lang: getCurrentLanguageCode(state),
			cookies: cookie.get(),
			isFetchingProduct: getIsProductFetching(state, id),
		};
	});

	useEffect(() => {
		if (!product && id) {
			dispatch(
				fetchProduct({
					id,
					lang: lang ?? 'en',
					message: `combo upsell drawer - client - ${window?.location?.href}`,
				}),
			);
		}
	}, [id, lang, product, dispatch]);

	const onSelectProduct = () => {
		onBottomDrawerClose();
		onProductSelection(id);
	};

	return (
		<Conditional if={visible}>
			<SlideUpPopup
				heading={heading}
				onClose={onBottomDrawerClose}
				popupHeight={'95%'}
			>
				<ProductDrawerContent
					product={product}
					isFetchingProduct={isFetchingProduct}
					cookies={cookies}
				/>
			</SlideUpPopup>
			<Conditional if={Boolean(id)}>
				<UpsellBottomBar
					bottomBarAction={onSelectProduct}
					bottomBarText={
						isProductSelected
							? strings.COMBO_UPSELL.OKAY
							: strings.COMBO_UPSELL.SELECT_PRODUCT
					}
				/>
			</Conditional>
		</Conditional>
	);
};

export default ProductScreenBottomDrawer;
