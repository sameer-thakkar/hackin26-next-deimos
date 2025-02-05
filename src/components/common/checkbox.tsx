import type { ReactElement } from 'react';
import React from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import { CheckMarkSmall, CheckMarkSvg } from 'Assets/svg/tourListPage';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import TYPE_LABELS from 'Static/typography/labels';

import LSpan from './localizedTags/localizedSpan';
import Conditional from './conditional';

export const CheckboxWrapper = styled.div<{
	$isMobile?: boolean;
}>`
	${({ $isMobile }) => $isMobile && 'margin-top: 1.25rem;'}
	display: flex;
	user-select: none;
	align-items: center;
	label {
		display: flex;
		justify-content: center;
		align-items: center;
		.checkbox-container {
			position: relative;
			display: flex;
			align-items: center;
			margin: 0 0.625rem 0 0;
			svg {
				display: none;
				position: absolute;
				left: 50%;
				top: 50%;
				transform: translate(-50%, -50%);
				width: 0.9375rem;
				height: 0.9375rem;
			}
		}
	}
	.checkbox {
		width: 16px;
		height: 16px;
		border: 1px solid ${colors.GREY_DS.G2};
		background-color: ${colors.WHITE};
		flex-shrink: 0;
		margin: 0 0.625rem 0 0;
		cursor: pointer;
		display: flex;
		justify-content: center;
		align-items: center;
		border-radius: 0.125rem;

		svg {
			width: 0.875rem;
			height: 0.875rem;
			fill: none;
		}

		&.checked {
			background-color: ${colors.PURPS};
			border: 1px solid ${colors.PURPS};
		}
	}

	.label {
		font-family: ${fonts.HALYARD.TEXT};
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_SMALL)};
		vertical-align: middle;
	}
`;

type Props = {
	text?: string;
	checked?: boolean;
	className?: string;
	children?: ReactElement;
	renderSmallerCheckMark?: boolean;
	onToggle?: (...args: any[]) => any;
	isMobile?: boolean;
};

const Checkbox = ({
	text,
	checked,
	onToggle,
	className,
	children,
	renderSmallerCheckMark = false,
	isMobile,
}: Props) => (
	<CheckboxWrapper $isMobile={isMobile}>
		<div
			aria-checked={checked}
			className={`checkbox ${checked ? 'checked' : ''}`}
			onClick={onToggle}
			aria-labelledby='checkbox-label'
		>
			<Conditional if={checked}>
				{renderSmallerCheckMark ? <CheckMarkSmall /> : <CheckMarkSvg />}
			</Conditional>
		</div>
		{children ? (
			children
		) : (
			<LSpan
				className={`label ${className}`}
				onClick={onToggle}
				id='checkbox-label'
			>
				{text}
			</LSpan>
		)}
	</CheckboxWrapper>
);

export default Checkbox;
