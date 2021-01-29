import React from 'react';
import PropTypes from 'prop-types';
import EmbedSvg from './embedSVG';
import LSpan from './localizedTags/localizedSpan';
import { descriptorSvg } from 'Constants/descriptorSvg';
import Conditional from 'Components/common/conditional';

const TourDescriptor = ({ icon, label, onClick, isMobile = true }) => {
	// This components is available only for mobile
	if (isMobile) {
		const DescriptorSVG = descriptorSvg[icon];
		return (
			<Conditional if={DescriptorSVG}>
				<div className='descriptor' onClick={onClick}>
					<div>
						<DescriptorSVG />
					</div>
					<LSpan className='label'>{label}</LSpan>
				</div>
			</Conditional>
		);
	}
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
	isMobile: PropTypes.bool,
};

export default TourDescriptor;
