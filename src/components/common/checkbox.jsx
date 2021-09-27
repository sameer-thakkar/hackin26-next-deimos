import React from 'react';
import styled from 'styled-components';
import PropTypes from 'prop-types';

import LSpan from './localizedTags/localizedSpan';
import Conditional from './conditional';

import { RoundedTickSvg } from 'Assets/svg/product';
import colors from 'Static/typography/colors';
import { getFontDetailsByLabel } from '@headout/aer';
import TYPE_LABELS from 'Static/typography/labels';
import fonts from 'Static/typography/fonts';

const CheckboxWrapper = styled.div`
	margin-top: 1.5rem;
	display: flex;
	user-select: none;

	.checkbox {
		width: 2em;
		height: 2em;
		border: 1px solid ${colors.GREY.C4};
		background-color: ${colors.WHITE};
		flex-shrink: 0;
		margin: 0 1rem 0 0;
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
			background-color: ${colors.PINK};
			border: 1px solid ${colors.PINK};
		}
	}

	.label {
		font-family: ${fonts.HALYARD.TEXT};
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_SMALL)}
		vertical-align: middle;
	}
`;

const Checkbox = ({ text, checked, onToggle, className }) => (
	<CheckboxWrapper>
		<div
			className={`checkbox ${checked ? 'checked' : ''}`}
			onClick={onToggle}
		>
			<Conditional if={checked}>
				<RoundedTickSvg />
			</Conditional>
		</div>
		<LSpan className={`label ${className}`}>{text}</LSpan>
	</CheckboxWrapper>
);

Checkbox.propTypes = {
	text: PropTypes.string,
	checked: PropTypes.bool,
	onToggle: PropTypes.func,
};

export default Checkbox;
