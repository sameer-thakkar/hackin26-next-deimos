import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

import {
	CardWrapper,
	ImageWrapper,
} from 'Containers/common/hohoExperiencePage/AttractionsCarousel/attractionCard/styles';
import {
	CarouselContainer,
	CarouselSection,
	HeadingContainer,
} from 'Containers/common/hohoExperiencePage/AttractionsCarousel/styles';
import RoutesSection from 'Containers/common/hohoExperiencePage/routesSection';

import { useDvtPicker } from 'Components/common/DvtPicker';
import {
	Header,
	HeaderDateItem,
	HeaderMonthItem,
	SingleTimeSlotContainer,
	VariantDetailsCard,
} from 'Components/common/DvtPicker/styles';
import HopOnHopOffInclusionsSection from 'Components/common/hopOnHopOff/contentSections/inclusions';
import HopOnHopOffReviewsSection from 'Components/common/hopOnHopOff/contentSections/reviews';
import { ImageGalleryWrapper } from 'Components/common/hopOnHopOff/imageGallery/style';
import { VariantSelectorWrapper } from 'Components/common/hopOnHopOff/variantCards/style';
import { NewSelectPageDetailsSection } from 'Components/common/newSelectScreen/newSelectPageContent';
import ScrollableTabs from 'Components/common/scrollableTabs';
import {
	ScrollableTabsContentWrapper,
	TabName,
	TabNamesContent,
	TabNamesWrapper,
} from 'Components/common/scrollableTabs/style';
import HopOnHopOffDetailsSection from 'Components/mobile/newSelectPage/details';
import { DetailsWrapper } from 'Components/mobile/newSelectPage/details/style';

import { trackEvent } from 'Utils/analytics';
import {
	getItineraries,
	getProduct,
	getSelectPageExperimentFlow,
} from 'Utils/stateUtils';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { strings } from 'Constants/strings';

import TYPE_LABELS from 'Static/typography/labels';

import { Divider } from '../components/Divider';
import { SelectionSection } from '../components/selectionSection';

const ContentSection = styled.div`
	width: 50rem;

	${ScrollableTabsContentWrapper} {
		overflow-x: visible;
		gap: 2rem;
	}

	${TabNamesWrapper} {
		align-self: flex-start;
		box-shadow: 0px 1px 4px 0px #1111110d;
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		width: 100%;
		z-index: 100; // higher than the dropdown
		visibility: hidden;
		opacity: 0;
		transition: visibility 0s, opacity 0.25s ease-in-out;
		height: 0;
	}

	${TabNamesContent} {
		width: 75rem;
		margin: 0 auto;
	}

	${TabName} {
		padding: 0.5rem;
		border-radius: 0.5rem;
	}

	${TabName}:active {
		transform: scale(0.98);
		transition: transform 0.25s ease-in-out;
		background-color: ${COLORS.GRAY.G7} !important;
	}

	${TabName}:hover {
		background-color: ${COLORS.GRAY.G8};
		color: ${COLORS.GRAY.G3};
		transition: background-color 0.25s ease-in-out;
	}

	${Header} {
		justify-content: flex-start;

		.date-header-item {
			margin-right: 0;
		}

		.more-dates {
			height: 4.4375rem;
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)};
		}
	}

	${TabNamesWrapper} {
		margin-bottom: 0;
	}

	${HeaderDateItem} {
		width: 3.5rem;
		.item {
			padding: 0.375rem 0.625rem 0.5rem;
			width: 3.5rem;
		}

		.item .price {
			height: 13px;
			margin-top: 0.25rem;
		}
	}

	${HeaderMonthItem} {
		height: 71px;
		margin-left: 0;
		margin-right: 0.25rem;
		background-color: ${COLORS.GRAY.G7};
		.month-name {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)};
		}
	}

	${VariantSelectorWrapper} {
		padding-bottom: 0;
		.header {
			margin-left: 0;
		}

		.variants {
			margin-bottom: 0;
			scroll-margin-top: 10rem;
		}

		.single-time-slot-operating-hrs {
			margin-left: 0;
		}
	}

	${VariantDetailsCard} {
		border-color: ${COLORS.PURPS_LEVEL[40]};
	}

	${CarouselContainer} {
		width: 50rem;
		margin-bottom: 0;
	}

	${HeadingContainer} {
		width: 50rem;
	}

	${SingleTimeSlotContainer} {
		margin-top: 2rem;
		margin-left: 0 !important;
	}

	${CarouselSection} {
		margin-bottom: 2.5rem;
	}

	${CardWrapper} {
		width: 9.3125rem;
	}

	${ImageWrapper} {
		height: 100%;
	}

	${DetailsWrapper} {
		width: 50rem !important;
	}

	${ImageGalleryWrapper} {
		.image-wrapper {
			width: 9.9375rem;
			height: 9.9375rem;
		}

		& > .image-wrapper:first-child {
			width: 28.625rem;
			height: 20.375rem;
		}
	}
`;

