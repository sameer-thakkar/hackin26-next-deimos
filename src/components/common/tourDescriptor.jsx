import React from 'react';
import PropTypes from 'prop-types';
import EmbedSvg from '../core/common/embedSVG';
import LSpan from '../core/common/localizedTags/localizedSpan';

const TourDescriptor = ({ icon, label, onClick }) => {
	const productSvg = require('../../../static/svg/product.svg');
	return (
		<div className='descriptor' onClick={onClick}>
			<div className='svg-image'>
				<EmbedSvg path={productSvg} symbolID={icon} />
			</div>
			<div>
				<LSpan className='label'>{label}</LSpan>
			</div>
		</div>
	);
};

TourDescriptor.propTypes = {
	icon: PropTypes.string.isRequired,
	label: PropTypes.string.isRequired,
	onClick: PropTypes.func,
};

export default TourDescriptor;
