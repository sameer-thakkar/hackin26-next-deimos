import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const SectionNavigatorWrapper = styled.div`
	position: fixed;
	bottom: 8rem;
	right: 2.4rem;
	display: flex;
	flex-direction: column;
	z-index: 2;
`;

export const NavigatorToggle = styled.div`
	background: ${colors.GREY['22']};
	height: 3.6rem;
	width: 3.6rem;
	border-radius: 0.6rem;
	box-shadow: 0 0.2rem 1.2rem 0 rgba(0, 0, 0, 0.35);
	display: flex;
	align-items: center;
	justify-content: center;
	margin-left: auto;

	svg {
		path {
			fill: ${colors.WHITE};
		}
	}
`;

export const ToggleContainer = styled.button`
	width: 100%;
`;

export const NavigatorMenu = styled.ul`
	list-style: none;
	max-height: 32rem;
	width: 27.2rem;
	background: ${colors.GREY['22']};
	border-radius: 1.2rem;
	margin-bottom: 1.2rem;
	display: none;
	padding: 1.5rem 1.6rem;
	display: flex;
	flex-direction: column;
	gap: 2rem;
	overflow: scroll;
`;

export const NavigatorItem = styled.li`
	transition: all 0.3s ease-in-out;
	height: 2rem;
	button {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE)};
		width: 100%;
		text-align: left;
		color: ${colors.GREY_DS['G6']};
	}

	&.is-active > button {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE_HEAVY)};
		color: ${colors.WHITE};
	}
`;

export const GradientOverlay = styled.div<{ $direction?: 'top' | 'bottom' }>`
	pointer-events: none;
	touch-events: none;
	width: 100%;
	height: 4.2rem;
	position: absolute;

	${({ $direction }) =>
		$direction === 'top'
			? `
		background: linear-gradient(180deg, #222 0%, rgba(34, 34, 34, 0.00) 100%);
		border-radius: 1.2rem 1.2rem 0 0;

	`
			: $direction === 'bottom'
			? `
		background: linear-gradient(180deg, rgba(34, 34, 34, 0.00) 0%, #222 100%);
		border-radius: 0 0 1.2rem 1.2rem;
		bottom: 4.8rem;
	`
			: ''}
`;
