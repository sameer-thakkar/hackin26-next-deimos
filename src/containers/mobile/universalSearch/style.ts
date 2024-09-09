/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const UniversalSearchWrapper = styled.div`
	padding-top: 1.5rem;
	height: 100%;
`;

export const SearchBoxWrapper = styled.div`
	display: flex;
	margin: 0 1.5rem;
	height: 3rem;
	justify-content: space-between;
	align-items: center;
	transition: width 3s linear;
	position: relative;

	svg.close-svg {
		width: 1rem;
		height: 1rem;
	}

	.cross-icon-container {
		position: absolute;
		right: 1rem;
	}
`;

export const SearchInputContainer = styled.div`
	display: flex;
	height: 3rem;
	justify-content: flex-start;
	align-items: center;
	padding: 0 1rem;
	border: 1px solid ${colors.GREY.E2};
	border-radius: 0.5rem;
	background: ${colors.WHITE};
	width: calc(100vw - 2rem);
	transition: width 3s linear;

	&.focused-input {
		border: 1px solid ${colors.GREY['66']};
	}

	input {
		width: calc(100vw - 5rem);
		height: 100%;
		margin-left: 0.5rem;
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
	margin-top: 1rem;
	height: calc(
		100% - 5.5rem
	); // 1.5rem for padding-top + 3rem for search box + 1rem for margin-top
`;

export const SearchResultLinks = styled.a`
	display: flex;
	flex: 1;

	&.result-link {
		padding: 0.625rem 1.5rem;
		font-size: 10px;
	}

	.icon-container {
		display: flex;
		justify-content: center;
		align-items: center;
		width: 2.625rem;
		height: 2.625rem;
		background-color: ${colors.GREY.F8};
		border-radius: 0.25rem;
		svg {
			width: 1rem;
			height: 1rem;
		}
	}

	.search-item-container {
		margin-left: 0.75rem;

		.query-text {
			color: ${colors.GREY_DS.G2};
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)};
		}

		.search-text {
			color: ${colors.GREY_DS.G4};
			margin-bottom: 0.25rem;
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
		}
	}
`;

export const BackIcon = styled.div`
	width: 1.5rem;
	height: 1.5rem;
	margin-left: -0.5rem;
	display: flex;
	align-items: center;
	justify-content: center;

	svg {
		width: 1rem;
		height: 1rem;
	}
`;
