/* eslint-disable-next-line no-restricted-imports */
import styled, { css } from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import { PaddedDiscountLayout } from 'Components/mobile/bookingItineraryCard/components/discount';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const overflowDisableWithEllipses = css`
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
	// this is added so that overflow hidden does not clips away smallcased g and y from bottom
	padding-bottom: 2px;
`;

export const overflowWithLineClamp = css<{ $lineClamp?: number }>`
	white-space: normal;
	overflow: hidden;
	text-overflow: ellipsis;
	padding-bottom: 2px;
	display: -webkit-box !important;
	-webkit-line-clamp: ${({ $lineClamp }) => $lineClamp || 1};
	-webkit-box-orient: vertical;
`;

export const lineClamp2 = css`
	white-space: normal;
	overflow: hidden;
	text-overflow: ellipsis;
	padding-bottom: 2px;
	display: -webkit-box !important;
	-webkit-line-clamp: 2;
	-webkit-box-orient: vertical;
`;

export const Heading = styled.header<{ $allowOverflow?: boolean }>`
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)}
	${({ $allowOverflow }) => !$allowOverflow && overflowDisableWithEllipses}
	color: ${colors.GREY_DS.G2};
`;

// p adds some default styles
export const Text = styled.div<{
	$allowOverflow?: boolean;
	$removeBottomPadding?: boolean;
	$overflowWithLineClamp?: boolean;
	$lineClamp?: number;
}>`
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};

	${({ $removeBottomPadding, $allowOverflow }) =>
		$removeBottomPadding && $allowOverflow
			? 'padding-bottom: 0px'
			: 'padding-bottom: 2px'};

	${({ $allowOverflow }) => !$allowOverflow && overflowDisableWithEllipses};

	${({ $overflowWithLineClamp, $lineClamp }) =>
		$overflowWithLineClamp &&
		css`
			white-space: normal;
			overflow: hidden;
			text-overflow: ellipsis;
			padding-bottom: 2px;
			display: -webkit-box !important;
			-webkit-line-clamp: ${$lineClamp || 1};
			-webkit-box-orient: vertical;
		`}

	color: ${colors.GREY_DS.G2};
	line-height: 1.4;
`;

export const TextSmall = styled(Text)`
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)}
`;

export const TextWithSeat = styled.span<{
	$seatNumber?: boolean;
}>`
	${({ $seatNumber }) =>
		$seatNumber
			? `
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)}
		`
			: `
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)}
		color: ${colors.GREY_DS.G2};
		`};

	.delimiter {
		color: ${colors.GREY.C4};
	}
`;

export const RowLayout = styled.div`
	display: grid;
	grid-template-columns: auto 1fr auto;
	column-gap: 6px;
	align-items: center;
	color: ${colors.GREY[66]};
`;

export const SeatLayout = styled.span<{ $stacked?: boolean }>`
	${({ $stacked }) =>
		$stacked && 'display:flex; flex-direction: column; gap: 2px'}
`;

export const SeatContainer = styled.span<{ $hasMargin?: boolean }>`
	margin-right: ${({ $hasMargin }) => ($hasMargin ? '0.25rem' : 0)};
`;

export const DiscountContainer = styled.div<{
	$isAirportTransferFlow?: boolean;
}>`
	${({ $isAirportTransferFlow }) =>
		!$isAirportTransferFlow && 'padding-top: 1rem'};

	& > div:first-child {
		background: linear-gradient(
			90deg,
			rgba(242, 253, 235, 0) 0%,
			rgba(242, 253, 235, 0.6) 5.82%,
			rgba(242, 253, 235, 0) 100%
		);

		${({ $isAirportTransferFlow }) =>
			$isAirportTransferFlow && 'border-top: revert'}
	}

	${PaddedDiscountLayout} {
		padding: 0.75rem 0;
	}
`;
