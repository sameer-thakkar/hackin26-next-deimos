import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const SectionNavigatorWrapper = styled.div<{
	$hasDiscount: boolean;
	$isRedesigned: boolean;
}>`
	position: fixed;
	bottom: 0;
	right: 2.4rem;
	display: flex;
	align-items: flex-end;
	flex-direction: column;
	z-index: 2;
	transition: transform 0.3s;

	${({ $isRedesigned, $hasDiscount }) =>
		$isRedesigned
			? `
		&.is-visible {
			transform: translateY(-${$hasDiscount ? 12 : 8}rem);
		}
	`
			: `
		&.is-visible {
			transform: translateY(-${$hasDiscount ? 14 : 8}rem);
		}
	`}
`;

export const NavigatorToggle = styled.button`
	background: ${colors.GREY['22']};
	border-radius: 0.6rem;
	box-shadow: 0 0.2rem 1.2rem 0 rgba(0, 0, 0, 0.35);
	padding: 1.2rem;
	position: relative;
	display: inline-flex;
	align-items: center;
	justify-content: center;
	transition: all 0.3s;
	height: 4.1rem;
	width: 4.1rem;

	svg {
		path {
			fill: ${colors.WHITE};
		}
	}
`;

export const NavigatorMenu = styled.div`
	max-height: 32rem;
	width: 27.2rem;
	background: ${colors.GREY['22']};
	border-radius: 1.2rem;
	margin-bottom: 1.2rem;
	padding: 1.2rem 1.5rem 1.5rem 1.6rem;
	display: flex;
`;

export const NavigatorLine = styled.div`
	max-height: 32rem;
	position: relative;
	border-left: 0.1rem solid ${colors.GREY_DS.G3};
	margin-right: -0.1rem;
`;

export const NavigatorItems = styled.ul`
	flex: 1;
	list-style: none;
	display: flex;
	flex-direction: column;
	gap: 2rem;
	overflow-y: scroll;

	scrollbar-width: none;
	-ms-overflow-style: none;
	&::-webkit-scrollbar {
		display: none;
	}
`;

export const NavigatorItem = styled.li`
	transition: all 0.3s ease-in-out;
	position: relative;
	margin-left: 1.2rem;
	button {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE)};
		width: 100%;
		text-align: left;
		color: ${colors.GREY_DS['G6']};
		overflow: visible;
		line-height: 2.1rem;
	}

	&.is-active > button {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE_HEAVY)};
		line-height: 2.1rem;
		color: ${colors.WHITE};
	}
`;

export const NavigatorIndicator = styled.div`
	position: absolute;
	height: 2rem;
	width: 0.1rem;
	border-left: solid 0.1rem ${colors.WHITE};
	margin-left: -1.2rem;
	margin-top: 0.1rem;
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
		margin-top: 1.1rem;
	`
			: $direction === 'bottom'
			? `
		background: linear-gradient(180deg, rgba(34, 34, 34, 0.00) 0%, #222 100%);
		border-radius: 0 0 1.2rem 1.2rem;
		bottom: 6.7rem;
	`
			: ''}
`;
