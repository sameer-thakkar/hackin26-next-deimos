import React from 'react';
import PropTypes from 'prop-types';

import Image from 'Components/common/image';

const CategoryImage = props => {
	const { categories, currentHoveredItemId } = props;
	const hoveredItem = categories.find(
		item => item?.id.toString() === currentHoveredItemId,
	);
	let currentImageUrl;
	let displayName;
	if (!hoveredItem) {
		currentImageUrl =
			categories?.[0]?.cardImageUrl || categories?.[0]?.imageUrl; // Support for older categories
		displayName = categories?.[0]?.displayName;
	} else {
		currentImageUrl = hoveredItem?.cardImageUrl || hoveredItem?.imageUrl;
		displayName = hoveredItem?.displayName;
	}
	return (
		<div className='right-image'>
			<Image
				className='image-div'
				src={currentImageUrl}
				alt={displayName}
				width={250}
				height={130}
				priority={Boolean(currentHoveredItemId)}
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
