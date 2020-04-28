import React from 'react';
import PropTypes from 'prop-types';
import Image from './image';
import wrapWithOnVisible from './wrapWithOnVisible';

const LazyImageComp = props => {
	const {
		visible,
		render,
		preventLoadJerk,
		height,
		width,
		...otherProps
	} = props;
	const shouldRender = visible || render;
	if (
		preventLoadJerk &&
		!shouldRender &&
		otherProps.height &&
		otherProps.width
	) {
		return (
			<div
				style={{
					display: 'inline-block',
					paddingBottom: `${(height / width) * 100}%`,
				}}
			>
				&nbsp;
			</div>
		);
	}
	return (
		<Image
			render={shouldRender}
			width={width}
			height={height}
			{...otherProps}
		/>
	);
};

LazyImageComp.defaultProps = {
	preventLoadJerk: false,
	visible: false,
};

LazyImageComp.propTypes = {
	preventLoadJerk: PropTypes.bool,
	visible: PropTypes.bool,
	render: PropTypes.bool,
	height: PropTypes.number,
	width: PropTypes.number,
};

const LazyImage = wrapWithOnVisible(LazyImageComp, {
	percent: -20,
});

export default LazyImage;
