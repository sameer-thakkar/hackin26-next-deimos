/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const ItineraryCard = styled.div<{
	$displayBorder?: boolean;
	$addPadding?: boolean;
}>`
	position: sticky;
	top: 6.25rem;
	${({ $displayBorder }) =>
		$displayBorder && `border: 1px solid ${colors.GREY.DA};`}
	border-radius: 8px;
	padding: ${({ $addPadding }) => ($addPadding ? '1.5rem' : '1.25rem')};
`;

export const ItineraryCardHeading = styled.h3`
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)}
`;

export const ItineraryCardBody = styled.div`
	display: flex;
	flex-direction: column;
	padding: 1.5rem 0 0;
	@media (max-width: 768px) {
		padding: 1rem 0 0;
	}
`;

export const ItineraryDetail = styled.div<{
	$isLast?: boolean;
	$displayBorder?: boolean;
}>`
	display: flex;
	align-items: flex-start;
	justify-content: space-between;
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
	margin-bottom: ${({ $isLast, $displayBorder }) =>
		$isLast && $displayBorder ? '1rem' : '0.75rem'};
	gap: 0.75rem;
	@media (max-width: 768px) {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)};
		margin-bottom: '0.75rem';
	}
`;

export const ItineraryDetailWrapper = styled.div`
	display: flex;
	align-items: flex-start;
	gap: 0.5rem;
	svg {
		margin-top: 0.125rem;
		min-width: 1.25rem;
		height: 1.25rem;
		flex-shrink: 0;
	}
	.details {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)}
	}
`;

export const ItineraryDisclaimer = styled.div<{
	$displayBorder?: boolean;
}>`
	padding: 1rem;
	margin-bottom: 0.75rem;
	background-color: ${colors.GREY.F8};
	border-radius: 0.75rem;
	display: flex;
	flex-direction: column;
	gap: 0.5rem;
	@media (max-width: 768px) {
		padding: 0.75rem 1rem;
	}
`;

export const SeatDetailsContainer = styled.div`
	display: flex;
	flex-direction: column;
	margin-bottom: 0.75rem;
	position: relative;
`;

export const TicketTearPoint = styled.div`
	display: flex;
	align-items: center;
	position: absolute;
	width: 100%;
	top: 3.875rem;
`;

export const Ellipse = styled.div<{ $left?: string; $right?: string }>`
	width: 1rem;
	height: 1rem;
	border-radius: 50%;
	background: ${colors.WHITE};
	position: absolute;
	left: ${({ $left }) => $left};
	right: ${({ $right }) => $right};
`;

export const DashedBorder = styled.div`
	border-bottom: 1px dashed ${colors.GREY.E2};
	width: 100%;
`;

export const SeatBoxWrapper = styled.div<{
	$paddingBottom?: string;
}>`
	background-color: ${colors.GREY.F8};
	border-radius: 0.5rem;
	padding: 0.75rem;

	.seatbox-disclaimer {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_XS)};
		color: ${colors.GREY_DS.G4a};
	}

	.seatbox-section-title {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)}
		color: ${colors.GREY_DS.G4};
		padding-bottom: ${({ $paddingBottom }) => $paddingBottom};
	}

	.seat-number {
		padding: 0.25rem 0;
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)}
		@media (max-width: 768px) {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)}
		}
	}

	.seat-variant {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)}
		@media (max-width: 768px) {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)}
		}
	}
`;

export const DisclaimerBoxDetail = styled.div<{
	customDisclaimerHeadingFontStyling?: string;
}>`
	display: flex;
	gap: 0.5rem;
	div {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)};
	}
	p {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_SMALL)};
	}
`;

export const EditLink = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)};
	color: ${colors.TEXT_BEACH};
	cursor: pointer;
	margin-top: 0.125rem;
`;

export const PayableWrapper = styled.div`
	border-top: 1px solid ${colors.GREY.E2};
	display: flex;
	padding-top: 1.5rem;
	justify-content: space-between;

	div {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
	}

	@media (max-width: 768px) {
		padding-top: 1rem;
	}
`;

export const PriceBreakupWrapper = styled.div`
	margin-bottom: 1.5rem;
`;
