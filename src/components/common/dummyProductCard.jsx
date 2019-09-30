import React from 'react';
import PropTypes from 'prop-types';

const DummyProductCard = ({ position }) => (
	<div className='dummy-product-card-wrapper'>
		<div className='product-image-wrapper'>
			<div className={`shimmer shimmer-position-${position}`} />
		</div>
		<div className='product-content-wrapper'>
			<div className='product-title' />
			<div className='product-detail' />
		</div>
	</div>
);

DummyProductCard.propTypes = {
	position: PropTypes.number.isRequired,
};

export default DummyProductCard;
