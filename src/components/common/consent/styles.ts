/* eslint-disable-next-line no-restricted-imports */
import styled, { css } from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

import TYPE_LABELS from 'Static/typography/labels';

export const TextContainer = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)}
	color: ${COLORS.GRAY.G3};
	width: max-content;
	display: flex;
	align-items: center;

	.link-container {
		margin-top: 1rem;
	}
	a {
		text-decoration: underline;
		color: ${COLORS.GRAY.G2};
	}
	width: auto;

	@media (max-width: 768px) {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)}
		padding-right: 0.75rem;
	}
`;

export const PopupButtonsContainer = styled.div`
	display: grid;
	row-gap: 0.75rem;
	padding: 0.75rem 1.5rem 1rem;
`;

export const BaseButton = styled.button`
	padding: 0.5rem 0;
	border: none;
	border-radius: 0.25rem;
	cursor: pointer;
	display: block;
	min-width: 9.8438rem;
	${getFontDetailsByLabel(TYPE_LABELS.BUTTON_SMALL)}

	@media (max-width: 768px) {
		min-width: unset;
		padding: 0.5rem 0;
	}
`;

export const ActionButton = styled(BaseButton)`
	background-color: ${COLORS.BRAND_COLORS.SLATE_BLACK};
	color: ${COLORS.BRAND_COLORS.WHITE};
`;

export const AllowButton = styled(BaseButton)`
	background: ${COLORS.BRAND_COLORS.SLATE_BLACK};
	color: ${COLORS.BRAND_COLORS.WHITE};
`;

const hidden = css`
	touch-action: none;
	pointer-events: none;
	visibility: hidden;
	opacity: 0;
`;

export const CancelButton = styled(BaseButton)`
	cursor: pointer;
	text-align: center;
	${getFontDetailsByLabel(TYPE_LABELS.BUTTON_SMALL)}
	background-color: transparent;
	color: ${COLORS.BRAND_COLORS.WHITE};
	border: 1px solid;
	padding: calc(0.5rem - 1px) 0;
	color: ${COLORS.GRAY.G2};

	@media (max-width: 768px) {
		padding: calc(0.5rem - 1px) 0;
	}
`;

export const ConsentFixedWrapper = styled.div<{
	$isHidden?: boolean;
}>`
	background: ${COLORS.GRAY.G7};
	position: sticky;
	left: 0;
	bottom: -100%;
	width: 100%;
	z-index: 100003;
	${({ $isHidden }) => $isHidden && hidden}
	border-top: 5px solid ${COLORS.GRAY.G6};
	animation: flyInBottom 0.4s ease forwards;

	@keyframes flyInBottom {
		from {
			bottom: -100%;
		}
		to {
			bottom: 0;
		}
	}

	@media (max-width: 768px) {
		max-width: 100%;
		transform: unset;
		margin: unset;
	}
`;

export const ConsentContainer = styled.div`
	padding: 1rem 1.5rem;

	max-width: 75rem;
	margin: auto;

	display: grid;
	grid-template-columns: 1fr auto;
	align-items: left;
	column-gap: 1.25rem;

	transition: visibility 0.3s, opacity 0.3s;

	visibility: visible;
	opacity: 1;

	@media (max-width: 768px) {
		grid-template-columns: 1fr;
		margin: auto;
	}
`;

export const ActionContainer = styled.div`
	display: grid;
	column-gap: 0.75rem;
	justify-content: end;
	align-items: start;
	align-content: start;
	row-gap: 0.75rem;
	grid-template-columns: 1fr 1fr;

	@media (max-width: 768px) {
		display: grid;
		justify-content: unset;
		row-gap: 0.75rem;
		margin-top: 1rem;
		button {
			width: 100%;
		}
	}
`;

export const Mask = styled.div`
	position: fixed;
	top: 0;
	left: 0;
	height: 100%;
	width: 100%;
	z-index: 11;
	background: rgba(0, 0, 0, 0.6);
	backdrop-filter: blur(5px);
`;

export const LinksContainer = styled.div`
	display: grid;
	${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)}
	text-decoration: underline;
	margin: 0.75rem 0;
	a svg path {
		fill: ${COLORS.GRAY.G2};
	}
`;

export const DetailedPopupContainer = styled.div`
	display: grid;
	max-width: 520px;
	max-height: 480px;
	overflow-y: scroll;
	overflow-x: hidden;
	padding: 24px;
	.consent-heading {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)}
		margin-bottom: 0.75rem;
	}
	.sub-heading {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)}
		margin-bottom: 0.75rem;
	}
	ul {
		padding-left: 1.25rem;
		margin-top: 0;
		margin-bottom: 0;
		list-style: disc;
		ul {
			list-style: circle;
			ul {
				list-style: square;
			}
		}
	}
	li,
	p {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)}
	}
	&& a {
		text-decoration: underline;
		color: ${COLORS.BRAND_COLORS.HEADOUT_CANDY};
	}
	li:not(:first-child) {
		margin-top: 1rem;
	}
	ul ul li:first-child {
		margin-top: 1rem;
	}
	::-webkit-scrollbar-track {
		background-color: transparent;
	}
	::-webkit-scrollbar {
		width: 1px;
	}
	::-webkit-scrollbar-thumb {
		background-color: ${COLORS.GRAY.G4};
	}

	@media (max-width: 768px) {
		max-height: calc(100dvh - 7.8125rem);
		padding: 1rem;
	}
`;

export const HeadingContainer = styled.div`
	display: grid;
	img {
		grid-row: 1 / 3;
		grid-column: 2 / 3;
		justify-self: end;
	}

	@media (max-width: 768px) {
		img {
			grid-row: 1;
			grid-column: 1;
			justify-self: unset;
			margin-bottom: 0.75rem;
		}
	}
`;

export const consentDrawerStyles = css`
	bottom: 50%;
	left: 50%;
	transform: translate(-50%, 50%);
	width: auto;
	z-index: 100003;
	animation: flyInCenter 0.4s ease forwards;
	.drawer-content {
		border-radius: 1rem;
	}
	@keyframes flyInCenter {
		from {
			bottom: -100%;
		}
		to {
			bottom: 50%;
		}
	}
	@media (max-width: 768px) {
		height: calc(100vh - (100vh - 100%) - 1.25rem);
		width: 100%;
		padding: 0 1rem;
		.shadow {
			height: 100%;
		}
		.consent-drawer {
			margin: 1rem;
			border-radius: 0.75rem;
			height: auto;
		}
	}
`;
