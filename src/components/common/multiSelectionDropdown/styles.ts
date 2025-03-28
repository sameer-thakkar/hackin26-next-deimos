/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { css } from '@headout/pixie/css';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const dropDownContentStyles = css({
	width: '17.5rem',
	borderRadius: '0.5rem',
	overflowX: 'auto',
	padding: '0px !important',
	'&:first-child': {
		marginTop: '0.5rem',
		paddingTop: '0.75rem !important',
	},
	'&:last-child': {
		marginBottom: '0.5rem',
		paddingBottom: '0.75rem !important',
	},
	'&::-webkit-scrollbar': {
		display: 'none',
	},
});

export const dropDownCheckboxStyles = css({
	width: 'auto',
	justifyContent: 'space-between',
	'&:hover': {
		backgroundColor: 'semantic.surface.light.grey.2',
	},
	padding: '0.75rem 1.5rem 0.75rem 1.5rem',
	'@media (max-width: 768px)': {
		padding: '0.75rem 0',
	},
});

export const ButtonsContainer = styled.div`
	display: flex;
	flex-direction: row;
	width: 100%;
	gap: 0.5rem;
`;

export const BottomSheetHeader = styled.div`
	display: flex;
	flex-direction: row;
	width: 100%;
	justify-content: space-between;
	align-items: center;
	padding: 1.5rem 1.5rem 1rem;

	border-bottom: 1px solid ${colors.GREY_DS.G6};

	svg {
		height: 0.9375rem;

		rect {
			fill: transparent;
		}
		path {
			stroke: black;
		}
	}
`;

export const BottomSheetHeaderText = styled.h2`
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)}
`;

export const BottomSheetInnerContainer = styled.div`
	max-height: 21.125rem;
	overflow-y: scroll;
	padding: 0 1.5rem;

	background-color: transparent;
	& > label {
		padding: 0.75rem 0;

		&:not(:last-child) {
			border-bottom: 0.0625rem solid ${colors.GREY_DS.G6} !important;
		}

		&:first-child {
			margin-top: 0.5rem !important;
		}

		&:last-child {
			margin-bottom: 0.5rem;
		}
	}
`;
