import React from 'react';
import PropTypes from 'prop-types';
import LSpan from './localizedTags/localizedSpan';
import Conditional from './conditional';

import { RoundedTickSvg } from 'Assets/svg/product';

const Checkbox = ({ text, checked, onToggle }) => (
	<div className='checkbox-wrapper'>
		<div
			className={`checkbox ${checked ? 'checked' : ''}`}
			onClick={onToggle}
		>
			<Conditional if={checked}>
				<RoundedTickSvg className='tick' />
			</Conditional>
		</div>
		<LSpan>{text}</LSpan>
	</div>
);

Checkbox.propTypes = {
	text: PropTypes.string.isRequired,
	checked: PropTypes.bool,
	onToggle: PropTypes.func,
};

export default Checkbox;
