import type { RefObject } from 'react';
import React, { useCallback, useEffect, useRef } from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import { trackEvent } from 'Utils/analytics';
import { isElementInViewport } from 'Utils/gen';
import { moveContainer } from 'Utils/scrollUtils';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import { BroadwayMinimap } from './broadwayMinimap';

const TourSlotsWrapper = styled.div<{
	$isHighlighted?: boolean;
	$isHovered?: boolean;
	$isSoldOut?: boolean;
}>`
	display: flex;
	gap: 12px;
	box-shadow: 0px 2px 6px 0px #0000000d;
	box-shadow: ${({ $isSoldOut }) =>
		$isSoldOut ? 'none' : ' 0px 2px 6px 0px #0000000d'};

	border: ${({ $isHighlighted, $isSoldOut }) =>
		$isSoldOut
			? 'none'
			: `1px solid ${$isHighlighted ? '#7300E5' : colors.GREY['E2']}`};

	background: ${({ $isSoldOut }) => ($isSoldOut ? '#fafafa' : 'inherit')};
	padding: 8px;
	border-radius: 12px;

	.tour-description-wrapper {
		display: flex;
		width: 100%;
		gap: 12px;
		justify-content: space-between;
		.tour-selector {
			height: 18px;
			width: 18px;
			flex-shrink: 0;
			border-radius: 50%;

			border: 1px solid
				${({ $isHighlighted, $isSoldOut }) => {
					switch (true) {
						case $isSoldOut:
							return colors.GREY['E2'];
						case $isHighlighted:
							return '#7300E5';
						default:
							return colors.GREY.C4;
					}
				}};

			background: ${({ $isHighlighted, $isSoldOut }) => {
				switch (true) {
					case $isSoldOut:
						return colors.GREY_DS.G7;
					case $isHighlighted:
						return '#7300E5';
					default:
						return colors.WHITE;
				}
			}};

			margin-top: 2px;
			position: relative;
			::after {
				content: '';
				position: absolute;
				background ${({ $isSoldOut }) =>
					$isSoldOut ? colors.GREY_DS.G7 : colors.WHITE};
				height: 7.2px;
				width: 7.2px;
				border-radius: 50%;
				top: 50%;
				left: 50%;
				transform: translate(-50%, -50%);
			}
		}
	}

	.tour-content {
		display: flex;
		width: 100%;
		flex-direction: column;
		justify-content: space-between;

		.tour-timeslots-wrapper {
			margin-bottom: 0.25rem;
			${({ $isSoldOut }) =>
				$isSoldOut &&
				getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)};
			color: ${({ $isSoldOut }) => ($isSoldOut ? colors.GREY['88'] : 'inherit')};
		}
	}
`;

const MainContentStyling = styled.div<{
	$isHighlighted?: boolean;
	$isSoldOut?: boolean;
}>`
	color: ${({ $isSoldOut }) =>
		$isSoldOut ? colors.GREY['88'] : colors.GREY_DS.G2};
	display: -webkit-box;
	-webkit-box-orient: vertical;
	-webkit-line-clamp: 4;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: normal;
	${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_LARGE)};
`;

export const ExperimentalTourItem = ({
	isSoldOut,
	isHighlighted,
	hoveredTour,
	tour,
	slotClickHandler,
	variantName,
	getTimeSlotList,
	timeSlots,
	filteredTime,
	showTour,
	selectedTourId,
	isExperiment,
	svgData,
	index,
}: any) => {
	const tourItemRef: RefObject<HTMLDivElement> = useRef(null);

	const onTourSlotClick = useCallback(() => {
		if (isSoldOut) return;
		slotClickHandler(tour);
		if (isExperiment) {
			trackEvent({
				eventName: 'Broadway Section Selected',
				'Tour ID': selectedTourId,
				'Seat Section': tour.name,
				'Selected On': 'Section List',
			});
		}
	}, [isSoldOut, slotClickHandler, tour, isExperiment, selectedTourId]);

	const renderPrice = useCallback(() => {
		if (isSoldOut) {
			return strings.BROADWAY_SELECT.SLOT_UNAVAILABLE;
		}
		return getTimeSlotList(
			timeSlots,
			filteredTime,
			showTour,
			tour,
			isHighlighted,
		);
	}, [
		isSoldOut,
		getTimeSlotList,
		timeSlots,
		filteredTime,
		showTour,
		tour,
		isHighlighted,
	]);

	useEffect(() => {
		if (
			!tourItemRef.current ||
			!selectedTourId ||
			!isExperiment ||
			!(tour?.id === selectedTourId) ||
			isElementInViewport(
				tourItemRef.current,
				64,
				selectedTourId ? 76 : 0,
			)
		)
			return;

		moveContainer(window, tourItemRef.current, 64);
	}, [tourItemRef, selectedTourId, tour, isExperiment]);

	return (
		<TourSlotsWrapper
			$isSoldOut={isSoldOut}
			$isHighlighted={isHighlighted && !isSoldOut}
			$isHovered={Number(tour.id) === Number(hoveredTour)}
			className='broadway-tour-item'
			onClick={onTourSlotClick}
			ref={tourItemRef}
			data-qa-marker={`broadway-tour-item-${index}`}
		>
			<BroadwayMinimap
				isSoldOut={isSoldOut}
				selectedTourId={tour.id}
				svgData={svgData}
			/>
			<div className='tour-content'>
				<div className='tour-description-wrapper'>
					<div className='tour-name'>
						<MainContentStyling
							className='block'
							$isHighlighted={isHighlighted && !isSoldOut}
							$isSoldOut={isSoldOut}
						>
							{variantName}
						</MainContentStyling>
					</div>
					<div className='tour-selector' />
				</div>
				<div className='tour-timeslots-wrapper'>{renderPrice()}</div>
			</div>
		</TourSlotsWrapper>
	);
};
