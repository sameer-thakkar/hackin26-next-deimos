/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import {
	CorePersonSelection,
	TourPersonSelectionWrapper,
} from 'Containers/mobile/personSelection';

import { StyledBanner } from 'Components/common/bookPageBanner';
import {
	LivePriceStripContainer,
	Title,
} from 'Components/common/iconTextStrip';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const PaxSelectionWrapper = styled.div<{
	$hasPaxSelectionInfo: boolean;
	$isExperimentalCard: boolean;
}>`
	padding: ${({ $isExperimentalCard }) =>
		$isExperimentalCard ? '1rem' : 'auto'};
	padding-top: ${({ $isExperimentalCard, $hasPaxSelectionInfo }) =>
		$isExperimentalCard && ($hasPaxSelectionInfo ? '0' : '1rem')};
	${CorePersonSelection} {
		grid-row-gap: 1rem;
		.person-profile {
			margin: 0;
			width: 100%;
			padding-bottom: 1.25rem;
			border-bottom: 1px dashed ${colors.GREY_DS.G6};
		}
		.person-profile:last-child {
			border-bottom: none;
			padding-bottom: 0;
		}
		.action-handle {
			svg:not(.disabled-icon) {
				circle {
					fill: ${colors.PURPS_LEVEL[10]};
				}
				line {
					stroke: ${colors.PURPS};
				}
			}
		}
	}
	${LivePriceStripContainer} {
		margin: 0 -1.5rem 1.5rem;
		padding: 0.75rem 1.5rem;
		background-color: ${colors.GREY_DS.G8};
	}
	${Title} {
		color: ${colors.PURPS_DARK};
	}
	.total-price-wrapper {
		padding: 1rem 0;
	}

	.instructions-banner {
		margin-bottom: 1.5rem;
	}

	.popup-header {
		padding-bottom: ${({ $hasPaxSelectionInfo }) =>
			$hasPaxSelectionInfo ? '1.6rem' : '0.8rem'};
	}
`;

export const PaxSelectionHeading = styled.h3<{
	$isExperimentalSelectScreen?: boolean;
}>`
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
	margin-bottom: ${({ $isExperimentalSelectScreen }) =>
		$isExperimentalSelectScreen ? '1rem' : '1.25rem'};
`;

export const RemainingPaxCount = styled.div<{ $isExperimentalCard?: boolean }>`
	display: flex;
	justify-content: start;
	align-items: center;
	margin-top: ${({ $isExperimentalCard }) =>
		$isExperimentalCard ? '1rem' : '1.25rem'};
	${getFontDetailsByLabel(TYPE_LABELS.MISC_TAG_REGULAR)};
	color: ${colors.GREY_DS.G2};
	grid-column: span 2;
	.lightning {
		svg {
			height: 0.75rem;
			width: 0.75rem;
		}
		margin-right: 0.25rem;
		height: 0.75rem;
		width: 0.75rem;
		display: flex;
		align-items: center;
		justify-content: center;
		background-color: ${colors.FADED_PALE};
		border-radius: 100%;
	}
`;

export const SelectPaxScreenWrapper = styled.div<{
	$paxSelectionInfo?: boolean;
	$hasSharedInventory?: boolean;
	$experimentalSelectScreen?: boolean;
	$hasBooster?: any;
}>`
	${StyledBanner} {
		margin: 0;
		.markdown-container {
			margin: 0;
			width: 100%;
			.markdown-wrapper {
				ul {
					margin-left: 0.75rem;
				}
			}
		}
	}
	${RemainingPaxCount} {
		${({ $paxSelectionInfo }) => !$paxSelectionInfo && 'margin-top: 0'}
	}
	#selection-wrapper {
		${TourPersonSelectionWrapper} {
			${({
				$hasSharedInventory,
				$experimentalSelectScreen,
				$hasBooster,
			}) =>
				$experimentalSelectScreen && !$hasBooster
					? 'margin-top: 0;'
					: $hasSharedInventory
					? 'margin-top: 1.5rem'
					: 'margin-top: 1rem'}
		}
	}
`;
