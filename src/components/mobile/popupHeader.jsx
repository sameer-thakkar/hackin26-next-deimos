import React from 'react';
import PropTypes from 'prop-types';
import EmbedSvg from 'Components/core/common/embedSVG';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';

const SelectScreenPopupHeader = ({ heading, onClose }) => {
	const svgFileLocation = require('../../../static/svg/product.svg');
	return (
		<div className='select-screen-popup-header'>
			<div className='exit-button-div' onClick={onClose}>
				<EmbedSvg path={svgFileLocation} symbolID='cancel' />
			</div>
			<LSpan className='popup-header-text'>{heading}</LSpan>
		</div>
	);
};

SelectScreenPopupHeader.propTypes = {
	heading: PropTypes.string,
	onClose: PropTypes.func,
};

export default SelectScreenPopupHeader;
