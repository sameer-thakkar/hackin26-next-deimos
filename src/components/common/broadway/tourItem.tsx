import React, { useEffect, useRef } from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer/src/constants/colors';

import { trackEvent } from 'Utils/analytics';
import { isElementInViewport } from 'Utils/gen';
import PlatformUtils from 'Utils/platformUtils';
import { moveContainer } from 'Utils/scrollUtils';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const TourSlotsWrapper = styled.div<{
	$isHighlighted?: boolean;
	$isHovered?: boolean;
	isSoldOut?: boolean;
}>`
	border: 0.0625rem solid ${colors.GREY.E2};
	border-radius: 0.375rem;
	cursor: pointer;
	width: 100%;
	margin-bottom: 0.75rem;
	padding: 1rem 1.25rem;
	display: flex;
	justify-content: space-between;
	${({ $isHighlighted }) =>
		$isHighlighted &&
		`
		border-color:${colors.PURPS_LEVEL[10]};
		background-color:${colors.PURPS_LEVEL[10]}
		`}
	${({ isSoldOut }) =>
		isSoldOut &&
		`
			cursor: default;
			pointer-events:none;
			background-color: ${COLORS.GRAY.G7}
		`};
	.tour-description-wrapper {
		max-width: 50%;
		user-select: none;
	}
	.tour-timeslots-wrapper {
		color: ${COLORS.GRAY.G3};
		user-select: none;
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_PRODUCT_CARD)};
		@media (max-width: 768px) {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_PRODUCT_CARD)}
		}
	}

	${({ $isHovered }) => $isHovered && `border: 1px solid #8000FF;`}

	@media (max-width: 768px) {
		padding: 0.75rem;
		margin-bottom: 0.75rem;
	}
`;

const MainContentStyling = styled.span<{
	$isHighlighted?: boolean;
}>`
	color: ${({ $isHighlighted }) =>
		$isHighlighted ? colors.PURPS : colors.GREY_DS.G2};
	display: inline-block !important;
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
	@media (max-width: 768px) {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)}
	}
`;

const TourItem = ({
	isSoldOut,
	isHighlighted,
	hoveredTour,
	setHoveredTour,
	tour,
	slotClickHandler,
	variantName,
	getTimeSlotList,
	timeSlots,
	filteredTime,
	showTour,
	selectedTourId,
	isExperiment,
	index,
}: any) => {
	const tourItemRef = useRef(null) as any;

	useEffect(() => {
		if (!tourItemRef.current || !selectedTourId || !isExperiment) return;
		if (
			tour?.id === selectedTourId &&
			!isElementInViewport(
				tourItemRef.current,
				PlatformUtils.isDesktop() ? 76 : 376,
				selectedTourId ? 76 : 0,
			)
		) {
			moveContainer(window, tourItemRef.current, 450);
		}
	}, [tourItemRef, selectedTourId, tour, isExperiment]);

	return (
		<TourSlotsWrapper
			isSoldOut={isSoldOut}
			$isHighlighted={isHighlighted && !isSoldOut}
			$isHovered={Number(tour.id) === Number(hoveredTour)}
			onMouseEnter={() => {
				if (isExperiment) {
					setHoveredTour(tour.id);
					if (PlatformUtils.isDesktop()) {
						trackEvent({
							eventName: 'Section Hovered',
							'Hovered On': 'Section List',
							'Seat Section': tour?.name,
						});
					}
				}
			}}
			className='broadway-tour-item'
			onMouseLeave={() => isExperiment && setHoveredTour(null)}
			onClick={() => {
				slotClickHandler(tour);
				if (isExperiment) {
					setHoveredTour(null);
					trackEvent({
						eventName: 'Broadway Section Selected',
						'Tour ID': selectedTourId,
						'Seat Section': tour.name,
						'Selected On': 'Section List',
					});
				}
			}}
			data-qa-marker={`broadway-tour-item-${index}`}
			ref={tourItemRef}
		>
			<div className='tour-description-wrapper'>
				<div className='tour-name'>
					<MainContentStyling
						className='block'
						$isHighlighted={isHighlighted && !isSoldOut}
					>
						{variantName}
					</MainContentStyling>
				</div>
			</div>
			<div className='tour-timeslots-wrapper'>
				{isSoldOut
					? strings.BROADWAY_SELECT.SLOT_UNAVAILABLE
					: getTimeSlotList(
							timeSlots,
							filteredTime,
							showTour,
							tour,
							isHighlighted,
					  )}
			</div>
		</TourSlotsWrapper>
	);
};

export default TourItem;
