import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const UniversalSearchWrapper = styled.div`
	padding-top: 2.4rem;
	height: 100%;
`;

export const SearchBoxWrapper = styled.div`
	display: flex;
	margin: 0 2.4rem;
	height: 4.8em;
	justify-content: space-between;
	align-items: center;
	transition: width 3s linear;
	position: relative;

	svg.close-svg {
		width: 1.6rem;
		height: 1.6rem;
	}

	.cross-icon-container {
		position: absolute;
		right: 1.6rem;
	}
`;

export const SearchInputContainer = styled.div`
	display: flex;
	height: 4.8rem;
	justify-content: flex-start;
	align-items: center;
	padding: 0 1.6rem;
	border: 1px solid ${colors.GREY.E2};
	border-radius: 0.8rem;
	background: ${colors.WHITE};
	width: calc(100vw - 3.2rem);
	transition: width 3s linear;

	&.focused-input {
		border: 1px solid ${colors.GREY['66']};
	}

	input {
		width: calc(100vw - 8em);
		height: 100%;
		margin-left: 0.8rem;
		color: ${colors.GREY['44']};
		background-color: ${colors.WHITE};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};

		&::placeholder {
			color: ${colors.GREY['9F']};
		}

		&:focus {
			outline: none;
		}
	}
`;

export const SearchResultsWrapper = styled.div`
	overflow-y: auto;
	overscroll-behavior: none; // Disables rubber band effect on iOS
	margin-top: 1.6rem;
	height: calc(
		100% - 8.8rem
	); // 2.4rem for padding-top + 4.8rem for search box + 1.6rem for margin-top
`;

export const SearchResultLinks = styled.a`
	display: flex;
	flex: 1;

	&.result-link {
		padding: 1em 2.4em;
		font-size: 10px;
	}

	.icon-container {
		display: flex;
		justify-content: center;
		align-items: center;
		width: 4.2rem;
		height: 4.2rem;
		background-color: ${colors.GREY.F8};
		border-radius: 0.4rem;
		svg {
			width: 1.6rem;
			height: 1.6rem;
		}
	}

	.search-item-container {
		margin-left: 1.2rem;

		.query-text {
			color: ${colors.GREY_DS.G2};
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)};
		}

		.search-text {
			color: ${colors.GREY_DS.G4};
			margin-bottom: 0.4rem;
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
		}
	}
`;

export const BackIcon = styled.div`
	width: 2.4rem;
	height: 2.4rem;
	margin-left: -0.8rem;
	display: flex;
	align-items: center;
	justify-content: center;

	svg {
		width: 1.6rem;
		height: 1.6rem;
	}
`;
