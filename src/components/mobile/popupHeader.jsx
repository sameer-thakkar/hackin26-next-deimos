import React from 'react';
import PropTypes from 'prop-types';

import { CancelSvg } from 'Assets/svg/product';

import Conditional from '../common/conditional';
import LSpan from '../common/localizedTags/localizedSpan';

const SelectScreenPopupHeader = ({ heading, onClose, isFullWidthSlider }) => {
	return (
		<div className={`select-screen-popup-header`}>
			<Conditional if={!isFullWidthSlider}>
				<div className='exit-button-div' onClick={onClose}>
					<CancelSvg />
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
