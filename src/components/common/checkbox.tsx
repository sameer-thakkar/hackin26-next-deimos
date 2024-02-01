import React, { ReactElement } from 'react';
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import { CheckMarkSvg } from 'Assets/svg/tourListPage';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import TYPE_LABELS from 'Static/typography/labels';

import LSpan from './localizedTags/localizedSpan';
import Conditional from './conditional';

const CheckboxWrapper = styled.div`
	margin-top: 2rem;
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
			margin: 0 1rem 0 0;
			svg {
				display: none;
				position: absolute;
				left: 50%;
				top: 50%;
				transform: translate(-50%, -50%);
				width: 1.5rem;
				height: 1.5rem;
			}
		}
	}
	.checkbox {
		width: 2em;
		height: 2em;
		border: 1px solid ${colors.GREY_DS.G2};
		background-color: ${colors.WHITE};
		flex-shrink: 0;
		margin: 0 1em 0 0;
		cursor: pointer;
		display: flex;
		justify-content: center;
		align-items: center;
		border-radius: 0.2em;

		svg {
			width: 1.4em;
			height: 1.4em;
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
	onToggle?: (...args: any[]) => any;
};

const Checkbox = ({ text, checked, onToggle, className, children }: Props) => (
	<CheckboxWrapper>
		<div
			aria-checked={checked}
			className={`checkbox ${checked ? 'checked' : ''}`}
			onClick={onToggle}
			aria-labelledby='checkbox-label'
		>
			<Conditional if={checked}>
				<CheckMarkSvg />
			</Conditional>
		</div>
		{children ? (
			children
		) : (
			<LSpan className={`label ${className}`} id='checkbox-label'>
				{text}
			</LSpan>
		)}
	</CheckboxWrapper>
);

export default Checkbox;
