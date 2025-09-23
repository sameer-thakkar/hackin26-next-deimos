import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { Conditional } from '@headout/espeon/components/common/Conditional';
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

import {
	Header,
	HeaderDateItem,
	HeaderMonthItem,
	SingleTimeSlotContainer,
	VariantDetailsCard,
} from 'Components/common/DvtPicker/styles';
import ReviewsSection from 'Components/common/hopOnHopOff/contentSections/reviews';
import { ImageGalleryWrapper } from 'Components/common/hopOnHopOff/imageGallery/style';
import { VariantSelectorWrapper } from 'Components/common/hopOnHopOff/variantCards/style';
import { DetailsSection } from 'Components/common/newSelectScreen/newSelectPageContent';
import {
	ScrollableTabsContentWrapper,
	TabName,
	TabNamesContent,
	TabNamesWrapper,
} from 'Components/common/scrollableTabs/style';
import { getTimeInvMap } from 'Components/desktop/timeListDropdown';
import { DetailsWrapper } from 'Components/mobile/newSelectPage/details/style';

import { useDvtPicker } from 'Hooks/useDvtPicker';
import { isHeadoutHost } from 'Utils/hostUtils';
import { getHost, getPricing, getProduct } from 'Utils/stateUtils';

import TYPE_LABELS from 'Static/typography/labels';

import { SelectionSection } from '../components/selectionSection';

const ContentSectionWrapper = styled.div`
	width: 50rem;
	display: flex;
	flex-direction: column;
	gap: 2rem;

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
		margin: 0 !important;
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

interface ContentSectionProps {
	handleNextClick: (
		from: 'Booking Itinerary Card' | 'Tour Selection Bar',
	) => void;
	showErrorWhenNoVariantSelection: boolean;
	onVariantSelect: () => void;
	highlightTimeSelection: boolean;
	toggleHighlightTimeSelection: (shouldHighlight: boolean) => void;
	onSectionViewed: (sectionName: string) => void;
	clickToActionLoadingState?: boolean;
}

const ContentSection = ({
	handleNextClick,
	showErrorWhenNoVariantSelection,
	onVariantSelect,
	highlightTimeSelection,
	toggleHighlightTimeSelection,
	clickToActionLoadingState = false,
}: ContentSectionProps) => {
	const { query } = useRouter();
	const { id } = query;

	const { pricing, product, host } = useSelector(state => ({
		pricing: getPricing(state, id),
		product: getProduct(state, id),
		host: getHost(state),
	}));

	const {
		selectedTourId,
		resetTime,
		resetVariant,
		timeSlots,
		variantList: sortedVariantList,
		selectedTime,
	} = useDvtPicker();

	const onDateChange = (selectedDate: string) => {
		if (
			timeSlots.length > 1 &&
			(selectedTourId || sortedVariantList.length === 1)
		) {
			resetVariant(selectedDate);
			const timeInventoryMap = getTimeInvMap(
				product,
				pricing,
				selectedDate,
				selectedTourId,
			);
			const selectedTimeInventory = timeInventoryMap?.find(
				(item: any) => item.startTime === selectedTime,
			);
			if (!selectedTimeInventory) {
				resetTime(Number(selectedTourId));
			}
			return;
		}

		resetTime(Number(selectedTourId));
		resetVariant(selectedDate);
	};

	return (
		<ContentSectionWrapper>
			<SelectionSection
				id={String(id)}
				onDateChange={onDateChange}
				handleNextClick={handleNextClick}
				showErrorWhenNoVariantSelected={showErrorWhenNoVariantSelection}
				onVariantSelect={onVariantSelect}
				highlightTimeSelection={highlightTimeSelection}
				toggleHighlightTimeSelection={toggleHighlightTimeSelection}
				clickToActionLoadingState={clickToActionLoadingState}
			/>
			<Conditional if={!isHeadoutHost(host)}>
				<DetailsSection
					tgid={Number(id)}
					heroImageDimension={{
						width: 458,
						height: 326,
					}}
					imageDimensions={{
						width: 159,
						height: 159,
					}}
				/>
				<ReviewsSection tgid={Number(id)} />
			</Conditional>
		</ContentSectionWrapper>
	);
};

export default ContentSection;
