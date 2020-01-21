import React from 'react';
import PropTypes from 'prop-types';
import EmbedSvg from 'Components/core/common/embedSVG';

const CustomHeader = ({ onSVGClick, children, className, svgSymbolId }) => {
	const productPageSvg = require('../../../static/svg/product.svg');
	return (
		<div
			className={`custom-header-container ${
				className ? className.toString() : ''
			}`}
		>
			<div className='close-button-wrapper' onClick={onSVGClick}>
				<EmbedSvg
					path={productPageSvg}
					symbolID={svgSymbolId || 'cancel'}
				/>
			</div>
			<div className='header-component-wrapper'>{children}</div>
		</div>
	);
};

CustomHeader.propTypes = {
	onSVGClick: PropTypes.func,
	children: PropTypes.object,
	className: PropTypes.string,
	svgSymbolId: PropTypes.string,
};

export default CustomHeader;
