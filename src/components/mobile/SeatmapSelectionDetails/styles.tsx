import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import { SEATMAP_DATE_TIME_DRAWER_ANIMATION_TIME } from 'Constants/constants';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const SeatsOverlayWrapper = styled.div<{ isExpanded: boolean }>`
	background: ${({ isExpanded }) =>
		isExpanded ? `rgba(100, 100, 100, 0.5)` : `rgba(0, 0, 0, 0)`};
	transition: background ${SEATMAP_DATE_TIME_DRAWER_ANIMATION_TIME}ms ease-out;
	${({ isExpanded }) =>
		isExpanded &&
		`position: fixed;
			top: 0;
			bottom: 0;
			width: 100%;
			z-index: 104;
		`};
`;

export const SeatsColumnWrapper = styled.div<{
	collapsed: boolean;
	close: boolean;
}>`
	@keyframes openAnimation {
		from {
			transform: translateY(100%);
		}
		to {
			transform: translateY(0);
		}
	}
	@keyframes closeAnimation {
		from {
			height: '48.5rem';
		}
		to {
			height: 0;
		}
	}
	overflow: hidden;
	position: fixed;
	bottom: 0;
	width: 100%;
	border-top: solid 0.1rem ${colors.GREY.E2};
	background-color: white;
	text-align: center;
	display: flex;
	flex-direction: column;
	justify-content: flex-end;
	height: ${({ collapsed }) => (collapsed ? '6.8rem' : '48.5rem')};
	border-top-left-radius: ${({ collapsed }) => !collapsed && '2rem'};
	border-top-right-radius: ${({ collapsed }) => !collapsed && '2rem'};
	border-top-right-radius: ${({ collapsed }) => !collapsed && '2rem'};
	animation: ${({ close }) =>
		close
			? `closeAnimation ${SEATMAP_DATE_TIME_DRAWER_ANIMATION_TIME}ms ease-out`
			: `openAnimation ${SEATMAP_DATE_TIME_DRAWER_ANIMATION_TIME}ms ease-out`};
	transition: all ${SEATMAP_DATE_TIME_DRAWER_ANIMATION_TIME}ms ease-out;
`;

export const SelectedSeatsDescription = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
	color: ${colors.GREY.G3};
	text-align: start;
`;

export const SelectionDetailsHeaderWrapper = styled.div<{
	collapsed: boolean;
}>`
	padding: 1.6rem 2.4rem 2rem;
	display: ${({ collapsed }) => (collapsed ? 'none' : 'flex')};
	flex-direction: column;
	gap: 0.8rem;
	align-items: flex-start;
	width: 100%;
	.container {
		display: flex;
		align-items: flex-start;
		width: 100%;
		width: 7.6rem;
		height: 4.8rem;
		img {
			margin-right: 0.8rem;
		}
	}
`;

export const SelectionDetailsHeader = styled.div`
	display: flex;
	flex-direction: column;
	align-items: flex-start;
	justify-content: center;
	.tour-name {
		margin-bottom: 0.6rem;
		max-width: 21rem;
		overflow: hidden;
		white-space: nowrap;
		text-overflow: ellipsis;
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_LARGE)}
	}
`;

export const CloseIconContainer = styled.div<{
	isTwoPart?: boolean;
	isOpen?: boolean;
}>`
	position: absolute;
	display: ${({ isOpen }) => (isOpen ? 'flex' : 'none')};
	justify-content: center;
	align-items: center;
	cursor: pointer;
	width: 2rem;
	height: 2rem;
	top: 1.6rem;
	right: ${({ isTwoPart }) => (isTwoPart ? '2.667rem' : '2.733rem')};
	svg {
		width: 1.333rem;
		height: 1.333rem;
	}
`;
