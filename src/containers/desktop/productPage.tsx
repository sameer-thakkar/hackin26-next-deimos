import { createRef, useRef } from 'react';
import dynamic from 'next/dynamic';
import { withRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled, { css } from 'styled-components';
import { withZustandStore } from 'Zustand/hocs/withZustandStore';
import type { TProductMeetingPointDetailsSliceState } from 'Zustand/slices/productMeetingPointDetails/type';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { Box, Button, Text } from '@headout/eevee';
import type { TSwiperRefActions } from '@headout/espeon/components/common/CustomSwiper';
import { css as pixieCss } from '@headout/pixie/css';
import { token } from '@headout/pixie/tokens';

import HeadoutPitch from 'Containers/common/headoutPitch';
import ProductPageBase, {
	connectProductPage,
} from 'Containers/common/productPage';

import AccordionContentSection from 'Components/common/accordionContentSection';
import Alert from 'Components/common/alert';
import { BrandLoader } from 'Components/common/brandLoader';
import BreadCrumb from 'Components/common/breadCrumb';
import { CalloutBannerTypes } from 'Components/common/callout/interface';
import Conditional from 'Components/common/conditional';
import DownloadAppSection from 'Components/common/downloadAppSection';
import FeedSectionHeader from 'Components/common/feedSectionHeader';
import HowHOWorksCarouselSlice from 'Components/common/howHOWorksCarouselSlice';
import ProductPageContentSkeleton from 'Components/common/productPageContentSkeleton';
import RenderOneOf from 'Components/common/renderOneOf';
import { SpaceBlock } from 'Components/common/spaceBlock';
import ExperienceCategoryRating from 'Components/desktop/experienceCategoryRating';
import NavigationButtons from 'Components/desktop/navigationButtons';
import NearByCitiesCarousel from 'Components/desktop/nearByCitiesCarousel';
import type { TPoiData } from 'Components/desktop/operatingHoursTable/type';
import TopAttractionSection from 'Components/desktop/topAttractionSection';

import { useSwiperArrows } from 'Hooks/useSwiperArrows';
import {
	getExperiencePageEventCommonProperties,
	getPinnedReviewsCardTrackingContext,
	getPinnedReviewsTrackingContext,
	sendVariableToDataLayer,
	trackEvent,
	trackSectionViews,
} from 'Utils/analytics';
import {
	getAnalyticsFlowType,
	isTourGroupOpenDated,
	routeToBookingFlow,
} from 'Utils/bookingFlowUtils';
import { getCityCountryCode, getCityCountryName } from 'Utils/cityUtils';
import { createSanitisedIdentifer, getAccordionIndex } from 'Utils/gen';
import HelmetUtilities from 'Utils/helmetUtils';
import {
	isCruisesItinerary as checkIfCruisesItinerary,
	isHOHOItinerary as checkIfHOHOItinerary,
} from 'Utils/itineraryUtils';
import { pickByKeys } from 'Utils/object';
import {
	checkIfMultiVariantComboProduct,
	getAddressAsString,
	getBreadcrumbsForProductPage,
	getCancellationPolicyContent,
	getPrimaryCategoryId,
	getPrimaryCategoryName,
	getPrimaryCollectionId,
	getPrimaryCollectionName,
	getPrimarySubCategoryId,
	getPrimarySubCategoryName,
	getSuffixNameFromTag,
	getTicketValidityContent,
	hasComboVariants,
	hasMultipleAvailableVariants,
	shouldShowEntitiesInBreadcrumbs,
	shouldUseSuffixWithHypen,
} from 'Utils/productUtils';
import { getReviewsWithImageUrls } from 'Utils/reviewUtils';
import { smoothScroll } from 'Utils/scrollUtils';
import { sendAlertData } from 'Utils/subscriptionUtils';
import { getVariantFromUrl, removePageQuery } from 'Utils/urlUtils';

import { updateUserAttributes } from 'Actions/user';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	PRODUCT_PAGE,
} from 'Constants/analytics';
import {
	ALERT_TYPE,
	ANALYTICS_FLOW_TYPE,
	BUTTON_LOADING_THRESHOLD_TIME,
	HIDE_CANCELLABLE_DESCRIPTOR_TGIDS,
	QUERY_PARAM,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import TYPE_LABELS from 'Static/typography/labels';

const ProductMeetingPointMap = dynamic(
	() =>
		import(
			/* webpackChunkName: 'ProductMeetingPointMap' */ '@headout/espeon/components/common/ProductMeetingPointMap'
		).then(mod => mod.ProductMeetingPointMap),
	{ ssr: false },
);
const LongDescriptors = dynamic(
	() =>
		import(
			/* webpackChunkName: 'LongDescriptors' */ 'Components/common/descriptors/longDescriptors'
		),
);
const HtmlSection = dynamic(
	() =>
		import(
			/* webpackChunkName: 'HtmlSection' */ 'Components/common/htmlSection'
		),
);
const ProductCardList = dynamic(
	() =>
		import(
			/* webpackChunkName: 'ProductCardList' */ 'Components/common/productCardList'
		),
);
const Summary = dynamic(
	() => import(/* webpackChunkName: 'Summary' */ 'Components/common/summary'),
);
const ThingsToDoSection = dynamic(
	() =>
		import(
			/* webpackChunkName: 'thingsToDoSection' */ 'Components/common/thingsToDoSection'
		),
);
const ComboVariantCardList = dynamic(
	() =>
		import(
			/* webpackChunkName: 'ComboVariantCardList' */ 'Components/common/comboVariantCardList'
		),
);
const MultiMediaBanner = dynamic(
	() =>
		import(
			/* webpackChunkName: 'MultiMediaBanner' */ 'Components/desktop/bannerLayouts/multiMediaBanner'
		),
);
const SingleMediaBanner = dynamic(
	() =>
		import(
			/* webpackChunkName: 'SingleMediaBanner' */ 'Components/desktop/bannerLayouts/singleMediaBanner'
		),
);
const ReviewSection = dynamic(
	() =>
		import(
			/* webpackChunkName: "reviewSection" */ 'Components/desktop/reviewSection'
		),
);
const SideBarAlert = dynamic(
	() =>
		import(
			/* webpackChunkName: 'SideBarAlert' */ 'Components/desktop/sideBarAlert'
		),
);
const OperatingHoursTable = dynamic(
	() =>
		import(
			/* webpackChunkName: 'OperatingHoursTable' */ 'Components/desktop/operatingHoursTable'
		),
	{ ssr: true },
);
const CalloutBanner = dynamic(
	import(
		/* webpackChunkName: 'CalloutBanner' */ 'Components/common/callout/calloutBanner'
	),
);
const SectionNavigator = dynamic(
	import(
		/* webpackChunkName: 'SectionNavigator' */ 'Components/desktop/sectionNavigator'
	),
);
const BookButtonCard = dynamic(
	() =>
		import(
			/* webpackChunkName: 'BookButtonCard' */ 'Components/desktop/bookButtonCard'
		),
);
const ItineraryV2 = dynamic(() =>
	import(
		/* webpackChunkName: 'ItineraryV2' */ '@headout/espeon/components/ItineraryV2'
	).then(m => m.ItineraryV2),
);
const PinnedReviewsSection = dynamic(() =>
	import(
		/* webpackChunkName: 'PinnedReviewsSection' */ '@headout/espeon/components/ReviewsSection'
	).then(m => m.PinnedReviewsSection),
);

const ProductPageWrapper = styled.div<{
	$isMultiLayout?: boolean;
	$hasMachineTranslatedContent?: boolean;
}>`
	position: relative;
	margin: auto;
	width: 75rem;
	font-family: ${fonts.HALYARD.TEXT};
	font-weight: ${fonts.FONT_WEIGHT.LIGHT};

	.short-summary {
		padding-bottom: 1.5rem;
		${({ $hasMachineTranslatedContent }) =>
			!$hasMachineTranslatedContent &&
			css`
				border-bottom: 1px solid ${colors.GREY.E2};
			`}
	}

	#reviews-section {
		scroll-margin-top: 8.125rem;
	}

	.variant-section {
		margin: 2.5rem 0;
		scroll-margin-top: 8.75rem;

		${({ $isMultiLayout }) =>
			!$isMultiLayout &&
			`
            .variant-card {
                width: 18.125rem;
            }
        `}
	}

	.itinerary-section,
	.reviews-section {
		max-width: 49.5rem;
	}

	.reviews-section {
		.content-body {
			max-width: 49.5rem;
		}
	}
`;

const MainContent = styled.div<{ $isMultiLayout?: boolean }>`
	display: grid;
	${({ $isMultiLayout }) =>
		$isMultiLayout
			? `
        grid-template-columns: 49.5rem auto;
        grid-template-areas:
            "top top"
            "details sidebar";
    `
			: `
        grid-template-columns: 49.5rem auto;
        grid-template-areas:
            "top sidebar"
            "details sidebar";
    `}

	grid-template-rows: auto 1fr;
	margin-bottom: 2.5rem;
`;

const TopWrapper = styled.div`
	grid-area: top;
	display: flex;
	flex-direction: column;
`;

const DetailsWrapper = styled.div`
	grid-area: details;

	.inclusions .content-body ul {
		list-style: none;
		padding-left: 0;

		li {
			position: relative;
			padding-left: 1.8rem;

			&::before {
				content: url('/static/svg/tick.svg');
				position: absolute;
				margin-top: 0.2rem;
				margin-left: -0.2rem;
				left: 0;
			}
		}
	}

	.exclusions .content-body ul {
		list-style: none;
		padding-left: 0;

		li {
			position: relative;
			padding-left: 1.8rem;

			&::before {
				content: url('/static/svg/close.svg');
				position: absolute;
				margin-top: 0.2rem;
				margin-left: -0.2rem;
				left: 0;
			}
		}
	}

	&:has(.mtc-callout) {
		details:first-of-type > summary {
			margin-top: 1.5rem;
		}
	}
`;

const SideBarWrapper = styled.div<{ $isMultiLayout?: boolean }>`
	grid-area: sidebar;
	justify-self: flex-end;

	${({ $isMultiLayout }) =>
		css`
			margin-top: ${$isMultiLayout ? 1.5 : 0.875}rem;
			width: 24rem;
		`}
`;

export const ProductTitleRatingsWrapper = styled.div<{
	$includeDescriptors?: boolean;
}>`
	display: flex;
	flex-direction: column;
	margin-bottom: 0.75rem;
	max-width: 62rem;

	@media (min-width: 768px) {
		margin-bottom: 1.5rem;
	}
`;

const StickyWrapper = styled.div<{ $isMultiLayout: boolean }>`
	position: sticky;
	top: 9.75rem;
`;

const SimilarProductsListWrapper = styled.div`
	width: 75rem;
`;

const FeedSectionContainer = styled.div`
	margin: 4.5rem 0;

	.top-attracions-section-container {
		padding: 0;

		.cities-list-v2-scroll-wrapper {
			margin-bottom: 0;
		}
	}
`;

const VariantListHeading = styled.h2`
	margin: 2.5rem 0 2rem;
`;

const SelectedVariantSection = styled.div`
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: ${token('spacing.space.32')} 0 ${token('spacing.space.16')};
	border-bottom: ${token('spacing.space.1')} solid
		${token('colors.core.grey.300')};

	.selected-variant-name {
		display: grid;
		row-gap: 0.25rem;
		place-self: center end;
		max-width: 25rem;
		margin-right: auto;
		min-width: 80%;
	}

	.selected-variant-cta {
		height: fit-content;
		min-width: 8.875rem;
	}
`;

export const ProductName = styled.h1`
	display: flex;
	align-items: center;
	margin-top: 0.5rem;
	color: ${colors.GREY['22']};
	${getFontDetailsByLabel(TYPE_LABELS.DISPLAY_SMALL)};
`;

const PinnedReviewsSectionWrapper = styled.div`
	margin-top: 2rem;
`;

const breadCrumbWrapperStyles = pixieCss({
	marginBottom: 'space.8',
	marginTop: 'space.24',
});

class ProductPageElements extends ProductPageBase {
	stickySectionNavigationObserver: IntersectionObserver | null = null;
	state = {
		isCalendarOpen: false,
		showAppOnlyPopup: false,
		isAppOnlyExperimentRecorded: false,
		isButtonLoading: false,
		isSwitchedToOriginalLang: false,
		isContentTranslating: false,
		showMachineTranslatedCalloutBanner: false,
		showStickySectionNavigation: false,
		isSectionNavigatorInitialized: false,
		navigatorSections: [],
		isStickySectionNavigationObservableInitialized: false,
		hasScrolled: false,
		showReviewModal: false,
		showInitialReviewProps: true,
	};

	constructor(props: any) {
		super(props);
		this.state = {
			isCalendarOpen: false,
			showAppOnlyPopup: false,
			isAppOnlyExperimentRecorded: false,
			isButtonLoading: false,
			isSwitchedToOriginalLang: false,
			isContentTranslating: false,
			showMachineTranslatedCalloutBanner: false,
			showStickySectionNavigation: false,
			isSectionNavigatorInitialized: false,
			navigatorSections: [],
			isStickySectionNavigationObservableInitialized: false,
			hasScrolled: false,
			showReviewModal: false,
			showInitialReviewProps: true,
		};
	}
	pinnedReviewsExperimentVariant: string | null = null;

	componentDidMount() {
		const { location, product } = this.props;

		if (product) {
			this.preCalculate();
		}

		if (getVariantFromUrl(location) === 'UNSELECTED') {
			if (checkIfMultiVariantComboProduct(product)) {
				this.scrollToVariantSection();
			}
			removePageQuery(QUERY_PARAM.VARIANT_ID);
		}

		this.setMachineTranslateCalloutBannerVisibility();
		this.stickySectionNavigationObserver = new IntersectionObserver(
			this.handleStickySectionNavigationTrigger,
			{
				root: null,
				rootMargin: '-81px 0px 0px 0px',
				threshold: 0,
			},
		);

		this.sendAnalyticsEvents();
	}

	// @ts-expect-error TS(2416): Property 'componentDidUpdate' in type 'ProductPage... Remove this comment to see the full error message
	componentDidUpdate(prevProps, prevState) {
		// @ts-expect-error TS(2554): Expected 1 arguments, but got 2.
		super.componentDidUpdate(prevProps, prevState);
		const { product, inventoryData } = this.props;
		const { inventoryData: prevInventoryData } = prevProps;
		const { isSwitchedToOriginalLang } = prevState;
		if (
			inventoryData &&
			inventoryData?.flowType !== prevInventoryData?.flowType
		)
			sendVariableToDataLayer({
				name: ANALYTICS_PROPERTIES.FLOW_TYPE,
				value: getAnalyticsFlowType(product),
			});

		if (product) {
			this.preCalculate();
			this.initialiseSectionNavigator(isSwitchedToOriginalLang);
		}

		const { hasScrolled } = this.state;
		const { search } = location;

		if (!hasScrolled && search.includes('scrollTo')) {
			const searchParams = new URLSearchParams(search);
			const sectionId = searchParams.get('scrollTo');

			if (!sectionId) return;
			const headerOffset = 132;

			const removeScrollToParam = () => {
				const url = new URL(window.location.href);
				url.searchParams.delete('scrollTo');
				window.history.replaceState(null, '', url.toString());
			};

			// Special handling for highlights section to show both pinned reviews and highlights
			if (sectionId === strings.PP_HEADING_HIGHLIGHTS) {
				const pinnedReviewsElement = document.getElementById(
					strings.PP_PINNED_REVIEWS_SECTION,
				);
				if (pinnedReviewsElement) {
					const elementPosition =
						pinnedReviewsElement.getBoundingClientRect().top;
					const offsetPosition =
						elementPosition + window.scrollY - headerOffset;
					window.scrollTo({
						top: offsetPosition,
						behavior: 'smooth',
					});
					this.setState({ hasScrolled: true });
					removeScrollToParam();
					return;
				}
			}

			const scrollElement = document.getElementById(sectionId);

			if (scrollElement) {
				const elementPosition =
					scrollElement.getBoundingClientRect().top;
				const offsetPosition =
					elementPosition + window.scrollY - headerOffset;

				window.scrollTo({
					top: offsetPosition,
					behavior: 'smooth',
				});

				this.setState({ hasScrolled: true });
				removeScrollToParam();
			}
		}
	}

	componentWillUnmount() {
		this.stickySectionNavigationObserver?.disconnect();
	}

	initialiseSectionNavigator = (prevIsSwitchedToOriginalLang: boolean) => {
		const {
			isSectionNavigatorInitialized,
			isStickySectionNavigationObservableInitialized,
			isSwitchedToOriginalLang: currentIsSwitchedToOriginalLang,
		} = this.state;
		if (
			(!isSectionNavigatorInitialized &&
				!isStickySectionNavigationObservableInitialized) ||
			prevIsSwitchedToOriginalLang !== currentIsSwitchedToOriginalLang
		) {
			const navigatorSections = this.generateNavigationSections();
			const element = document.querySelector(
				'.media-container',
			) as HTMLDivElement;

			if (element) {
				this.stickySectionNavigationObserver?.observe(element);
			}

			this.setState((prevState: any) => ({
				...prevState,
				isSectionNavigatorInitialized: true,
				isStickySectionNavigationObservableInitialized: true,
				navigatorSections,
			}));
		}
	};

	handleStickySectionNavigationTrigger: IntersectionObserverCallback =
		entries => {
			entries.forEach(entry => {
				if (!entry.isIntersecting) {
					this.setState((prevState: any) => {
						return {
							...prevState,
							showStickySectionNavigation: true,
						};
					});
				} else {
					this.setState((prevState: any) => {
						return {
							...prevState,
							showStickySectionNavigation: false,
						};
					});
				}
			});
		};

	preCalculate = () => {
		const { product } = this.props;
		(this as any).address = getAddressAsString(product);
		(this as any).userReviews = getReviewsWithImageUrls(
			product?.topReviews,
		);
	};

	sendAnalyticsEvents = () => {
		let { product, currentCity } = this.props;

		// product might not exist on navigation from one product to another
		if (!product || !currentCity) return;

		const { id } = product;
		const { displayName: cityName, cityCode: currentCityCode } =
			currentCity;
		const primaryCollectionName = getPrimaryCollectionName(product);
		const primaryCollectionId = getPrimaryCollectionId(product);

		sendVariableToDataLayer({
			name: ANALYTICS_PROPERTIES.PRIMARY_COLLECTION_NAME,
			value: primaryCollectionName,
		});
		sendVariableToDataLayer({
			name: ANALYTICS_PROPERTIES.PRIMARY_COLLECTION_ID,
			value: primaryCollectionId,
		});
		sendVariableToDataLayer({
			name: ANALYTICS_PROPERTIES.HAS_COMBO_VARIANTS,
			value: hasComboVariants(product),
		});
		trackEvent({
			eventName: 'Experience Page Loaded',
			...getExperiencePageEventCommonProperties(product, currentCityCode),
		});
		updateUserAttributes({
			lastCityViewed: cityName,
			lastProductViewed: id,
		});
	};

	variantSection = createRef<HTMLDivElement>();
	resetSectionNavigatorElementRef = createRef<HTMLDivElement>();
	sectionExpandMap: Record<string, () => void> = {};

	handleRegisterSectionExpand = (heading: string, expandFn: () => void) => {
		this.sectionExpandMap[heading] = expandFn;
	};

	handleDeregisterSectionExpand = (heading: string) => {
		delete this.sectionExpandMap[heading];
	};

	scrollToVariantSection = () => {
		const { product, inventoryData } = this.props;
		const { id } = product;
		const variantSectionNode = this.variantSection.current;
		if (checkIfMultiVariantComboProduct(product) && inventoryData)
			trackEvent({
				eventName: 'Select Tickets CTA Clicked',
				'Tour Group ID': id,
				'Flow Type': getAnalyticsFlowType(product),
			});

		// avoiding Element.scrollIntoView ATM, since easing is not supported on Safari.
		smoothScroll(variantSectionNode, 500, () => {}, null, false, 150);
	};

	/**
	 * Handles variant selection in combo products. Tracks the selection, updates
	 * the booking state, then scrolls the variant section so the selected card
	 * and the "Next" CTA both fit within the viewport with ~150px top padding
	 * to account for the sticky header.
	 */
	onSelectVariantClick = (selectedVariantId: string) => {
		const { product, setBookingVariantId } = this.props;
		const { id } = product;

		this.trackVariantSelection({
			id,
			variantId: selectedVariantId,
			product,
		});
		setBookingVariantId(
			{
				id,
				variantId: selectedVariantId,
			},
			false,
		);
		setTimeout(() => {
			const node = this.variantSection.current;
			if (node) {
				smoothScroll(
					node,
					500,
					() => {},
					null,
					false,
					-(node.offsetHeight - window.innerHeight + 150),
				);
			}
		}, 100);
	};

	setIsButtonLoading = (state: boolean) => {
		this.setState({ isButtonLoading: state });
	};

	handleVariantBarClick = () => {
		const { booking, lang, product } = this.props;
		const { id, selectedVariantId, selectedDate } = booking;
		let flowType;
		const isOpenDated = isTourGroupOpenDated(product);
		if (isOpenDated) {
			flowType = hasMultipleAvailableVariants(product)
				? ANALYTICS_FLOW_TYPE.OPEN_DATED_MULTI_VARIANT
				: ANALYTICS_FLOW_TYPE.OPEN_DATED_NO_VARIANT;
		}
		trackEvent({
			eventName: 'Check Availability Clicked',
			[ANALYTICS_PROPERTIES.SELECTED_DATE]: selectedDate,
			...getExperiencePageEventCommonProperties(product),
			...(isOpenDated && { 'Flow Type': flowType }),
		});
		// Add scrollTo param so browser back returns to variant section (only for multi-variant combo products)
		if (checkIfMultiVariantComboProduct(product)) {
			const url = new URL(window.location.href);
			if (!url.searchParams.has('scrollTo')) {
				url.searchParams.set(
					'scrollTo',
					strings.PP_HEADING_VARIANT_SECTION,
				);
				window.history.replaceState(null, '', url.toString());
			}
		}

		routeToBookingFlow(
			id,
			booking,
			{
				lang,
				variantId: selectedVariantId,
			},
			true,
			product,
		);
	};

	showDateSelector = () => {
		this.setState({ isCalendarOpen: !this.state.isCalendarOpen });
	};

	getSideBarContent = () => {
		// @ts-expect-error TS(2339): Property 'cookies' does not exist on type 'Readonl... Remove this comment to see the full error message
		const { product, host, cookies, user, inventoryData, lang } =
			this.props;
		const { sortedInventoryDates } = inventoryData ?? {};
		const { id, listingPrice, city } = product;
		const { code } = city;
		let isInventoryAvailable = Boolean(listingPrice);
		if (sortedInventoryDates) {
			isInventoryAvailable =
				Boolean(listingPrice) && sortedInventoryDates?.length;
		}
		const { isCalendarOpen, isButtonLoading } = this.state;

		return (
			<>
				<RenderOneOf
					positionalConditions={[
						isInventoryAvailable,
						!isInventoryAvailable,
					]}
				>
					<BookButtonCard
						// @ts-expect-error TS(2322): Type '{ cookies: any; product: any; host: string; ... Remove this comment to see the full error message
						cookies={cookies}
						product={product}
						lang={lang}
						host={host}
						isButtonLoading={isButtonLoading}
						setIsButtonLoading={this.setIsButtonLoading}
						inventory={inventoryData}
						scrollToVariantSection={() =>
							this.scrollToVariantSection()
						}
						isCalendarOpen={isCalendarOpen}
						showDateSelector={this.showDateSelector}
					/>
					<SideBarAlert
						tourId={id}
						imageSvgSymbol='emailBox'
						alertHeader={strings.INVENTORY_ALERT.ALERT_HEADER}
						alertContent={strings.INVENTORY_ALERT.ALERT_CONTENT}
						buttonText={strings.INVENTORY_ALERT.BUTTON_TEXT}
						inputPlaceholder={
							strings.INVENTORY_ALERT.INPUT_PLACEHOLDER
						}
						buttonColor={colors.PINK}
						sendAlertData={sendAlertData}
						alertType={ALERT_TYPE.INVENTORY_NOT_AVAILABLE_ALERT}
						currentCityCode={code}
						user={user}
					/>
				</RenderOneOf>

				<HeadoutPitch
					isSwitchedToOriginalLang={
						this.state.isSwitchedToOriginalLang
					}
				/>
			</>
		);
	};

	getSidebarSection = (useMultiLayout: boolean) => (
		<StickyWrapper $isMultiLayout={useMultiLayout}>
			{this.getSideBarContent()}
		</StickyWrapper>
	);

	handleSectionNavigatorTabSelection = (activeTabId: string) => {
		// activeTabId is a slug (e.g. "highlights"), but sectionExpandMap
		// is keyed by heading text (e.g. "Highlights"). Resolve via the
		// navigatorSections state which maps sectionId → label.
		const { navigatorSections } = this.state as {
			navigatorSections: { sectionId: string; label: string }[];
		};
		const heading = navigatorSections?.find(
			s => s.sectionId === activeTabId,
		)?.label;
		if (heading) {
			this.sectionExpandMap[heading]?.();
		}
	};

	trackVariantSelection = ({ id, variantId, product }: any) => {
		trackEvent({
			eventName: 'Experience Variant Selected',
			'Tour Group ID': id,
			'Variant ID': variantId,
			'Flow Type': getAnalyticsFlowType(product),
		});
	};

	trackShowAllReviews = () => {
		trackEvent({
			eventName: 'Show All Reviews Clicked',
			...getExperiencePageEventCommonProperties(this.props.product),
		});
	};

	trackMissingInformation = (missingInfo: any) => {
		trackEvent({
			eventName: 'Missing Any Information Clicked',
			'Missing Information': missingInfo,
			...getExperiencePageEventCommonProperties(this.props.product),
		});
	};

	trackSectionViews = (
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
			eventName: ANALYTICS_EVENTS.EXPERIENCE_PAGE_SECTION_VIEWED,
			[ANALYTICS_PROPERTIES.SECTION]: sectionName,
			[ANALYTICS_PROPERTIES.EXPANDED]: expanded,
			[ANALYTICS_PROPERTIES.RANKING]: index + 1,
			...getExperiencePageEventCommonProperties(this.props.product),
		});
	};

	trackSectionInteraction = ({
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

	trackNavigationBreadcrumbsClick = (type: any) => {
		trackEvent({
			eventName: 'Navigation Breadcrumbs Clicked',
			Type: type,
			...getExperiencePageEventCommonProperties(this.props.product),
		});
	};

	trackRatingsWidgetClicks = () => {
		trackEvent({
			eventName: 'Ratings Widget Clicked',
			...getExperiencePageEventCommonProperties(this.props.product),
		});
	};

	trackImageGalleryMediaClick = (
		galleryType: 'Headout Gallery' | 'Guest Snapshots',
		isVideo: boolean,
	) => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.IMAGE_GALLERY.MEDIA_CLICKED,
			[ANALYTICS_PROPERTIES.TAB_STATE]: galleryType,
			'Is Video': isVideo,
			...getExperiencePageEventCommonProperties(this.props.product),
		});
	};

	trackImageGalleryTypeChange = (
		galleryType: 'Headout Gallery' | 'Guest Snapshots',
	) => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.IMAGE_GALLERY.OPENED,
			[ANALYTICS_PROPERTIES.TAB_STATE]: galleryType,
			...getExperiencePageEventCommonProperties(this.props.product),
		});
	};

	showReviewModal = () => {
		this.setState({ showReviewModal: true, showInitialReviewProps: false });
	};

	hideReviewModal = () => {
		this.setState({ showReviewModal: false, showInitialReviewProps: true });
	};

	handleShowAllReviews = () => {
		this.setState({ showReviewModal: true });
		this.trackShowAllReviews();
	};

	render() {
		const {
			product,
			reviews,
			currentCity,
			similarProductIds,
			query,
			// @ts-expect-error TS(2339): Property 'helmetFunctions' does not exist on type ... Remove this comment to see the full error message
			helmetFunctions,
			setBookingVariantId,
			variantId,
			// @ts-expect-error TS(2339): Property 'collectionIds' does not exist on type 'R... Remove this comment to see the full error message
			collectionIds,
			// @ts-expect-error TS(2339): Property 'categoriesAndSubCategoriesInfo' does not... Remove this comment to see the full error message
			categoriesAndSubCategoriesInfo,
			langDisplayName,
			poiInfo,
			itineraryData,
			isBot,
			citiesMap,
			pinnedReviews,
			pinnedReviewsConfig,
			zState: { productMeetingPointDetails },
		} = this.props;

		const productMeetingPointDetailsData =
			productMeetingPointDetails[String(product?.id)] ?? null;

		const hideHeadoutCarousel = this.props.hideHeadoutCarousel ?? false;
		const hideDownloadSection = this.props.hideDownloadSection ?? false;

		if (!product || !currentCity) {
			return <BrandLoader isLoading />;
		}

		const {
			id,
			summary,
			shortSummary,
			highlights,
			faq,
			adhoc,
			ticketDeliveryInfo: ticketInfo,
			inclusions,
			exclusions,
			additionalInfo,
			startLocation,
			reviewsDetails,
			name,
			allTags,
			variants,
			imageUploads = [],
			cancellationPolicyV2: cancellationPolicy,
			reschedulePolicy,
			ticketValidity,
			experienceVideo,
			currency,
		} = product;

		const { cityCode, displayName: cityDisplayName } = currentCity;
		const primaryCollectionId = getPrimaryCollectionId(product);
		const primaryCategoryId = getPrimaryCategoryId(product);
		const primarySubCategoryId = getPrimarySubCategoryId(product);
		const primaryCollectionName = getPrimaryCollectionName(product);
		const primaryCategoryName = getPrimaryCategoryName(product);
		const primarySubCategoryName = getPrimarySubCategoryName(product);
		const country = getCityCountryName(citiesMap, currentCity?.cityCode);
		const countryCode = getCityCountryCode(
			citiesMap,
			currentCity?.cityCode,
		);

		const { longitude, latitude } = startLocation;
		const { reviewsCount, averageRating, showRatings, reviewCountries } =
			reviewsDetails;
		const disableTranslate = this.shouldDisableTranslate();
		const { vendorSanitaryInfo, vendorSanitaryImages } = product;
		const { lang } = query;
		const { linkTexts, linkUrls, linkTypes } = getBreadcrumbsForProductPage(
			{
				product,
				city: currentCity,
				lang,
				...shouldShowEntitiesInBreadcrumbs({
					product,
					categoriesAndSubCategoriesInfo,
				}),
			},
		);
		const cancellationPolicyContent = getCancellationPolicyContent({
			cancellationPolicy,
			reschedulePolicy,
			ticketValidity,
		});
		const hideCancellationPolicy =
			HIDE_CANCELLABLE_DESCRIPTOR_TGIDS.includes(String(id));

		const ticketValidityContent = getTicketValidityContent({
			ticketValidity,
		});
		const suffixProductName = getSuffixNameFromTag({
			allTags,
			useSuffixWithHypen: shouldUseSuffixWithHypen(primaryCollectionId),
			currentLang: lang,
		});
		const showTopAttractions = collectionIds?.filter(
			(id: number) => id !== primaryCollectionId,
		).length;
		const showOpSchedule =
			poiInfo?.length &&
			poiInfo.some((poiData: any) => poiData.operatingSchedules?.length);

		const {
			isButtonLoading,
			isSwitchedToOriginalLang,
			showMachineTranslatedCalloutBanner,
			isContentTranslating,
			showStickySectionNavigation,
			isSectionNavigatorInitialized,
			navigatorSections,
		} = this.state;

		const useMultiLayout =
			(!!experienceVideo?.url && imageUploads?.length > 1) ||
			imageUploads.length >= 2;

		const stickySectionNavigatorEventConfig = {
			eventName:
				ANALYTICS_EVENTS.EXPERIENCE_PAGE
					.STICKY_SECTION_NAVIGATION_OPTION_CLICKED,
			additionalProperties: {
				...getExperiencePageEventCommonProperties(product),
			},
		};
		const showItinerarySection = this.shouldShowItinerarySection();
		const isHOHOItinerary = itineraryData?.length
			? checkIfHOHOItinerary(itineraryData[0])
			: false;
		const isCruisesItinerary = itineraryData?.length
			? checkIfCruisesItinerary(itineraryData[0])
			: false;
		const showSummarySection = this.shouldShowSummarySection(summary);
		const itinerarySectionHeading = this.getItinerarySectionHeading();
		const isItineraryInPreviewMode = this.isItineraryInPreviewMode();
		const itineraryPreviewId = this.getItineraryPreviewId();
		const showMeetingPointSection =
			productMeetingPointDetailsData?.displayConfig?.showSection || false;

		const { exposeLoadMore = false, exposePinnedReviews = false } =
			pinnedReviewsConfig ?? {};

		const showPinnedReviews =
			pinnedReviews?.length && exposePinnedReviews && showRatings;

		const pinnedReviewsLabels = {
			...pickByKeys(strings, ['REVIEWS_SECTION']),
			REVIEW_CARD: {
				MODAL_TITLE: strings.REVIEWS_SECTION.REVIEW_CARD_MODAL_TITLE,
				VERIFIED_PARTNER_REVIEW:
					strings.REVIEWS_SECTION.VERIFIED_REVIEW,
				VERIFIED_BOOKING: strings.REVIEWS_SECTION.TRUST_VB_TAG,
				PARTNER_VERIFIED_TOOLTIP_TITLE:
					strings.REVIEWS_SECTION.PARTNER_VERIFIED_TOOLTIP_TITLE,
				PARTNER_VERIFIED_TOOLTIP_CONTENT:
					strings.REVIEWS_SECTION.PARTNER_VERIFIED_TOOLTIP_CONTENT,
				X_MORE: strings.PARTNER_INFO.X_MORE,
				READ_MORE: strings.READ_MORE,
				READ_LESS: strings.SEE_LESS,
				REVIEW_LOC: {
					VIEW_ORIGINAL: strings.REVIEW_LOC.VIEW_ORIGINAL,
					VIEW_ORIGINAL_NO_LANG:
						strings.REVIEW_LOC.VIEW_ORIGINAL_NO_LANG,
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
		};

		const selectedVariantName = variants?.find(
			(v: any) => v?.id === variantId,
		)?.name;

		const handleNextClick = () => {
			this.setIsButtonLoading(true);
			setTimeout(() => {
				this.setIsButtonLoading(false);
			}, BUTTON_LOADING_THRESHOLD_TIME);
			this.handleVariantBarClick();
		};

		return (
			<div>
				<HelmetUtilities {...helmetFunctions} />
				<Conditional if={isSectionNavigatorInitialized}>
					<SectionNavigator
						sections={navigatorSections}
						topOffset={206}
						isVisible={showStickySectionNavigation}
						sectionTabEventConfig={
							stickySectionNavigatorEventConfig
						}
						onTabSelection={this.handleSectionNavigatorTabSelection}
						resetElementRef={this.resetSectionNavigatorElementRef}
					/>
				</Conditional>
				<ProductPageWrapper
					$isMultiLayout={useMultiLayout}
					$hasMachineTranslatedContent={
						showMachineTranslatedCalloutBanner
					}
				>
					<Box className={breadCrumbWrapperStyles}>
						<BreadCrumb
							linkTexts={linkTexts}
							linkUrls={linkUrls}
							linkTypes={linkTypes}
							trackNavigationBreadcrumbsClick={
								this.trackNavigationBreadcrumbsClick
							}
						/>
					</Box>

					<MainContent $isMultiLayout={useMultiLayout}>
						<TopWrapper className='top-wrapper'>
							<ProductTitleRatingsWrapper className='product-title-ratings'>
								<ExperienceCategoryRating
									primarySubCategory={
										product.primarySubCategory
									}
									reviewsDetails={reviewsDetails}
									trackWidgetClick={
										this.trackRatingsWidgetClicks
									}
									onRatingsClick={this.showReviewModal}
								/>

								<ProductName data-qa-marker='product-name'>
									{name}
									{suffixProductName}
								</ProductName>
							</ProductTitleRatingsWrapper>

							<RenderOneOf
								positionalConditions={[
									useMultiLayout,
									!useMultiLayout,
								]}
							>
								<MultiMediaBanner
									productName={name + suffixProductName}
									imageUploads={imageUploads}
									reviews={reviews}
									experienceVideo={experienceVideo}
									onGalleryMediaClick={
										this.trackImageGalleryMediaClick
									}
									onGalleryChange={
										this.trackImageGalleryTypeChange
									}
									primaryCollectionId={primaryCollectionId}
									countryCode={countryCode}
								/>

								<SingleMediaBanner
									imageUpload={
										imageUploads && imageUploads[0]
									}
									experienceVideo={experienceVideo}
								/>
							</RenderOneOf>
						</TopWrapper>
						<DetailsWrapper className='details-wrapper'>
							<LongDescriptors
								product={product}
								lang={isSwitchedToOriginalLang ? 'en' : lang}
								poiInfo={poiInfo}
							/>
							<Conditional if={isContentTranslating}>
								<ProductPageContentSkeleton />
							</Conditional>
							<Conditional if={!isContentTranslating}>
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
									if={checkIfMultiVariantComboProduct(
										product,
									)}
								>
									<div
										ref={this.variantSection}
										className='variant-section'
										id={strings.PP_HEADING_VARIANT_SECTION}
									>
										<VariantListHeading>
											<Text
												textStyle='heading.regular'
												color='core.grey.800'
											>
												{strings.SELECT_YOUR_OPTION}
											</Text>
										</VariantListHeading>

										<ComboVariantCardList
											isMultiLayout={useMultiLayout}
											variants={variants}
											selectVariant={
												this.onSelectVariantClick
											}
											// @ts-expect-error
											selectedVariantId={variantId}
										/>
										<Conditional if={variantId}>
											<SelectedVariantSection>
												<Box className='selected-variant-name'>
													<Text
														textStyle='subheading.large'
														color='core.grey.800'
													>
														{selectedVariantName}
													</Text>
												</Box>
												<Box className='selected-variant-cta'>
													<Button
														as={'button'}
														state={
															isButtonLoading
																? 'loading'
																: 'default'
														}
														data-qa-marker='combo-variant-next-button'
														onClick={
															handleNextClick
														}
														primaryText={
															strings.NEXT
														}
													/>
												</Box>
											</SelectedVariantSection>
										</Conditional>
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
								<Conditional
									if={showMachineTranslatedCalloutBanner}
								>
									<CalloutBanner
										type={
											CalloutBannerTypes.isMachineTranslatedContent
										}
										isSwitchedToOriginalLang={
											isSwitchedToOriginalLang
										}
										currentLangDisplayName={langDisplayName}
										onPrimaryCtaClick={
											this
												.handleMachineTranslatedCalloutPrimaryCTAClick
										}
									/>
								</Conditional>
								<Conditional if={showPinnedReviews}>
									<PinnedReviewsSectionWrapper
										id={strings.PP_PINNED_REVIEWS_SECTION}
									>
										<PinnedReviewsSection
											reviews={pinnedReviews || []}
											isMobile={false}
											strings={pinnedReviewsLabels}
											shouldFocusProductCardOnCTAClick={
												true
											}
											lang={lang}
											onCTAClick={() => {}}
											trackingContext={getPinnedReviewsTrackingContext(
												{ product },
											)}
											rating={averageRating}
											ratingsCount={reviewsCount}
											{...(exposeLoadMore && {
												onSeeMoreClick: () => {
													this.showReviewModal();
												},
											})}
											reviewCardTrackingContext={getPinnedReviewsCardTrackingContext()}
										/>
									</PinnedReviewsSectionWrapper>
								</Conditional>
								<Conditional if={highlights}>
									<AccordionContentSection
										containerDataQAMarker='qaid-product-page-highlights-section'
										heading={strings.PP_HEADING_HIGHLIGHTS}
										sectionLabel={
											PRODUCT_PAGE.PP_HEADING_HIGHLIGHTS
										}
										htmlContent={highlights}
										disableTranslate={disableTranslate}
										trackSectionViews={
											this.trackSectionViews
										}
										trackSectionClick={
											this.trackSectionInteraction
										}
										onRegisterExpand={
											this.handleRegisterSectionExpand
										}
										onDeregisterExpand={
											this.handleDeregisterSectionExpand
										}
										isAccordionPanelOpen
									/>
								</Conditional>

								<Conditional if={inclusions}>
									<AccordionContentSection
										containerDataQAMarker='qaid-product-page-inclusions-section'
										containerClass='inclusions'
										heading={strings.PP_HEADING_INCLUSIONS}
										sectionLabel={
											PRODUCT_PAGE.PP_HEADING_INCLUSIONS
										}
										htmlContent={inclusions}
										disableTranslate={disableTranslate}
										trackSectionViews={
											this.trackSectionViews
										}
										trackSectionClick={
											this.trackSectionInteraction
										}
										onRegisterExpand={
											this.handleRegisterSectionExpand
										}
										onDeregisterExpand={
											this.handleDeregisterSectionExpand
										}
										isAccordionPanelOpen
									/>
								</Conditional>

								<Conditional if={exclusions}>
									<AccordionContentSection
										containerDataQAMarker='qaid-product-page-exclusions-section'
										containerClass='exclusions'
										heading={strings.PP_HEADING_EXCLUSIONS}
										sectionLabel={
											PRODUCT_PAGE.PP_HEADING_EXCLUSIONS
										}
										htmlContent={exclusions}
										disableTranslate={disableTranslate}
										trackSectionViews={
											this.trackSectionViews
										}
										trackSectionClick={
											this.trackSectionInteraction
										}
										onRegisterExpand={
											this.handleRegisterSectionExpand
										}
										onDeregisterExpand={
											this.handleDeregisterSectionExpand
										}
										isAccordionPanelOpen
									/>
								</Conditional>

								<Conditional
									if={!highlights && showSummarySection}
								>
									<Summary
										content={summary}
										sectionLabel={
											PRODUCT_PAGE.PP_HEADING_SUMMARY
										}
										disableTranslate={disableTranslate}
										sectionMaxHeights={350}
										trackSectionViews={
											this.trackSectionViews
										}
										trackSectionClick={
											this.trackSectionInteraction
										}
										onRegisterExpand={
											this.handleRegisterSectionExpand
										}
										onDeregisterExpand={
											this.handleDeregisterSectionExpand
										}
										isAccordionPanelOpen
									/>
								</Conditional>

								<Conditional if={showItinerarySection}>
									<AccordionContentSection
										containerDataQAMarker='qaid-itinerary-section'
										heading={itinerarySectionHeading}
										sectionLabel={itinerarySectionHeading}
										isAccordionPanelOpen
										trackSectionViews={
											this.trackSectionViews
										}
										trackSectionClick={
											this.trackSectionInteraction
										}
										onRegisterExpand={
											this.handleRegisterSectionExpand
										}
										onDeregisterExpand={
											this.handleDeregisterSectionExpand
										}
									>
										<div className='itinerary-section'>
											<ItineraryV2
												itineraryData={
													itineraryData as any
												}
												lang={lang}
												trackEventFn={trackEvent}
												isMobile={false}
												showTitle={false}
												isBot={isBot}
												isHohoItinerary={
													isHOHOItinerary
												}
												isCruisesItinerary={
													isCruisesItinerary
												}
												strings={{
													ITINERARY:
														strings.ITINERARY,
													PREVIOUS: strings.PREVIOUS,
													NEXT: strings.NEXT,
													SEE_ALL:
														strings.CMN_SEE_ALL,
												}}
												isPreviewMode={
													isItineraryInPreviewMode
												}
												itineraryPreviewId={
													itineraryPreviewId
												}
												additionalTrackingProperties={{
													city: currentCity.cityCode,
													categoryId:
														primaryCategoryId,
													subCategoryId:
														primarySubCategoryId,
													categoryName:
														primaryCategoryName,
													subCategoryName:
														primarySubCategoryName,
													collectionId:
														primaryCollectionId,
													collectionName:
														primaryCollectionName,
													country,
													currency: currency.currency,
													experienceName:
														product.name,
													tgid: product.id,
													pageType: isHOHOItinerary
														? 'Hop-On Hop-Off'
														: 'Day-Trips',
												}}
											/>
										</div>
									</AccordionContentSection>
								</Conditional>

								<Conditional
									if={
										cancellationPolicyContent &&
										!hideCancellationPolicy
									}
								>
									<AccordionContentSection
										containerDataQAMarker='qaid-product-page-cancellation-policy-section'
										sectionLabel={
											PRODUCT_PAGE.PP_HEADING_CANCELLATION_POLICY
										}
										htmlContent={cancellationPolicyContent}
										disableTranslate={disableTranslate}
										trackSectionViews={
											this.trackSectionViews
										}
										trackSectionClick={
											this.trackSectionInteraction
										}
										onRegisterExpand={
											this.handleRegisterSectionExpand
										}
										onDeregisterExpand={
											this.handleDeregisterSectionExpand
										}
										isAccordionPanelOpen
									/>
								</Conditional>

								<Conditional if={showRatings}>
									<div
										id='reviews-section'
										className='reviews-section'
									>
										<AccordionContentSection
											containerDataQAMarker='qaid-product-page-reviews-section'
											heading={strings.REVIEWS.plural}
											sectionLabel={
												PRODUCT_PAGE.PPRS_RATINGS_AND_REVIEWS
											}
											isAccordionPanelOpen
											trackSectionViews={
												this.trackSectionViews
											}
											trackSectionClick={
												this.trackSectionInteraction
											}
											onRegisterExpand={
												this.handleRegisterSectionExpand
											}
											onDeregisterExpand={
												this
													.handleDeregisterSectionExpand
											}
										>
											<ReviewSection
												product={product}
												params={query}
												userReviews={getReviewsWithImageUrls(
													product?.topReviews,
												)}
												reviewCountries={
													reviewCountries
												}
												averageRating={averageRating}
												showCount={5}
												collapsed
												compactHeader
												totalReviews={reviewsCount}
												onShowAllClick={
													this.handleShowAllReviews
												}
												isPopupOpen={
													this.state.showReviewModal
												}
												handleModalClose={
													this.hideReviewModal
												}
												showInitialReviewProps={
													this.state
														.showInitialReviewProps
												}
											/>
										</AccordionContentSection>
									</div>
								</Conditional>

								<Conditional if={ticketValidityContent}>
									<AccordionContentSection
										containerDataQAMarker='qaid-product-page-ticket-validity-section'
										sectionLabel={
											PRODUCT_PAGE.PP_HEADING_TICKET_VALIDITY
										}
										// @ts-expect-error
										htmlContent={ticketValidityContent}
										disableTranslate={disableTranslate}
										trackSectionViews={
											this.trackSectionViews
										}
										trackSectionClick={
											this.trackSectionInteraction
										}
										onRegisterExpand={
											this.handleRegisterSectionExpand
										}
										onDeregisterExpand={
											this.handleDeregisterSectionExpand
										}
									/>
								</Conditional>
								<Conditional
									if={highlights && showSummarySection}
								>
									<Summary
										sectionLabel={
											PRODUCT_PAGE.PP_HEADING_SUMMARY
										}
										content={summary}
										disableTranslate={disableTranslate}
										sectionMaxHeights={350}
										trackSectionViews={
											this.trackSectionViews
										}
										trackSectionClick={
											this.trackSectionInteraction
										}
										onRegisterExpand={
											this.handleRegisterSectionExpand
										}
										onDeregisterExpand={
											this.handleDeregisterSectionExpand
										}
									/>
								</Conditional>
								<Conditional if={showOpSchedule}>
									<AccordionContentSection
										containerDataQAMarker='qaid-product-page-operating-hours-section'
										sectionLabel={
											PRODUCT_PAGE.PP_OPERATING_HOURS
										}
										heading={strings.OPERATING_HOURS}
										disableTranslate={disableTranslate}
										trackSectionViews={
											this.trackSectionViews
										}
										trackSectionClick={
											this.trackSectionInteraction
										}
										onRegisterExpand={
											this.handleRegisterSectionExpand
										}
										onDeregisterExpand={
											this.handleDeregisterSectionExpand
										}
									>
										<>
											{poiInfo?.map(
												(
													poiData: TPoiData,
													index: number,
												) =>
													!!poiData.operatingSchedules
														.length && (
														<OperatingHoursTable
															data={poiData}
															key={
																poiData.id +
																index
															}
															lang={lang}
														/>
													),
											)}
										</>
									</AccordionContentSection>
								</Conditional>
								<Conditional if={faq}>
									<AccordionContentSection
										containerDataQAMarker='qaid-product-page-faq-section'
										sectionLabel={
											PRODUCT_PAGE.PP_HEADING_FAQ
										}
										htmlContent={faq}
										disableTranslate={disableTranslate}
										trackSectionViews={
											this.trackSectionViews
										}
										trackSectionClick={
											this.trackSectionInteraction
										}
										onRegisterExpand={
											this.handleRegisterSectionExpand
										}
										onDeregisterExpand={
											this.handleDeregisterSectionExpand
										}
									/>
								</Conditional>

								<Conditional if={ticketInfo}>
									<AccordionContentSection
										containerDataQAMarker='qaid-product-page-my-tickets-section'
										heading={strings.PP_HEADING_MY_TICKETS}
										sectionLabel={
											PRODUCT_PAGE.PP_HEADING_MY_TICKETS
										}
										htmlContent={ticketInfo}
										disableTranslate={disableTranslate}
										trackSectionViews={
											this.trackSectionViews
										}
										trackSectionClick={
											this.trackSectionInteraction
										}
										onRegisterExpand={
											this.handleRegisterSectionExpand
										}
										onDeregisterExpand={
											this.handleDeregisterSectionExpand
										}
									/>
								</Conditional>
								<Conditional if={showMeetingPointSection}>
									<AccordionContentSection
										containerDataQAMarker='qaid-product-page-where-section'
										heading={
											strings.PP_HEADING_MEETING_POINT
										}
										sectionLabel={
											PRODUCT_PAGE.PP_HEADING_MEETING_POINT
										}
										isAccordionPanelOpen
										trackSectionViews={
											this.trackSectionViews
										}
										trackSectionClick={
											this.trackSectionInteraction
										}
										onRegisterExpand={
											this.handleRegisterSectionExpand
										}
										onDeregisterExpand={
											this.handleDeregisterSectionExpand
										}
									>
										<Conditional
											if={
												!!productMeetingPointDetailsData
											}
										>
											<ProductMeetingPointMap
												coordinates={
													productMeetingPointDetailsData
														?.location?.coordinates
												}
												address={
													productMeetingPointDetailsData
														?.location?.address
												}
												radius={
													productMeetingPointDetailsData
														?.location?.radius
												}
												displayConfig={
													productMeetingPointDetailsData?.displayConfig
												}
												text={
													productMeetingPointDetailsData?.localisedCopy
												}
												placeId={
													productMeetingPointDetailsData
														?.location?.placeId
												}
												mapInteractionBlockingOverlayText={
													strings.MAP_INTERACTION_BLOCKING_OVERLAY_TEXT
												}
											/>
										</Conditional>
									</AccordionContentSection>
								</Conditional>

								<Conditional if={additionalInfo}>
									<AccordionContentSection
										containerDataQAMarker='qaid-product-page-additional-info-section'
										heading={strings.PP_HEADING_ADD_INFO}
										sectionLabel={
											PRODUCT_PAGE.PP_HEADING_ADD_INFO
										}
										htmlContent={additionalInfo}
										disableTranslate={disableTranslate}
										trackSectionViews={
											this.trackSectionViews
										}
										trackSectionClick={
											this.trackSectionInteraction
										}
										onRegisterExpand={
											this.handleRegisterSectionExpand
										}
										onDeregisterExpand={
											this.handleDeregisterSectionExpand
										}
									/>
								</Conditional>

								<Conditional if={adhoc}>
									<AccordionContentSection
										containerDataQAMarker='qaid-product-page-adhoc-section'
										htmlContent={adhoc}
										disableTranslate={disableTranslate}
										trackSectionViews={
											this.trackSectionViews
										}
										trackSectionClick={
											this.trackSectionInteraction
										}
										onRegisterExpand={
											this.handleRegisterSectionExpand
										}
										onDeregisterExpand={
											this.handleDeregisterSectionExpand
										}
									/>
								</Conditional>
							</Conditional>
						</DetailsWrapper>

						<SideBarWrapper
							className='sidebar-wrapper'
							$isMultiLayout={useMultiLayout}
						>
							{this.getSidebarSection(useMultiLayout)}
						</SideBarWrapper>
					</MainContent>

					<div ref={this.resetSectionNavigatorElementRef} />
					<Conditional if={similarProductIds?.length}>
						<FeedSectionContainer>
							<SimilarProductList
								similarProductIds={similarProductIds}
							/>
						</FeedSectionContainer>
					</Conditional>

					<Conditional if={showTopAttractions}>
						<FeedSectionContainer>
							<TopAttractionSection
								cityName={cityDisplayName}
								lang={lang}
								cityCode={cityCode}
								hasTransparentBackground
							/>
						</FeedSectionContainer>
					</Conditional>

					<Conditional if={categoriesAndSubCategoriesInfo?.length}>
						<ThingsToDoSection
							cityDisplayName={cityDisplayName}
							cityCode={cityCode}
							lang={lang}
							primaryCategory={primaryCategoryId}
							showStarredCategories
						/>
					</Conditional>
					<FeedSectionContainer>
						<NearByCitiesCarousel
							onScrollIntoView={trackSectionViews(
								ANALYTICS_EVENTS.PRODUCT_PAGE.SECTION_VIEWED,
								PRODUCT_PAGE.NEARBY_CITIES,
							)}
						/>
					</FeedSectionContainer>
				</ProductPageWrapper>

				<Conditional
					if={this.props.lang === 'en' && !hideHeadoutCarousel}
				>
					<HowHOWorksCarouselSlice
						sectionViewedEvent={
							ANALYTICS_EVENTS.PRODUCT_PAGE.SECTION_VIEWED
						}
					/>
					<SpaceBlock space={6} />
				</Conditional>
				<Conditional if={!hideDownloadSection}>
					<DownloadAppSection />
				</Conditional>
			</div>
		);
	}
}

const SimilarProductList = ({
	similarProductIds,
}: {
	similarProductIds: number[];
}) => {
	const productCarouselRef = useRef<TSwiperRefActions>(null);
	const { showLeftArrow, showRightArrow, onSlideChanged } = useSwiperArrows();

	return (
		<SimilarProductsListWrapper>
			<FeedSectionHeader
				headingType='h2'
				title={strings.SIMILAR_EXPERIENCES}
			>
				<Conditional if={similarProductIds?.length > 4}>
					<NavigationButtons
						showLeftArrow={showLeftArrow}
						showRightArrow={showRightArrow}
						prevSlide={productCarouselRef.current?.prevSlide}
						nextSlide={productCarouselRef.current?.nextSlide}
					/>
				</Conditional>
			</FeedSectionHeader>
			<ProductCardList
				productIds={similarProductIds}
				showCityName={false}
				elementsToShow={4}
				elementsToSlide={2}
				productCarouselRef={productCarouselRef}
				onSlideChanged={onSlideChanged}
				parentIdentifier={createSanitisedIdentifer(
					strings.SIMILAR_EXPERIENCES,
				)}
			/>
		</SimilarProductsListWrapper>
	);
};

const ProductPage = withZustandStore<
	React.ComponentProps<typeof ProductPageElements>,
	TProductMeetingPointDetailsSliceState
>(connectProductPage(ProductPageElements), {
	selector: state => ({
		productMeetingPointDetails: state.productMeetingPointDetails,
	}),
});

export default withRouter(ProductPage);
