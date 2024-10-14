/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const SectionNavigatorWrapper = styled.div<{
	$hasDiscount: boolean;
}>`
	position: fixed;
	bottom: 0;
	right: 1.5rem;
	display: flex;
	align-items: flex-end;
	flex-direction: column;
	z-index: 2;
	transition: transform 0.3s;

	${({ $hasDiscount }) =>
		`
		&.is-visible {
			transform: translateY(-${$hasDiscount ? 7.5 : 5}rem);
		}
	`}
`;

export const NavigatorToggle = styled.button`
	background: ${colors.GREY['22']};
	border-radius: 0.375rem;
	box-shadow: 0 0.125rem 0.75rem 0 rgba(0, 0, 0, 0.35);
	padding: 0.75rem;
	position: relative;
	display: inline-flex;
	align-items: center;
	justify-content: center;
	transition: all 0.3s;
	height: 2.5625rem;
	width: 2.5625rem;

	svg {
		path {
			fill: ${colors.WHITE};
		}
	}
`;

export const NavigatorMenu = styled.div`
	max-height: 20rem;
	width: 17rem;
	background: ${colors.GREY['22']};
	border-radius: 0.75rem;
	margin-bottom: 0.75rem;
	padding: 0.75rem 0.9375rem 0.9375rem 1rem;
	display: flex;
`;

export const NavigatorLine = styled.div`
	max-height: 20rem;
	position: relative;
	border-left: 0.0625rem solid ${colors.GREY_DS.G3};
	margin-right: -0.0625rem;
`;

export const NavigatorItems = styled.ul`
	flex: 1;
	list-style: none;
	display: flex;
	flex-direction: column;
	gap: 1.25rem;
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
	margin-left: 0.75rem;

	button {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE)};
		width: 100%;
		text-align: left;
		color: ${colors.GREY_DS['G6']};
		overflow: visible;
		line-height: 1.3125rem;
		display: flex;
		align-items: center;
		gap: 0.375rem;
	}

	.new-tag {
		display: flex;
		align-items: center;
		justify-content: center;
		border-radius: 4px;
		padding: 0.125rem 0.375rem 0.1875rem;
		color: ${colors.WHITE};
		margin-top: 2px;
		background: linear-gradient(
			180deg,
			${colors.CANDY_PINK} 0%,
			#d8096d 100%
		);
	}

	.new-tag-text {
		padding: 0;
		margin: 0;
		letter-spacing: 0.8px;
		text-transform: uppercase;
	}

	&.is-active > button {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE_HEAVY)};
		line-height: 1.3125rem;
		color: ${colors.WHITE};
	}
`;

export const NavigatorIndicator = styled.div`
	position: absolute;
	height: 1.25rem;
	width: 0.0625rem;
	border-left: solid 0.0625rem ${colors.WHITE};
	margin-left: -0.75rem;
	margin-top: 0.0625rem;
`;

export const GradientOverlay = styled.div<{ $direction?: 'top' | 'bottom' }>`
	pointer-events: none;
	touch-events: none;
	width: 100%;
	height: 2.625rem;
	position: absolute;
	${({ $direction }) =>
		$direction === 'top'
			? `
        background: linear-gradient(180deg, #222 0%, rgba(34, 34, 34, 0.00) 100%);
        border-radius: 0.75rem 0.75rem 0 0;
        margin-top: 0.6875rem;
    `
			: $direction === 'bottom'
			? `
        background: linear-gradient(180deg, rgba(34, 34, 34, 0.00) 0%, #222 100%);
        border-radius: 0 0 0.75rem 0.75rem;
        bottom: 4.1875rem;
    `
			: ''}
`;
