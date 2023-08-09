import styled, { keyframes } from 'styled-components';

import { getFontDetailsByLabel } from '@headout/aer';

import { PAGE_TYPE } from 'Constants/constants';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

/* Styled Components */
const fadeInAnimation = ($finalTopValue: any) => keyframes`
	0% {
		top: 0;
		opacity: 0;
	}
	100% {
		top: ${$finalTopValue};
		opacity: 1;
	}
`;

export const StyledUniversalSearchStrip = styled.div<{ $leftLayout?: boolean }>`
	position: relative;
	top: ${({ $leftLayout }) => ($leftLayout ? '0' : '0.4rem')};
	z-index: 10;
	margin: 0 0 0.8rem;
	display: flex;
	justify-content: ${({ $leftLayout }) =>
		$leftLayout ? 'flex-start' : 'center'};
`;

export const StyledUniversalSearchWrapper = styled.div<{
	$leftLayout?: boolean;
	$isSearchFocused?: boolean;
}>`
	padding: 0;
	overflow: hidden;
	position: relative;
	display: flex;
	align-items: center;
	background: ${colors.GREY_DS.G8};
	border: 1px solid ${colors.GREY_DS.G6};
	height: ${({ $leftLayout }) => ($leftLayout ? '6.4rem' : '4.8rem')};
	width: 40.8rem;
	border-radius: 0.8rem;

	${({ $leftLayout }) =>
		$leftLayout &&
		`
		background: ${colors.WHITE};
		filter: drop-shadow(0px -1px 2px rgba(0, 0, 0, 0.08)) drop-shadow(0px 4px 8px rgba(0, 0, 0, 0.12));
	`}

	.search-helper-icon {
		width: 2rem;
		height: 2rem;
		position: absolute;
		right: 1.6rem;
		cursor: pointer;

		${({ $leftLayout }) =>
			$leftLayout &&
			`
		width: 2.4rem;
		height: 2.4rem;
		right: 2rem;
		`}
	}

	input {
		width: 100%;
		height: 100%;
		background: inherit;
		color: ${colors.GREY['44']};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
		padding: ${({ $leftLayout }) =>
			$leftLayout ? ' 0 2rem 0 1.6rem' : '0 1.6rem 0'};

		&::placeholder {
			color: ${colors.GREY_DS.G4};
		}

		&:focus {
			outline: none;
		}
	}

	${({ $isSearchFocused }) =>
		$isSearchFocused &&
		`
			background: ${colors.WHITE};
			border: 1px solid ${colors.WHITE};
			box-shadow: 0px 0px 1px rgba(0, 0, 0, 0.1),
				0px 2px 8px rgba(0, 0, 0, 0.1);
			width: 50.8rem;
			transition: width 0.2s ease-in-out;
			z-index: 1001;
	`}
`;

export const UniversalSearchResultsDropdown = styled.div<{
	$isSearchFocused?: boolean;
	$leftLayout?: boolean;
}>`
	position: absolute;
	top: 0;
	width: ${props =>
		(props as any).pageType === PAGE_TYPE.CITIES ? '38.4rem' : '50.8rem'};
	border-radius: 0.8rem;
	background: ${colors.WHITE};
	z-index: ${({ $isSearchFocused }) => ($isSearchFocused ? 1000 : 99)};
	padding: 1.6rem 0 1.6rem 0;
	filter: drop-shadow(0px 0px 1px rgba(0, 0, 0, 0.1))
		drop-shadow(0px 2px 8px rgba(0, 0, 0, 0.1));
	animation: ${({ $leftLayout }) =>
			fadeInAnimation($leftLayout ? '7.4rem' : '5.6rem')}
		0.4s ease-in-out forwards;
`;

export const SearchResultLinks = styled.a`
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 0.6rem 1.6rem;

	&:hover,
	&.hovered {
		background: ${colors.GREY['F8']};
	}

	.search-item-container {
		display: flex;

		.search-text {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
			color: ${colors.GREY_DS.G4};
		}

		.query-text {
			word-break: break-all;
			display: -webkit-box;
			-webkit-line-clamp: 1;
			-webkit-box-orient: vertical;
			overflow: hidden;
			margin-left: 0.4rem;
			color: ${colors.GREY_DS.G2};
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)};
		}
	}
`;

export const ModalOverlay = styled.div`
	position: fixed;
	top: 0;
	left: 0;
	right: 0;
	bottom: 0;
	background: rgba(0, 0, 0, 0.4);
	width: 100%;
	height: 100vh;
	z-index: 999;
`;

export const SearchInput = styled.input`
	&:focus-visible {
		border: 0.2rem solid ${colors.BRAND_COLORS.PURPS};
		border-radius: 0.65rem;
	}
`;
