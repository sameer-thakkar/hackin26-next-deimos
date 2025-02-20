/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const StyledDesc = styled.div`
	p {
		margin-block-start: 1.5rem;
		font-size: 0.9375rem !important;
		line-height: 1.5rem !important;
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)};
		color: ${colors.GREY_DS.G2};
		@media (min-width: 768px) {
			margin-block-start: 1rem;
			font-size: 1.0625rem !important;
			line-height: 1.75rem !important;
			${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_LARGE)};
		}
	}
`;

export const StyledPersonaTagsContainer = styled.div<{
	$isPopupItem?: boolean;
}>`
	display: flex;
	flex-direction: column;
	gap: 1.25rem;
	margin-top: 1rem;
	align-items: start;
	@media (min-width: 768px) {
		flex-direction: row;
		align-items: baseline;
	}
	.title-container {
		position: relative;
	}
	.underline-vector {
		position: absolute;
		left: 0.8125rem;
		bottom: -0.5625rem;
		@media (min-width: 768px) {
			left: 0.1875rem;
			bottom: -0.625rem;
		}
	}
	.title {
		color: ${({ $isPopupItem }) =>
			$isPopupItem ? colors.GREY[22] : colors.GREY_DS.G2};
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_LARGE)};
		@media (min-width: 768px) {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)};
			text-transform: uppercase;
		}
	}
	.tag-container {
		display: flex;
		flex-direction: row;
		gap: 0.5rem;
		flex-wrap: wrap;
	}
`;

export const StyledPersonaTag = styled.span<{
	$isPopupItem?: boolean;
}>`
	background-color: ${colors.GREY.FLOATING};
	color: ${colors.PURPS_DARK};
	${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_REGULAR)};
	padding: ${({ $isPopupItem }) =>
		!$isPopupItem ? '0.5rem 0.75rem 0.5625rem' : '0.5rem'};
	border-radius: 1.25rem;
	white-space: nowrap;
	@media (min-width: 768px) {
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_SMALL)};
	}
`;

export const StyledHr = styled.hr<{
	$isPopupItem?: boolean;
}>`
	margin: 0.9375rem 0;
	color: ${colors.GREY_DS.G6};

	@media (min-width: 768px) {
		margin: ${({ $isPopupItem }) =>
			$isPopupItem ? '1.5rem 0 1.25rem' : '2.25rem 0'};
	}
`;

export const StyledInfoPointsContainer = styled.div<{
	$isPopupItem?: boolean;
}>`
	display: flex;
	flex-wrap: wrap;
	gap: ${({ $isPopupItem }) => ($isPopupItem ? 1 : 1.5)}rem;
`;

export const StyledQuickInfo = styled.div`
	display: flex;
	flex-direction: row;
	gap: 0.5rem;
	flex: 0 0 100%;

	@media (min-width: 768px) {
		flex: 0 0 32%;
		align-items: center;
	}
	.info-icon {
		width: 2.5rem;
		height: 2.5rem;
		padding: 0.5rem;
		border-radius: 0.375rem;
		background-color: ${colors.GREY_DS.G7};
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;

		svg {
			height: 1.25rem;
			width: 1.25rem;
		}
	}
	.info-container {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		flex-grow: 1;

		.info-title {
			${getFontDetailsByLabel(TYPE_LABELS.MISC_BOOSTER)};
			color: ${colors.GREY_DS.G4};
			text-transform: uppercase;
		}
		.info-text {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)}
			color: ${colors.GREY_DS.G2};
		}
	}
`;
