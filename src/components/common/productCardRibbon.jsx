import React from 'react';
import PropTypes from 'prop-types';
import product from 'Static/svg/product.svg';
import EmbedSVG from 'Components/core/common/embedSVG';
import Conditional from 'Components/core/common/conditional';

const FloatingRibbon = ({ string, iconSymbolID = false }) => (
	<div className='ribbon-label-generic'>
		<Conditional if={iconSymbolID}>
			<EmbedSVG
				path={product}
				symbolID={iconSymbolID}
				className='generic-ribbon-icon'
			/>
		</Conditional>
		{string}
	</div>
);

FloatingRibbon.propTypes = {
	string: PropTypes.string.isRequired,
	iconSymbolID: PropTypes.string,
};

export default FloatingRibbon;
