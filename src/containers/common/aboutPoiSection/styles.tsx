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

export const StyledPersonaTagsContainer = styled.div`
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
		color: ${colors.GREY_DS.G2};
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

export const StyledPersonaTag = styled.span`
	background-color: ${colors.GREY.FLOATING};
	color: ${colors.PURPS_DARK};
	${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_REGULAR)};
	padding: 0.5rem 0.75rem 0.5625rem;
	border-radius: 1.25rem;
	white-space: nowrap;
	@media (min-width: 768px) {
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_SMALL)};
	}
`;

export const StyledHr = styled.hr`
	margin: 0.9375rem 0;
	color: ${colors.GREY_DS.G6};
	@media (min-width: 768px) {
		margin: 2.25rem 0;
	}
`;

export const StyledInfoPointsContainer = styled.div`
	display: flex;
	flex-wrap: wrap;
	gap: 1.5rem;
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

export const StyledFunFactsContainer = styled.div`
	width: 100%;
	padding: 1.5rem;
	@media (min-width: 768px) {
		padding: 2.25rem 0;
	}
	.content-container {
		width: 100%;
		@media (min-width: 768px) {
			max-width: 75rem;
			min-width: 62.5rem;
			margin: 0 auto;
		}
	}
	background: ${colors.GREY.FLOATING};
	.title {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		color: ${colors.PURPS_DARK};
		@media (min-width: 768px) {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)};
		}
	}
	.list {
		margin-top: 1rem;
		list-style: none;
		@media (min-width: 768px) {
			margin-top: 1.25rem;
		}
	}
	.list-item {
		margin-bottom: 0.5rem;
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)};
		color: ${colors.GREY_DS.G2};
		display: flex;
		gap: 0.5rem;
		align-items: baseline;
		svg {
			flex: 0 0 0.75rem;
		}
		@media (min-width: 768px) {
			${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_LARGE)};
		}
	}
`;
