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
	right: 1rem;
	display: flex;
	align-items: flex-end;
	flex-direction: column;
	z-index: 2;
	transition: transform 0.3s;

	${({ $hasDiscount }) =>
		`
		&.is-visible {
			transform: translateY(-${$hasDiscount ? 9 : 5}rem);
		}
	`}
`;

export const NavigatorToggle = styled.button<{ $isOpen: boolean }>`
	background: ${colors.GREY['22']};
	border-radius: 0.5rem;
	box-shadow: 0 0.125rem 0.75rem 0 rgba(0, 0, 0, 0.35);
	position: relative;
	display: inline-flex;
	align-items: center;
	justify-content: center;
	height: 2.5625rem;
	width: 2.5625rem;
	cursor: pointer;

	span {
		display: block;
		position: absolute;
		height: 1.5px;
		width: 48%;
		background: ${colors.WHITE};
		border-radius: 1px;
		transition: transform 280ms var(--easings-functional-standard),
			opacity 280ms var(--easings-functional-standard),
			top 280ms var(--easings-functional-standard);

		&:nth-child(1) {
			top: ${({ $isOpen }) =>
				$isOpen ? 'calc(50% - 0.75px)' : 'calc(50% - 7px)'};
			transform: ${({ $isOpen }) =>
				$isOpen ? 'rotate(45deg)' : 'rotate(0)'};
		}

		&:nth-child(2) {
			top: calc(50% - 0.75px);
			opacity: ${({ $isOpen }) => ($isOpen ? 0 : 1)};
		}

		&:nth-child(3) {
			top: ${({ $isOpen }) =>
				$isOpen ? 'calc(50% - 0.75px)' : 'calc(50% + 5.5px)'};
			transform: ${({ $isOpen }) =>
				$isOpen ? 'rotate(-45deg)' : 'rotate(0)'};
		}
	}
`;

export const NavigatorMenu = styled.div<{ $isOpen: boolean }>`
	max-height: 20rem;
	width: 17rem;
	background: ${colors.GREY['22']};
	border-radius: 0.75rem;
	margin-bottom: 0.75rem;
	padding: 0.75rem 0.9375rem 0.9375rem 1rem;
	display: flex;
	position: absolute;
	bottom: 100%;
	right: 0;
	transform-origin: bottom right;
	transition: transform 280ms var(--easings-functional-standard),
		opacity 280ms var(--easings-functional-standard);
	transform: ${({ $isOpen }) => ($isOpen ? 'scale(1)' : 'scale(0)')};
	opacity: ${({ $isOpen }) => ($isOpen ? 1 : 0)};
	pointer-events: ${({ $isOpen }) => ($isOpen ? 'auto' : 'none')};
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
	left: 0;
	${({ $direction }) =>
		$direction === 'top'
			? `
        background: linear-gradient(180deg, #222 0%, rgba(34, 34, 34, 0.00) 100%);
        border-radius: 0.75rem 0.75rem 0 0;
        top: 0;
    `
			: $direction === 'bottom'
			? `
        background: linear-gradient(180deg, rgba(34, 34, 34, 0.00) 0%, #222 100%);
        border-radius: 0 0 0.75rem 0.75rem;
        bottom: 0;
    `
			: ''}
`;
