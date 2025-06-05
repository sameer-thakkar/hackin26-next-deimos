/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import { SEATMAP_DATE_TIME_DRAWER_ANIMATION_TIME } from 'Constants/constants';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const SeatsSelectionOverlayWrapper = styled.div<{ isOpen: boolean }>`
	z-index: 998;
	width: 100vw;
	left: 0;
	position: fixed;
	background: ${({ isOpen }) =>
		isOpen ? `rgba(100, 100, 100, 0.5)` : `rgba(0, 0, 0, 0)`};
	transition: background ${SEATMAP_DATE_TIME_DRAWER_ANIMATION_TIME}ms ease-out;
	${({ isOpen }) =>
		isOpen &&
		`
			top: 0;
			bottom: 0;
		`};
`;

export const SeatmapDateTimeSelectionWrapper = styled.div<{
	transitionType: string;
}>`
	@keyframes fromCalendar {
		from {
			max-height: 85vh;
			height: 76vh;
			height: calc(var(--1dvh, 1vh) * 85);
			height: 85dvh;
		}
		to {
			height: 30.125rem;
		}
	}
	@keyframes fromZero {
		from {
			height: 0;
		}
		to {
			height: 30.125rem;
		}
	}
	@keyframes toCalendar {
		0% {
			height: 30.125rem;
			z-index: 300000;
		}
		99% {
			z-index: 300000;
		}
		100% {
			max-height: 85vh;
			height: 76vh;
			height: calc(var(--1dvh, 1vh) * 85);
			height: 85dvh;
			z-index: 200001;
			display: none;
		}
	}
	@keyframes toZero {
		from {
			height: 30.125rem;
		}
		to {
			height: 0;
		}
	}
	animation: ${({ transitionType }) => {
		if (!transitionType) return '';
		if (transitionType === 'fromZero')
			return `${transitionType} 400ms cubic-bezier(0.7,0,0.3,1) forwards`;
		if (transitionType === 'toZero')
			return `${transitionType} 250ms cubic-bezier(0.7,0,1,1) forwards`;
		return `${transitionType} 300ms cubic-bezier(0.7,0,0.3,1) forwards`;
	}};
	z-index: 200001;
	overflow: hidden;
	position: fixed;
	bottom: 0;
	left: 0;
	width: 100vw;
	height: 0;
	border-top: solid 0.0625rem ${colors.GREY.E2};
	background-color: white;
	text-align: center;
	display: flex;
	flex-direction: column;
	border-top-left-radius: 1.25rem;
	border-top-right-radius: 1.25rem;
	max-height: 75vh !important;
	overflow-y: auto;
`;

export const LoaderContainer = styled.div`
	width: 100%;
	height: 100%;
	display: flex;
	justify-content: center;
	align-items: center;
`;

export const DatesContainer = styled.div`
	height: 6.5rem;
	border-top-left-radius: 1.25rem;
	border-top-right-radius: 1.25rem;
	padding: 1rem;
	background: linear-gradient(180deg, ${colors.WHITE} 0%, #f5f5f5 100%);
	.date-list-container {
		height: 4rem;
		padding: 0;
		justify-content: space-between;
		align-items: flex-start;
		.more-dates-button {
			width: 3.625rem;
			height: 4rem;
		}
	}
`;

export const TimeContainer = styled.div`
	min-height: 14.0625rem;
	max-height: 70vh;
	padding: 1.5rem 1rem;
	display: flex;
	flex-direction: column;
	align-items: flex-start;
	flex-grow: 1;
	position: relative;
	.heading {
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_LARGE)}
		color: black;
		margin-bottom: 1rem;
	}
`;

export const BroadwaySelectionContainer = styled.div<{ isOpen?: boolean }>`
	min-height: 245px;
`;

export const BroadwaySelectionLoaderContainer = styled.div`
	height: 100%;
	width: 100%;
	display: flex;
	justify-content: center;
	z-index: 1000000;
	align-items: center;
	position: fixed;
	top: 0;
	background-color: white;
	left: 0;
`;

export const CalendarContainer = styled.div<{ zIndex: number }>`
	z-index: ${({ zIndex }) => zIndex};
	position: fixed;
	top: 0;
	left: 0;
	width: 100vw;
	height: 100vh;
`;

export const CalendarWrapper = styled.div`
	bottom: 0;
	left: 0;
	width: 100%;
	height: 85vh;
	z-index: 1000000;
	overflow: scroll;
`;
