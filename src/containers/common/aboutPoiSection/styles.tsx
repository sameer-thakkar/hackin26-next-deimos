import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const StyledDesc = styled.div`
	p {
		margin-block-start: 2.4rem;
		font-size: 1.5rem !important;
		line-height: 2.4rem !important;
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)};
		color: ${colors.GREY_DS.G2};
		@media (min-width: 768px) {
			margin-block-start: 1.6rem;
			font-size: 1.7rem !important;
			line-height: 2.8rem !important;
			${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_LARGE)};
		}
	}
`;

export const StyledPersonaTagsContainer = styled.div`
	display: flex;
	flex-direction: column;
	gap: 2rem;
	margin-top: 1.6rem;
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
		left: 1.3rem;
		bottom: -0.9rem;
		@media (min-width: 768px) {
			left: 0.3rem;
			bottom: -1rem;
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
		gap: 0.8rem;
		flex-wrap: wrap;
	}
`;

export const StyledPersonaTag = styled.span`
	background-color: ${colors.GREY.FLOATING};
	color: ${colors.PURPS_DARK};
	${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_REGULAR)};
	padding: 0.8rem 1.2rem 0.9rem;
	border-radius: 2rem;
	white-space: nowrap;
	@media (min-width: 768px) {
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_SMALL)};
	}
`;

export const StyledHr = styled.hr`
	margin: 1.5rem 0;
	color: ${colors.GREY_DS.G6};
	@media (min-width: 768px) {
		margin: 3.6rem 0;
	}
`;

export const StyledInfoPointsContainer = styled.div`
	display: flex;
	flex-wrap: wrap;
	gap: 2.4rem;
`;

export const StyledQuickInfo = styled.div`
	display: flex;
	flex-direction: row;
	gap: 0.8rem;
	flex: 0 0 100%;

	@media (min-width: 768px) {
		flex: 0 0 32%;
		align-items: center;
	}
	.info-icon {
		width: 4rem;
		height: 4rem;
		padding: 0.8rem;
		border-radius: 0.6rem;
		background-color: ${colors.GREY_DS.G7};
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;

		svg {
			height: 2rem;
			width: 2rem;
		}
	}
	.info-container {
		display: flex;
		flex-direction: column;
		gap: 0.4rem;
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
	padding: 2.4rem;
	@media (min-width: 768px) {
		padding: 3.6rem 0;
	}
	.content-container {
		width: 100%;
		@media (min-width: 768px) {
			max-width: 120rem;
			min-width: 100rem;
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
		margin-top: 1.6rem;
		list-style: none;
		@media (min-width: 768px) {
			margin-top: 2rem;
		}
	}
	.list-item {
		margin-bottom: 0.8rem;
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)};
		color: ${colors.GREY_DS.G2};
		display: flex;
		gap: 0.8rem;
		align-items: baseline;
		svg {
			flex: 0 0 1.2rem;
		}
		@media (min-width: 768px) {
			${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_LARGE)};
		}
	}
`;
