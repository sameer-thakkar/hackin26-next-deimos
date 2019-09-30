import React from 'react';
import PropTypes from 'prop-types';
import Image from './image';
import wrapWithOnVisible from './wrapWithOnVisible';

const LazyImage = props => {
	const { visible, render, preventLoadJerk, ...otherProps } = props;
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
					paddingBottom: `${(otherProps.height / otherProps.width) *
						100}%`,
				}}
			>
				&nbsp;
			</div>
		);
	}
	return <Image render={shouldRender} {...otherProps} />;
};

LazyImage.defaultProps = {
	preventLoadJerk: false,
	visible: false,
};

LazyImage.propTypes = {
	preventLoadJerk: PropTypes.bool,
	visible: PropTypes.bool,
	render: PropTypes.bool,
};

const LazyImageWrapper = wrapWithOnVisible(LazyImage, {
	percent: -20,
});

export default LazyImageWrapper;
