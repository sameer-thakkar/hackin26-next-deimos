/* eslint-disable-next-line no-restricted-imports */
import styled, { css } from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import { ArrowButton } from 'Components/desktop/carousel';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const PhotoGalleryWrapper = styled.div`
	.core-modal {
		&-container {
			background: rgba(0, 0, 0, 0.9);
		}

		&-content {
			background: transparent;
			box-shadow: none;
			width: 77.25rem;
		}
	}

	.gallery-modal {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		width: 75rem;

		.media-caption {
			${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
			color: ${colors.WHITE};
		}
	}
`;

export const TopWrapper = styled.div`
	display: flex;
	flex-direction: column;
	gap: 0.25rem;
`;

export const PhotoGalleryHeader = styled.div<{ $hasMarginBottom?: boolean }>`
	display: flex;
	align-items: center;
	justify-content: space-between;
	${({ $hasMarginBottom }) =>
		$hasMarginBottom &&
		css`
			margin-bottom: 0.75rem;
		`}

	h2 {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)};
		color: ${colors.WHITE};
	}
`;

export const PhotoGalleryTabs = styled.div`
	display: flex;
	gap: 2rem;
	width: 100%;
	border-bottom: solid ${colors.GREY_DS['G2']} 1px;

	button {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
		padding: 0.75rem 0 0.625rem 0;
		border-bottom: solid 0.125rem transparent;
		color: ${colors.GREY_DS['G4a']};

		&.active {
			color: ${colors.WHITE};
			border-bottom-color: ${colors.WHITE};
		}
	}
`;

export const CloseButton = styled.button`
	background: rgba(255, 255, 255, 0.3);
	padding: 0.5rem;
	border-radius: 0.25rem;
	svg > path {
		stroke: ${colors.WHITE};
	}
`;

export const PhotoGalleryMediaContainer = styled.div`
	display: flex;
	justify-content: space-between;
	gap: 1.5rem;
	align-items: center;
	height: 31.25rem;

	.separator {
		border-right: solid ${colors.GREY_DS['G2']} 1px;
		width: 1px;
		height: 100%;
	}
`;

export const MainMediaContainer = styled.div`
	position: relative;
	height: 100%;
	width: 100%;
	max-width: 50rem;
	background: ${colors.SKELETON_GREY};
	border-radius: 0.75rem;

	button {
		z-index: 3;

		&:has(svg.prev-button) {
			left: -1.125rem;
		}
		&:has(svg.next-button) {
			right: -1.125rem;
		}
	}

	${ArrowButton} {
		z-index: 3;
	}
`;

export const Pill = styled.div`
	position: absolute;
	border-radius: 1.0625rem;
	background: rgba(34, 34, 34, 0.8);
	top: 1rem;
	right: 1rem;
	padding: 0.1875rem 0.5rem 0.3125rem 0.5rem;
	z-index: 2;
	color: ${colors.WHITE};
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
`;

export const PhotoGallerySidebar = styled.div`
	height: 100%;
	overflow-x: hidden;
	overflow-y: scroll;

	&::-webkit-scrollbar {
		width: 0;
	}

	&::-webkit-scrollbar-thumb {
		background: transparent;
	}
`;

export const PreviewContainer = styled.ul`
	width: 21rem;
	display: flex;
	align-self: start;
	align-items: flex-start;
	justify-content: space-between;
	flex-direction: row;
	flex-wrap: wrap;
	gap: 1rem;
	padding-bottom: 0.125rem;
`;

export const PreviewItem = styled.li`
	width: 10rem;
	height: 6.25rem;

	img {
		width: 100%;
		height: 100% !important;
		object-fit: cover;
		border-radius: 0.5rem;
		transition: border 150ms linear;
		background: ${colors.SKELETON_GREY};

		&.active {
			border: solid ${colors.WHITE} 2px;
			border-radius: 0.625rem;
		}

		&:hover {
			cursor: pointer;
		}
	}
`;

export const CaptionContainer = styled.div`
	display: flex;
	align-items: center;
	justify-content: space-between;
	max-width: 50rem;
	min-height: 2rem;

	span {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
		color: ${colors.GREY_DS['G8']};
		text-transform: capitalize;
	}
`;

export const UserContainer = styled.div<{ $hasCountryDetails?: boolean }>`
	display: grid;
	grid-template-areas: ${({ $hasCountryDetails }) =>
		$hasCountryDetails
			? "'user-image user-name' 'user-image user-country'"
			: "'user-image user-name'"};
	column-gap: 0.75rem;
	align-items: center;
`;

export const UserName = styled.p`
	grid-area: user-name;
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)};
	color: ${colors.WHITE};
`;

export const UserCountryName = styled.p`
	grid-area: user-country;
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
	color: ${colors.WHITE};
`;

export const UserImageWrapper = styled.div`
	grid-area: user-image;
	height: 2rem;
	width: 2rem;
	border-radius: 50%;
	background: ${colors.GREY_DS['G2']};
	position: relative;

	img {
		border-radius: 50%;
	}
`;