interface HopOnHopOffContentSectionProps {
	showHoHoExperimentV2: boolean;
	showHopOnHopOffRevampExperiment: boolean;
	openCalendar: () => void;
	handleNextClick: (
		from: 'Booking Itinerary Card' | 'Tour Selection Bar',
	) => void;
	showErrorWhenNoVariantSelection: boolean;
	onVariantSelect: () => void;
	highlightTimeSelection: boolean;
	toggleHighlightTimeSelection: (shouldHighlight: boolean) => void;
	onSectionViewed: (sectionName: string) => void;
}

const HopOnHopOffContentSection = ({
	showHoHoExperimentV2,
	showHopOnHopOffRevampExperiment,
	openCalendar,
	handleNextClick,
	showErrorWhenNoVariantSelection,
	onVariantSelect,
	highlightTimeSelection,
	toggleHighlightTimeSelection,
	onSectionViewed,
}: HopOnHopOffContentSectionProps) => {
	const { query } = useRouter();
	const { id } = query;

	const { itineraries: routes } = useSelector(
		state => getItineraries(state, id) ?? {},
	);

	const isSelectPageExperimentalFlow = useSelector(state =>
		getSelectPageExperimentFlow(state, id),
	);

	const { timeSlots, sortedVariantList } = useDvtPicker();

	let TABS = showHopOnHopOffRevampExperiment
		? [
				strings.HOHO.CONTENT_TABS.Selections,
				strings.HOHO.CONTENT_TABS.Routes,
				strings.HOHO.CONTENT_TABS.Inclusions,
				strings.HOHO.CONTENT_TABS.Details,
				strings.HOHO.CONTENT_TABS.Reviews,
		  ]
		: [
				strings.HOHO.CONTENT_TABS.Inclusions,
				strings.HOHO.CONTENT_TABS.Routes,
				strings.HOHO.CONTENT_TABS.Details,
				strings.HOHO.CONTENT_TABS.Reviews,
		  ];
	const product = useSelector(state => getProduct(state, id));

	const { selectedTourId, resetTime, resetVariant } = useDvtPicker();

	const { reviewsDetails, topReviews } = product;
	const { showRatings } = reviewsDetails;

	if (!(showRatings && topReviews && topReviews.length > 0)) {
		TABS = TABS.filter(tab => tab !== strings.HOHO.CONTENT_TABS.Reviews);
	}
	if (!routes || !routes.length) {
		TABS = TABS.filter(tab => tab !== strings.HOHO.CONTENT_TABS.Routes);
	}

	const onTabClicked = (tabName: string, index: number) => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.INFORMATION_TAB_CLICKED,
			[ANALYTICS_PROPERTIES.INFORMATION_HEADING]: tabName,
			[ANALYTICS_PROPERTIES.RANKING]: index + 1,
		});
	};

	useEffect(() => {
		if (!showHopOnHopOffRevampExperiment) {
			return;
		}
		let threshold = 0.36;

		if (
			document.getElementById('hoho-banner')?.getBoundingClientRect()
				?.height
		) {
			threshold =
				56.64 /
				(document.getElementById('hoho-banner')?.getBoundingClientRect()
					?.height ?? 1);
		}

		const observer = new IntersectionObserver(
			([e]) => {
				const tabsElement = document.getElementById(
					'tab-names-wrapper hop-on-hop-off-tabs',
				);
				if (e.isIntersecting) {
					if (tabsElement) {
						tabsElement.style.visibility = 'hidden';
						tabsElement.style.opacity = '0';
						tabsElement.style.height = '0';
					}
				} else {
					if (tabsElement) {
						tabsElement.style.visibility = 'visible';
						tabsElement.style.opacity = '1';
						tabsElement.style.height = '3.25rem';
					}
				}
			},
			{ threshold },
		);
		if (document.getElementById('hoho-banner'))
			observer.observe(document.getElementById('hoho-banner') as Element);
		return () => {
			observer.disconnect();
		};
	}, [showHopOnHopOffRevampExperiment]);

	const onDateChange = (selectedDate: string) => {
		if (
			timeSlots.length > 1 &&
			(selectedTourId || sortedVariantList.length === 1)
		) {
			resetVariant(selectedDate);
			return;
		}

		resetTime(Number(selectedTourId));
		resetVariant(selectedDate);
	};

	const tabs = [
		{
			name: strings.HOHO.CONTENT_TABS.Selections,
			content: (
				<SelectionSection
					showHoHoExperimentV2={showHoHoExperimentV2}
					showHopOnHopOffRevampExperiment={
						showHopOnHopOffRevampExperiment
					}
					id={String(id)}
					onDateChange={onDateChange}
					handleNextClick={handleNextClick}
					openCalendar={openCalendar}
					showErrorWhenNoVariantSelected={
						showErrorWhenNoVariantSelection
					}
					onVariantSelect={onVariantSelect}
					highlightTimeSelection={highlightTimeSelection}
					toggleHighlightTimeSelection={toggleHighlightTimeSelection}
				/>
			),
		},
		{
			name: 'Routes',
			content: routes?.length > 0 && (
				<Divider>
					<RoutesSection
						imageDimensions={{
							width: 149,
							height: 92,
						}}
						showHopOnHopOffRevampExperiment={
							showHopOnHopOffRevampExperiment
						}
					/>
				</Divider>
			),
		},
		...(!isSelectPageExperimentalFlow?.desktop
			? [
					{
						name: 'Inclusions',
						content: (
							<Divider>
								<HopOnHopOffInclusionsSection
									tgid={Number(id)}
								/>
							</Divider>
						),
					},
			  ]
			: []),

		{
			name: 'Details',
			content: isSelectPageExperimentalFlow?.desktop ? (
				<NewSelectPageDetailsSection
					tgid={Number(id)}
					showHopOnHopOffRevampExperiment={
						showHopOnHopOffRevampExperiment
					}
					heroImageDimension={{
						width: 458,
						height: 326,
					}}
					imageDimensions={{
						width: 159,
						height: 159,
					}}
				/>
			) : (
				<HopOnHopOffDetailsSection
					tgid={Number(id)}
					showHopOnHopOffRevampExperiment={
						showHopOnHopOffRevampExperiment
					}
					heroImageDimension={{
						width: 458,
						height: 326,
					}}
					imageDimensions={{
						width: 159,
						height: 159,
					}}
				/>
			),
		},
		{
			name: 'Reviews',
			content: (
				<HopOnHopOffReviewsSection
					tgid={Number(id)}
					showHopOnHopOffRevampExperiment={
						showHopOnHopOffRevampExperiment
					}
				/>
			),
		},
	];

	return (
		<ContentSection>
			<ScrollableTabs
				id='hop-on-hop-off-tabs'
				tabNames={TABS}
				isMobile={false}
				onClickCallback={onTabClicked}
				tabs={tabs}
				onSectionViewed={onSectionViewed}
				isSelectPageExperimentalFlow={isSelectPageExperimentalFlow}
			/>
		</ContentSection>
	);
};

export default HopOnHopOffContentSection;
