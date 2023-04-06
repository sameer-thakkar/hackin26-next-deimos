import React from 'react';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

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
    onToggle?: (...args: any[]) => any;
};

// @ts-expect-error TS(2339): Property 'className' does not exist on type 'Props... Remove this comment to see the full error message
const Checkbox = ({ text, checked, onToggle, className }: Props) => (
	<CheckboxWrapper>
		<div
			className={`checkbox ${checked ? 'checked' : ''}`}
			onClick={onToggle}
		>

			<Conditional if={checked}>
				<CheckMarkSvg />
			</Conditional>
		</div>
		<LSpan className={`label ${className}`}>{text}</LSpan>
	</CheckboxWrapper>
);

export default Checkbox;
