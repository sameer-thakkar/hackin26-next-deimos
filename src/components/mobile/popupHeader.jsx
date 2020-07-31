import React from 'react';
import PropTypes from 'prop-types';
import EmbedSvg from '../common/embedSVG';
import LSpan from '../common/localizedTags/localizedSpan';
import Conditional from '../common/conditional';

const SelectScreenPopupHeader = ({ heading, onClose, isFullWidthSlider }) => {
	const svgFileLocation = require('Static/svg/product.svg');
	return (
		<div className={`select-screen-popup-header`}>
			<Conditional if={!isFullWidthSlider}>
				<div className='exit-button-div' onClick={onClose}>
					<EmbedSvg path={svgFileLocation} symbolID='cancel' />
				</div>
			</Conditional>
			<LSpan className='popup-header-text'>{heading}</LSpan>
		</div>
	);
};

SelectScreenPopupHeader.propTypes = {
	heading: PropTypes.string,
	onClose: PropTypes.func,
	isFullWidthSlider: PropTypes.bool,
};

export default SelectScreenPopupHeader;
