import React from 'react';
import PropTypes from 'prop-types';
import Image from '../core/common/image';

const CategoryImage = props => {
	const { categories, currentHoveredItemId } = props;
	const hoveredItem = categories.find(
		item => item.get('id').toString() === currentHoveredItemId,
	);
	let currentImageUrl;
	let displayName;
	if (!hoveredItem) {
		currentImageUrl =
			categories.first().get('cardImageUrl') ||
			categories.first().get('imageUrl'); // Support for older categories
		displayName = categories.first().get('displayName');
	} else {
		currentImageUrl =
			hoveredItem.get('cardImageUrl') || hoveredItem.get('imageUrl');
		displayName = hoveredItem.get('displayName');
	}
	return (
		<div className='right-image'>
			<Image
				className='image-div'
				url={currentImageUrl}
				alt={displayName}
				width={250}
				height={130}
				render={Boolean(currentHoveredItemId)}
			/>
			<div className='display-name-div'>{displayName}</div>
		</div>
	);
};

CategoryImage.propTypes = {
	categories: PropTypes.object,
	currentHoveredItemId: PropTypes.string,
};

export default CategoryImage;
