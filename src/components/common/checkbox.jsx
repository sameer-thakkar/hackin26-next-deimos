import React from 'react';
import PropTypes from 'prop-types';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import EmbedSVG from 'Components/core/common/embedSVG';
import ProductSvg from '../../../static/svg/product';
import Conditional from 'Components/core/common/conditional';

const Checkbox = ({ text, checked, onToggle }) => (
	<div className='checkbox-wrapper'>
		<div
			className={`checkbox ${checked ? 'checked' : ''}`}
			onClick={onToggle}
		>
			<Conditional if={checked}>
				<EmbedSVG
					className='tick'
					path={ProductSvg}
					symbolID='rounded-tick'
				/>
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
