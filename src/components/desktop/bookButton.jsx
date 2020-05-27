/* Node Dependencies */
import React from 'react';

/* Components/Containers */
import LSpan from 'Components/core/common/localizedTags/localizedSpan';

const FullWidthButton = ({ onClick, text }) => {
	return (
		<div className='button-wrapper-full-width' onClick={onClick}>
			<LSpan className='text'>{text}</LSpan>
		</div>
	);
};

export default FullWidthButton;
