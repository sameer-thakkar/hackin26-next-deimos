import React from 'react';

import { CancelSvg } from 'Assets/svg/product';

import Conditional from '../common/conditional';
import LSpan from '../common/localizedTags/localizedSpan';

type Props = {
    heading?: string;
    onClose?: (...args: any[]) => any;
    isFullWidthSlider?: boolean;
};

const SelectScreenPopupHeader = ({ heading, onClose, isFullWidthSlider }: Props) => {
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

export default SelectScreenPopupHeader;
