import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';
import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';

const CoreToolTipText = styled.div`
	span,
	p {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
		color: ${colors.GREY['44']};
	}
`;

const ToolTip = ({ children, show, position, className }) => {
	const pos = position || 'bl';
	const hide = show ? '' : 'core-tooltip-hide';

	return (
		<div
			className={`core-tooltip-wrapper ${
				className || ''
			} ${hide} core-tooltip-${pos}`}
		>
			<div className='core-tooltip-container'>
				<div className='core-tooltip'>
					<CoreToolTipText>{children}</CoreToolTipText>
				</div>
			</div>
		</div>
	);
};

ToolTip.propTypes = {
	children: PropTypes.object,
	position: PropTypes.oneOf(['tl', 'tr', 'bl', 'br', 'l', 'r', 'tc', 'bc']),
	className: PropTypes.string,
	show: PropTypes.bool,
};

export default ToolTip;
