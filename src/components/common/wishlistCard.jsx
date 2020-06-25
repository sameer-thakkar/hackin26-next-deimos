import React from 'react';
import PropTypes from 'prop-types';
import Link from 'next/link';
import LineLoader from '../core/common/lineLoader';
import ImageUtils from 'Utils/imageUtils';

const WishlistCard = props => {
	const { linkTo, wishlist, imageUrl } = props;
	const { tourGroupIds } = wishlist;
	const label = `listing${tourGroupIds.size !== 1 ? 's' : ''}`;
	return (
		<Link prefetch={false} href={linkTo}>
			<a>
				<div className='wishlist-card-container'>
					<div className='content-container'>
						<div
							className='image-container'
							style={{
								backgroundImage: `url(${ImageUtils.getImgixImageUrlFixed(
									imageUrl,
									340,
									180,
								)})`,
							}}
						/>
						<div className='text-container'>
							{wishlist ? (
								<p className='block core-text text-title'>
									{wishlist.get('title')}
								</p>
							) : (
								<LineLoader
									style={{ width: '50%', height: '2.8em' }}
								/>
							)}
							<div className='text-separator' />
							{wishlist ? (
								<p className='block core-text text-listing'>
									{wishlist.get('tourGroupIds').size} {label}
								</p>
							) : (
								<LineLoader
									style={{ width: '20%', height: '1.5rem' }}
								/>
							)}
						</div>
					</div>
				</div>
			</a>
		</Link>
	);
};

WishlistCard.propTypes = {
	linkTo: PropTypes.string,
	// this is the immutable object
	wishlist: PropTypes.object,
	imageUrl: PropTypes.string,
};

export default WishlistCard;
