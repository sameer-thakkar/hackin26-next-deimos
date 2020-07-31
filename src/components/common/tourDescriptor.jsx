import React from 'react';
import PropTypes from 'prop-types';
import EmbedSvg from './embedSVG';
import LSpan from './localizedTags/localizedSpan';

const TourDescriptor = ({ icon, label, onClick }) => {
	const productSvg = require('Static/svg/product.svg');
	return (
		<div className='descriptor' onClick={onClick}>
			<div className='svg-image'>
				<EmbedSvg path={productSvg} symbolID={icon} />
			</div>
			<LSpan className='label'>{label}</LSpan>
		</div>
	);
};

TourDescriptor.propTypes = {
	icon: PropTypes.string.isRequired,
	label: PropTypes.string.isRequired,
	onClick: PropTypes.func,
};

export default TourDescriptor;
