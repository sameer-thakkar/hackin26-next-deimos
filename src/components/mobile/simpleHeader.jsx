import React from 'react';
import PropTypes from 'prop-types';

const SimpleHeader = ({ text, icon, onIconClick, className }) => (
	<div
		className={`simple-header-wrapper ${
			className ? className.toString() : ''
		}`}
	>
		<div className='header-text-wrapper'>
			<span>{text}</span>
		</div>
		{icon ? (
			<div className='header-icon-wrapper' onClick={onIconClick}>
				<svg xmlns='http://www.w3.org/2000/svg' version='1.1'>
					<use xlinkHref={`/static/svg/${icon}`} />
				</svg>
			</div>
		) : null}
	</div>
);

SimpleHeader.propTypes = {
	text: PropTypes.string.isRequired,
	icon: PropTypes.string,
	onIconClick: PropTypes.func,
	className: PropTypes.string,
};

export default SimpleHeader;
