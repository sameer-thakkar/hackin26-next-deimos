import React from 'react';
import PropTypes from 'prop-types';
import LSpan from './localizedTags/localizedSpan';
import EmbedSVG from './embedSVG';
import ProductSvg from 'Static/svg/product.svg';
import Conditional from './conditional';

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
