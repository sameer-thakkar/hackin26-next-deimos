/* eslint-disable-next-line no-restricted-imports */
import styled, { css } from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const PreviewContainer = styled.div<{ $animationState: string }>`
	width: 100%;
	display: flex;
	align-items: center;
	gap: 0.5rem;
	position: fixed;
	overflow-x: auto;
	bottom: 0;
	left: 0;
	padding-left: 1.5rem;
	padding-bottom: 1.5rem;
	box-sizing: border-box;

	z-index: 9999;

	transform: ${({ $animationState }) =>
		$animationState === 'enter' ? 'translateY(0)' : 'translateY(100%)'};
	transition: transform 250ms cubic-bezier(0, 0, 0.3, 1);
`;

export const ImagePreview = styled.div<{
	$isActive: boolean;
	$isLastElement: boolean;
}>`
	width: 5rem;
	height: 3.125rem;
	flex-shrink: 0;
	border-radius: 0.25rem;
	position: relative;
	overflow: hidden;

	${({ $isActive }) =>
		$isActive ? `border: 0.125rem solid ${colors.WHITE};` : ''};

	${({ $isLastElement }) => ($isLastElement ? 'margin-right: 1.5rem;' : '')};

	&:after {
		${({ $isActive }) =>
			$isActive
				? `
		content: '';
		position: absolute;
		height: 100%;
		width: 100%;
		background: black;
		opacity: 0.4;
			`
				: ''};
	}

	img {
		width: 100%;
		height: 100% !important;
		object-fit: cover;
	}
`;

export const SwipeContainer = styled.div<{ $activeSection: string }>`
	width: 100%;
	position: relative;
	margin-bottom: 3.75rem;

	> div:nth-child(2) {
		height: auto;
	}
`;

export const CarouselImage = styled.div<{ $activeSection: string }>`
	width: 100%;
	${({ $activeSection }) =>
		$activeSection === 'reviews'
			? 'height: 36vh;'
			: css`
					aspect-ratio: 16/10;
			  `};

	flex-shrink: 0;
	z-index: 2;
	position: relative;
	overflow: hidden;
`;

export const CarouselVideo = styled.div`
	width: 100%;
	height: 14.6484rem;

	> div {
		height: 100%;
	}
`;

export const CarouselContainer = styled.div<{ $activeSection: string }>`
	z-index: -1;
	width: 100%;
	${({ $activeSection }) =>
		$activeSection === 'reviews' ? 'height: 85vh;' : 'height: 14.6484rem'};
	margin: 0 auto;
	overflow: hidden;
	${({ $activeSection }) =>
		$activeSection === 'reviews' ? 'top: 3.5rem;' : 'top: 0'};
	position: absolute;
`;

export const HideOverflow = styled.div`
	overflow: hidden;
`;

export const CarouselSlides = styled.div`
	display: flex;
	transition: transform 0.3s ease-in-out;
`;

export const GalleryContainer = styled.div`
	height: 75vh;
	height: -webkit-fill-available;
	width: 100vw;
	overflow: hidden !important;
	background: ${colors.BLACK};
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
`;

export const CaptionContainer = styled.div`
	width: 100%;
	display: flex;
	align-items: center;
	justify-content: flex-end;
	padding: 0.75rem 1.5rem;
	box-sizing: border-box;
	gap: 0.75rem;
	p {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
		color: ${colors.GREY.F8};
		width: 100%;
		text-wrap: wrap;
	}
`;

export const Pill = styled.div`
	border-radius: 0.75rem;
	background: ${colors.GREY[22]};
	display: inline-flex;
	padding: 0.25rem 0.5rem;
	justify-content: center;
	align-items: center;
	gap: 0.625rem;

	span {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
		color: ${colors.GREY_DS.G6};
	}
`;

export const TabContainer = styled.div<{ $activeSection: string }>`
	padding: 1.5rem 0 0 0;
	display: flex;
	justify-content: center;
	background: ${colors.BLACK};
	box-sizing: border-box;
	border-bottom: solid 0.0625rem ${colors.GREY[44]};
	color: ${colors.GREY_DS['G6']};

	div {
		display: inline-flex;
		align-items: center;
		position: relative;
		gap: 2rem;
	}

	p {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
		padding-bottom: 0.5rem;
		transition: all 300ms cubic-bezier(0.7, -0.2, 0.3, 1.2);
		border-bottom: solid transparent 0.125rem;
		transition: all 300ms;
	}

	.active {
		color: white;
		border-bottom-color: ${colors.WHITE};
	}
`;

export const UserImageWrapper = styled.div`
	grid-area: user-image;
	display: flex;
	align-items: center;
	gap: 0.5rem;
	position: relative;
`;

export const UserImageContainer = styled.div`
	&,
	& div {
		height: 2.25rem;
		width: 2.25rem;
		border-radius: 50%;
		position: relative;
		overflow: hidden;

		img {
			height: 2.25rem;
			width: 2.25rem;
		}
	}
`;

export const UserContainer = styled.div<{ $hasCountryDetails?: boolean }>`
	display: grid;
	grid-template-areas: ${({ $hasCountryDetails }) =>
		$hasCountryDetails
			? "'user-image user-name date' 'user-image user-country date'"
			: "'user-image user-name date'"};
	grid-template-columns: min-content 1fr max-content;
	column-gap: 0.5rem;
	align-items: center;
	justify-content: space-between;
	padding: 0 1.5rem 1.25rem 1.5rem;

	span {
		grid-area: date;
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
		color: ${colors.GREY.E2};
	}
`;

export const UserName = styled.p`
	grid-area: user-name;
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)};
	color: white;
`;

export const UserCountryName = styled.p`
	grid-area: user-country;
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
	color: ${colors.GREY.E2};
`;
