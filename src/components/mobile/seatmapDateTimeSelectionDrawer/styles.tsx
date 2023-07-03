import styled from 'styled-components';

import { getFontDetailsByLabel } from '@headout/aer';

import { SEATMAP_DATE_TIME_DRAWER_ANIMATION_TIME } from 'Constants/constants';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const SeatsSelectionOverlayWrapper = styled.div<{ isOpen: boolean }>`
	z-index: 200000;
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
			height: 85vh;
			height: calc(var(--dvh, 1vh) * 85);
			height: 85dvh;
		}
		to {
			height: 48.2rem;
		}
	}
	@keyframes fromZero {
		from {
			height: 0;
		}
		to {
			height: 48.2rem;
		}
	}
	@keyframes toCalendar {
		0% {
			height: 48.2rem;
			z-index: 300000;
		}
		99% {
			z-index: 300000;
		}
		100% {
			height: 85vh;
			height: calc(var(--dvh, 1vh) * 85);
			height: 85dvh;
			z-index: 200001;
			display: none;
		}
	}
	@keyframes toZero {
		from {
			height: 48.2rem;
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
	border-top: solid 0.1rem ${colors.GREY.E2};
	background-color: white;
	text-align: center;
	display: flex;
	flex-direction: column;
	border-top-left-radius: 2rem;
	border-top-right-radius: 2rem;
`;

export const LoaderContainer = styled.div`
	width: 100%;
	height: 100%;
	display: flex;
	justify-content: center;
	align-items: center;
`;

export const DatesContainer = styled.div`
	height: 11.2rem;
	border-top-left-radius: 2rem;
	border-top-right-radius: 2rem;
	padding: 2.4rem;
	background: linear-gradient(180deg, ${colors.WHITE} 0%, #f5f5f5 100%);
	.date-list-container {
		height: 6.4rem;
		padding: 0;
		justify-content: space-between;
		align-items: flex-start;
		.more-dates-button {
			width: 5.8rem;
			height: 6.4rem;
		}
	}
`;

export const TimeContainer = styled.div`
	min-height: 22.5rem;
	padding: 2.4rem;
	display: flex;
	flex-direction: column;
	align-items: flex-start;
	gap: 1.6rem;
	flex-grow: 1;
	.heading {
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_LARGE)}
		color: black;
	}
`;
