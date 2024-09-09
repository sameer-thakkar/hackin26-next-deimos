/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import { SectionHeading } from '../AttractionsCarousel/styles';

export const SectionWrapper = styled.div`
	width: 44.625rem;

	${SectionHeading} {
		padding-bottom: 1.5rem;
	}

	@media (max-width: 768px) {
		width: 100%;
		max-width: unset;
		padding: 0;
		${SectionHeading} {
			padding-bottom: 0.75rem;
		}

		.legend {
			display: flex;
			flex-direction: row;
			padding: 0.5rem;
			border-radius: 0 0 12px 12px;
			border: 1px solid ${COLORS.GRAY.G7};
			border-top: none;
			gap: 10px;
			margin-top: -8px;
			padding-top: 1rem;
			background-color: ${COLORS.GRAY.G8};
			.legend-item {
				display: flex;
				align-items: center;
				gap: 6px;
				.legend-text {
					${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_REGULAR)};
					font-weight: 400;
					color: ${COLORS.GRAY.G2};
				}
			}
		}
	}
`;

export const Button = styled.button`
	border-radius: 50%;
	padding: 0.4375rem;
	background: ${COLORS.GRAY.G8};
	border: 1px solid ${COLORS.GRAY.G7};
`;

export const Title = styled.div<{
	$showHoHoExperimentV2?: boolean;
	$elipsis?: boolean;
}>`
	${({ $showHoHoExperimentV2 }) =>
		$showHoHoExperimentV2
			? getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)
			: getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_LARGE)}
	${({ $elipsis }) =>
		$elipsis &&
		`
			white-space: nowrap;
			overflow: hidden;
			text-overflow: ellipsis;
		`}
`;

export const Description = styled.p<{
	$showHoHoExperimentV2?: boolean;
	$elipsis?: boolean;
}>`
	${({ $showHoHoExperimentV2 }) =>
		$showHoHoExperimentV2
			? getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)
			: getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_LARGE)}
	${({ $elipsis }) =>
		$elipsis &&
		`
			max-width: 60vw;
			white-space: nowrap;
			overflow: hidden;
			text-overflow: ellipsis;
		`}
`;

export const Subtext = styled.div<{ $showHoHoExperimentV2?: boolean }>`
	margin-top: 0.375rem;
	margin-bottom: 0.75rem;
	${({ $showHoHoExperimentV2 }) =>
		$showHoHoExperimentV2
			? getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_LARGE)
			: getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)}
`;

export const ExpandableSectionWrapper = styled.div<{
	$showHoHoExperimentV2?: boolean;
}>`
	display: flex;
	justify-content: space-between;
	align-items: center;
	cursor: pointer;
	gap: 0.75rem;
	${({ $showHoHoExperimentV2 }) =>
		$showHoHoExperimentV2 &&
		`
			margin-top: 1.25rem;
			padding-bottom: 1rem;
		`}

	.boarding-points-container {
		display: flex;
		gap: 0.5rem;

		${Subtext} {
			margin: 0 0 6px 0;
		}
	}
`;

export const DetailsWrapper = styled.div<{ $showHoHoExperimentV2?: boolean }>`
	display: flex;
	flex-direction: column;
	gap: 0.75rem;

	& > :not(:last-child) {
		border-bottom: 1px dashed ${COLORS.GRAY.G6};
	}

	@media (max-width: 768px) {
		padding-bottom: 1rem;

		${({ $showHoHoExperimentV2 }) =>
			$showHoHoExperimentV2 &&
			`
				padding-bottom: 0;
			`}
	}
`;

export const ModalContainer = styled.div`
	.route-details-modal-container {
		background: ${colors.BLACK}30;
		z-index: 100;
		padding: 0;
		margin: 0;
	}

	.core-modal-content.route-details-content-wrapper {
		display: block;
		max-height: 80vh;
		max-width: 63.5rem;
		width: 100%;
		margin: auto;
		height: 100%;
		min-width: fit-content;
		border-radius: 12px;
		overflow: hidden;
		animation: slideUp 0.5s cubic-bezier(0.7, 0, 0.3, 1);
		&.slide-out {
			animation: slideDown 0.5s cubic-bezier(0.7, 0, 0.3, 1);
		}
	}

	@keyframes slideUp {
		0% {
			transform: translateY(100vh);
		}
		100% {
			transform: translateY(0vh);
		}
	}
	@keyframes slideDown {
		0% {
			transform: translateY(0vh);
		}
		100% {
			transform: translateY(100vh);
		}
	}
`;
export const PopupHeader = styled.div<{ $isHeaderSticky?: boolean }>`
	display: flex;
	justify-content: space-between;
	align-items: center;
	padding: 1.5rem;
	border-bottom: 1px solid ${COLORS.GRAY.G6};
	${({ $isHeaderSticky }) =>
		$isHeaderSticky &&
		`box-shadow: 0px 2px 8px 0px rgba(0, 0, 0, 0.1);
	     transition: box-shadow 0.2s ease-in;
	`}
	h3 {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)};
	}
	svg {
		cursor: pointer;
		background: ${COLORS.GRAY.G7};
		border-radius: 8px;
		padding: 0.5rem;
		box-sizing: content-box;
	}
`;
export const PopupContent = styled.div`
	display: grid;
	grid-template-columns: 1fr 1.5fr;
	align-items: flex-start;
	gap: 0.75rem;
	height: 100%;
	padding: 0 1.5rem 1.5rem;
`;

export const RouteDetailsWrapper = styled.div`
	padding: 1.5rem 0.75rem 3rem 2.5rem;
	overflow: scroll;
	height: 100%;
	::-webkit-scrollbar {
		width: 2px;
	}
	::-webkit-scrollbar-thumb {
		background: ${COLORS.GRAY.G6};
	}
	::-webkit-scrollbar-track-piece:start {
		background: transparent;
		margin-top: 1.5rem;
	}
	::-webkit-scrollbar-track-piece:end {
		background: transparent;
		margin-bottom: 4.75rem;
	}
	@media (max-width: 768px) {
		padding: 1.25rem 0 0 2rem;
	}
`;

export const PopupContainer = styled.div<{ $isHeaderSticky?: boolean }>`
	.drawer-container {
		z-index: 1001;
	}
	.popup-header {
		border-bottom: 1px solid rgb(226, 226, 226);
		grid-template-columns: 1fr auto;
		padding: 1rem 1rem 0.75rem;
		margin: 0;
		p {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)}
		}
		svg {
			height: 1rem;
			width: 1rem;
			background: ${COLORS.GRAY.G8};
			padding: 0.438rem;
			margin-top: 0.25rem;
			border-radius: 4px;
			box-sizing: content-box;
		}
		${({ $isHeaderSticky }) =>
			$isHeaderSticky &&
			`box-shadow: 0px 2px 8px 0px rgba(0, 0, 0, 0.1);
			 transition: box-shadow 0.2s ease-in;
			`}
	}
	.slideup-popup-content-wrapper {
		overflow: hidden;
		padding-bottom: 0 !important;
		transition: all 300ms ease-in-out !important;
		.slideup-popup-slide-body {
			padding: 0 1rem;
			overflow: hidden;
			height: calc(100% - 3.75rem);
		}
	}
`;
