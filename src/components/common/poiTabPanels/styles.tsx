/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const StyledEntrancesPanelContainer = styled.div`
	display: grid;
	grid-template-columns: 1fr 1fr;
	gap: 16px;
	margin-top: 16px;
	@media (min-width: 768px) {
		display: flex;
		flex-direction: row;
		flex-wrap: wrap;
		gap: 24px;
	}
	img {
		border-radius: 4px;
		margin-block-end: 12px;
	}
`;
export const StyledEntranceCardContainer = styled.div<{ showBorder: boolean }>`
	padding: ${p => (p.showBorder ? '16px 16px 8px' : '0')};
	background: ${colors.WHITE};
	border: ${p => (p.showBorder ? 'solid 1px' : 'none')};
	border-color: ${colors.GREY_DS.G6};
	border-radius: 8px;
	width: 282px;
	@media (max-width: 768px) {
		width: initial;
	}
`;
export const StyledTitle = styled.h5`
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_PRODUCT_CARD)};
	color: ${colors.GREY_DS.G2};
	margin-block-end: 8px;
`;
export const StyledDescription = styled.p`
	${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
	color: ${colors.GREY_DS.G2};
	margin-block-end: 8px;
`;
export const Card = styled.div<{ $isPopupItem?: boolean }>`
	background: ${colors.WHITE};
	border: 1px solid ${colors.GREY_DS.G6};
	border-radius: 8px;
	width: ${({ $isPopupItem }) => ($isPopupItem ? 224 : 220)}px;
	overflow: hidden;
	@media (max-width: 768px) {
		width: initial;
	}
`;
export const Header = styled.div<{ background: string }>`
	background: ${({ background }) => background || colors.WHITE};
	display: flex;
	justify-content: flex-start;
	padding-inline: 16px;
	align-items: center;
	height: 37px;
`;
export const Icon = styled.div<{ background: string }>`
	background: ${({ background }) => background || colors.WHITE};
	width: 40px;
	height: 40px;
	border-radius: 8px;
	display: flex;
	justify-content: center;
	align-items: center;
	border: 2px solid ${colors.WHITE};
	transform: translateY(20px);
	img {
		width: 24px;
		height: 24px;
	}
`;
export const Content = styled.div<{ color?: string }>`
	position: relative;
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_PRODUCT_CARD)};
	color: ${colors.GREY_DS.G2};
	padding: 35px 16px 16px;
	@media (min-width: 768px) {
		max-height: 183px;
	}
	@media (max-width: 768px) {
		.see-more-btn {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)};
			color: ${colors.GREY_DS.G2};
			display: flex;
			cursor: pointer;
			align-items: center;
			margin-top: 16px;
			svg {
				margin: 4px 0 0 4px;
			}
		}
	}
	p.description {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
		margin-top: 12px;
	}
	.see-more-container {
		position: absolute;
		left: 0;
		right: 0;
		bottom: 0;
		padding: 8px 0 12px;
		width: 100%;
		background-color: ${colors.WHITE};
		@media (min-width: 768px) {
			padding: 8px 16px 16px;
		}
		.content-fade {
			position: absolute;
			bottom: 2.5rem;
			left: 0;
			height: 6.25rem;
			width: 100%;
			background: linear-gradient(
				to bottom,
				rgba(255, 255, 255, 0),
				${colors.WHITE}
			);
		}
		.see-more-btn {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)};
			color: ${colors.GREY_DS.G2};
			display: flex;
			cursor: pointer;
			align-items: center;
			svg.plus-icon {
				margin: 0.125rem 0 0 0.25rem;
				transition: transform 300ms ease-out;
			}
			&:hover {
				text-decoration: underline;
				color: ${colors.PURPS};
				svg.plus-icon {
					transform: rotate(180deg);
					path {
						stroke: ${colors.PURPS};
					}
				}
			}
		}
	}
`;
export const StyledAmenitiesPanelContainer = styled.div<{
	$isPopupItem?: boolean;
}>`
	display: flex;
	flex-direction: column;
	gap: 24px;
	.cards-container {
		margin-top: 16px;
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 16px;
		@media (min-width: 768px) {
			display: flex;
			flex-direction: row;
			gap: ${({ $isPopupItem }) => ($isPopupItem ? 16 : 24)}px;
			flex-wrap: wrap;
		}
	}
	.core-modal-container
		.core-modal-content
		.description-modal
		.modal-header
		h3.amenities-heading {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		color: ${colors.GREY_DS.G2};
		text-align: left;
	}
`;
export const StyledDrawerWrapper = styled.div`
	display: flex;
	flex-direction: column;
	.popup-header {
		padding: 1.5rem 1.5rem 0.75rem 1.5rem;
		display: flex;
		justify-content: space-between;
		align-items: flex-start;
		h3 {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)}
			text-align: left;
			color: ${colors.GREY_DS.G2};
		}
	}
	.popup-body {
		padding: 0 1.5rem 2rem;
		max-height: 60vh;
		overflow-y: auto;
		p {
			${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)};
			color: ${colors.GREY_DS.G2};
			background-color: ${colors.WHITE} !important;
		}
	}
`;
export const StyledRestrictionPanelContainer = styled.div`
	display: flex;
	flex-direction: column;
	margin-top: 16px;
	.panel-heading {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE_HEAVY)};
		color: ${colors.GREY_DS.G2};
		margin-bottom: 16px;
	}
`;
export const StyledGridContainer = styled.div`
	display: grid;
	grid-template-columns: 1fr;
	grid-auto-rows: min-content;
	gap: 16px;
	align-items: start;
	@media (min-width: 768px) {
		grid-template-columns: 1fr 1fr;
		gap: 24px;
	}
	.col-container {
		display: flex;
		flex-direction: column;
		gap: 16px;
		@media (min-width: 768px) {
			gap: 24px;
		}
	}
`;
export const StyledRestrictionItem = styled.div`
	display: flex;
	gap: 8px;
	.icon {
		width: 16px;
		height: 16px;
		margin-top: 2px;
	}
	.text-container {
		display: flex;
		flex-direction: column;
		gap: 4px;
	}
	.heading {
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_LARGE)};
		color: ${colors.GREY_DS.G2};
	}
	.description {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_LARGE)};
		color: ${colors.GREY_DS.G2};
	}
`;
