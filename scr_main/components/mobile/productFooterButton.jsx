import React from 'react';
import PropTypes from 'prop-types';

import LSpan from 'Components/core/common/localizedTags/localizedSpan';

const ProductFooterButton = ({ className, text, onClick }) => (
	<div className='product-footer'>
		<div
			className={`book-now ${className ? className.toString() : ''}`}
			onClick={onClick}
		>
			<LSpan>{text}</LSpan>
		</div>
	</div>
);

ProductFooterButton.propTypes = {
	className: PropTypes.string,
	text: PropTypes.string.isRequired,
	onClick: PropTypes.func.isRequired,
};

export default ProductFooterButton;
