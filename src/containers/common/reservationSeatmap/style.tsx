import styled from 'styled-components';

import { COLORS } from '@headout/fresh-aer';

export const SeatmapContainer = styled.div<{
	$seatSelector?: string;
	$seatsCount?: number;
	$highlighterPosition?: { x?: number; y?: number };
	$highlightSize: number;
	$tickContainerSize: number;
	$sectionColor: string;
	$uid?: string;
	$pulsateHighlighter?: boolean;
}>`
	@keyframes animateSeats {
		from {
			background-color: initial;
			z-index: initial;
			opacity: initial;
		}
		to {
			fill: ${({ $sectionColor }) => $sectionColor};
		}
	}
	@keyframes highlighterFadeIn {
		from {
			opacity: 0;
		}
		to {
			opacity: 1;
		}
	}
	@keyframes ${({ $uid }) => `pulsateHighlighter${$uid ?? ''}`} {
		0% {
			opacity: 0;
		}
		32% {
			opacity: 0;
		}
		33% {
			opacity: 1;
			transform: ${({ $highlighterPosition }) =>
					`translate(${$highlighterPosition?.x}px, ${$highlighterPosition?.y}px)`}
				scale(1);
		}
		100% {
			opacity: 0;
			transform: ${({ $highlighterPosition }) =>
					`translate(${$highlighterPosition?.x}px, ${$highlighterPosition?.y}px)`}
				scale(2);
		}
	}

	width: 100%;
	height: 100%;
	position: relative;

	&::before,
	&::after {
		content: '';
		position: absolute;
		width: ${({ $highlightSize }) => `${$highlightSize}px`};
		height: ${({ $highlightSize }) => `${$highlightSize}px`};
		left: ${({ $highlightSize }) => `-${$highlightSize / 2}px`};
		top: ${({ $highlightSize }) => `-${$highlightSize / 2}px`};
		transform: ${({ $highlighterPosition }) =>
			`translate(${$highlighterPosition?.x}px, ${$highlighterPosition?.y}px)`};
		border-radius: 100%;
		border: 0.1206rem solid ${({ $sectionColor }) => $sectionColor};
		opacity: 0;
		z-index: 5;
	}
	&::before {
		background: ${({ $sectionColor }) => `${$sectionColor}30`};
		animation: highlighterFadeIn 300ms cubic-bezier(0.6, 0, 0.4, 1) 600ms
			forwards;
		box-shadow: 0 0 100rem 100rem ${COLORS.GRAY.G7}40;
	}
	&::after {
		z-index: 10;
		opacity: 0;
		animation: ${({ $uid, $pulsateHighlighter }) =>
				$pulsateHighlighter && `pulsateHighlighter${$uid ?? ''}`}
			1.5s ease-in-out 1.5s infinite;
	}

	svg:not(.seatmap-tick-svg) {
		width: 100%;
		height: 100%;
		position: absolute;
		z-index: 0;
	}
	.tick-container {
		width: ${({ $tickContainerSize }) => `calc(${$tickContainerSize}px)`};
		height: ${({ $tickContainerSize }) => `calc(${$tickContainerSize}px)`};
		position: absolute;
		z-index: 30;
		display: flex;
		justify-content: center;
		align-items: center;
		opacity: 0;
		animation: highlighterFadeIn 400ms cubic-bezier(0.6, 0, 0.4, 1) 1.1s
			forwards;
	}
	${({ $seatSelector }) => `
		${$seatSelector} {
			z-index: 100;
			animation: animateSeats 400ms cubic-bezier(0.6, 0, 0.4, 1) 1.1s forwards;
		}
	`}
`;

export const ZoomControlPanel = styled.div<{
	$toggleMinimap: boolean;
	$showMinimap: boolean;
}>`
	@keyframes minimapFadeIn {
		from {
			opacity: 0;
		}
		to {
			opacity: 1;
		}
	}
	@keyframes minimapFadeOut {
		from {
			opacity: 1;
		}
		to {
			opacity: 0;
		}
	}
	display: flex;
	flex-direction: column;
	gap: 1.6rem;
	align-items: flex-end;
	position: absolute;
	right: 1.4rem;
	top: 1.4rem;
	z-index: 10;
	transition: transform 800ms cubic-bezier(0.7, 0, 0.3, 1);
	transform: ${({ $toggleMinimap, $showMinimap }) =>
		(!$showMinimap || !$toggleMinimap) && `translateY(-114px);`};
	@media (max-width: 768px) {
		transform: ${({ $toggleMinimap, $showMinimap }) =>
			(!$showMinimap || !$toggleMinimap) && `translateY(-144px);`};
	}
	& > * {
		border-radius: 0.4rem;
		background: ${COLORS.BRAND_COLORS.WHITE};
		box-shadow: 0 0.4rem 0.8rem 0 rgba(0, 0, 0, 0.12),
			0 -0.1rem 0.2rem 0 rgba(0, 0, 0, 0.08);
		width: 3.6rem;
		overflow: hidden;
	}
	button {
		flex-grow: 1;
		display: flex;
		justify-content: center;
		align-items: center;
		background: ${COLORS.BRAND_COLORS.WHITE};
		svg {
			width: 2rem;
			height: 2rem;
		}
	}
	.zoom {
		height: 7.6rem;
		display: flex;
		flex-direction: column;
	}
	.reset {
		height: 3.6rem;
	}
	.minimap {
		opacity: 0;
		animation: ${({ $toggleMinimap, $showMinimap }) =>
			$showMinimap &&
			($toggleMinimap
				? 'minimapFadeIn 800ms cubic-bezier(0.7, 0, 0.3, 1) forwards'
				: 'minimapFadeOut 800ms cubic-bezier(0.7, 0, 0.3, 1) backwards')};
	}
	.rzpp-preview {
		border-radius: 0.75rem;
		border-width: 1.5px !important;
	}
	${SeatmapContainer} {
		::after,
		::before {
			scale: 0.97;
		}
		& > * {
			transform: scale(0.9);
		}
	}
`;
