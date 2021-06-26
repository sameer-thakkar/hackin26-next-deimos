import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import EmbedSvg from 'Components/common/embedSVG';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import { descriptorSvg } from 'Constants/descriptorSvg';
import Conditional from 'Components/common/conditional';
import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';

const Descriptor = styled.div`
	display: flex;
	align-items: center;
	margin-bottom: 1.6rem;
	margin-right: 1.6rem;

	.svg-image {
		svg {
			fill: ${colors.GREY['44']};
			width: 1.6em;
		}
	}
	.label {
		width: max-content;
		font-family: ${fonts.HALYARD.TEXT};
		color: ${colors.GREY['44']};
		font-size: 1.7rem;
		margin-left: 0.8rem;
	}

	@media only screen and (max-width: 768px) {
		margin-bottom: 1.2rem;
		.label {
			margin-left: 1.6rem;
			font-size: 1.5rem;
		}
	}
`;

const TourDescriptor = ({ icon, label, onClick, isMobile = true }) => {
	// This components is available only for mobile
	if (isMobile) {
		const DescriptorSVG = descriptorSvg[icon];
		return (
			<Conditional if={DescriptorSVG}>
				<Descriptor onClick={onClick}>
					<div>
						<DescriptorSVG />
					</div>
					<LSpan className='label'>{label}</LSpan>
				</Descriptor>
			</Conditional>
		);
	}
	const productSvg = require('Static/svg/product.svg');
	return (
		<Descriptor onClick={onClick}>
			<div className='svg-image'>
				<EmbedSvg path={productSvg} symbolID={icon} />
			</div>
			<LSpan className='label'>{label}</LSpan>
		</Descriptor>
	);
};

TourDescriptor.propTypes = {
	icon: PropTypes.string.isRequired,
	label: PropTypes.string.isRequired,
	onClick: PropTypes.func,
	isMobile: PropTypes.bool,
};

export default TourDescriptor;
