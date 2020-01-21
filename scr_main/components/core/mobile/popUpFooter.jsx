import React from 'react';
import PropTypes from 'prop-types';

const PopUpFooter = props => {
	const { visible, children } = props;
	return (
		<div
			className={`core-popup-footer ${visible ? 'core-popup-show' : ''}`}
		>
			<div className='core-popup-footer-body'>{children}</div>
		</div>
	);
};

PopUpFooter.propTypes = {
	children: PropTypes.object,
	visible: PropTypes.bool,
};

export default PopUpFooter;
