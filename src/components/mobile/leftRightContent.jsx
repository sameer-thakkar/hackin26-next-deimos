/*
	This component is to align two childs left and right, don't add any styling here.
	-> It should occupy the full width of it's parent component.
	-> Child components will have space in between, both left and right aligned.
*/

/* Node modules */
import React from 'react';
import PropTypes from 'prop-types';

const LeftRightContent = ({ left, right, className }) => (
	<div
		className={
			className ? `${className} left-right-content` : 'left-right-content'
		}
	>
		{left ? <div className='left-content'>{left}</div> : null}
		{right ? <div className='right-content'>{right}</div> : null}
	</div>
);

LeftRightContent.propTypes = {
	left: PropTypes.node,
	right: PropTypes.node,
	className: PropTypes.string,
};

export default LeftRightContent;
