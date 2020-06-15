/* Node Dependencies */
import React from 'react';
import PropTypes from 'prop-types';

/* Components/Containers */
import LSpan from 'Components/core/common/localizedTags/localizedSpan';

const FullWidthButton = ({ onClick, text, product, lang }) => {
	return (
		<div
			className='button-wrapper-full-width'
			onClick={() => onClick({ product, lang })}
		>
			<LSpan className='text'>{text}</LSpan>
		</div>
	);
};

FullWidthButton.propTypes = {
	onClick: PropTypes.func,
	text: PropTypes.string,
	product: PropTypes.obj,
	lang: PropTypes.string,
};

export default FullWidthButton;
