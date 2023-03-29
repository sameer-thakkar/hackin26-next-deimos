import React from 'react';
import Link from 'next/link';
import PropTypes from 'prop-types';

import { getImgixImageUrlFixed } from 'Utils/imageUtils';

import { strings } from 'Constants/strings';

import LineLoader from './lineLoader';

const WishlistCard = ({ linkTo, linkHref, wishlist, imageUrl }) => {
	const { tourGroupIds } = wishlist;
	const label =
		tourGroupIds.length === 1
			? strings.LISTING_SINGULAR
			: strings.LISTING_PLURAL;
	return (
		<Link prefetch={false} as={linkTo} href={linkHref}>
			<a>
				<div className='wishlist-card-container'>
					<div className='content-container'>
						<div
							className='image-container'
							style={{
								backgroundImage: `url(${getImgixImageUrlFixed({
									url: imageUrl,
									width: 340,
									height: 180,
								})})`,
							}}
						/>
						<div className='text-container'>
							{wishlist ? (
								<p className='block core-text text-title'>
									{wishlist?.title}
								</p>
							) : (
								<LineLoader
									style={{ width: '50%', height: '2.8em' }}
								/>
							)}
							<div className='text-separator' />
							{wishlist ? (
								<p className='block core-text text-listing'>
									{strings.formatString(
										label,
										wishlist?.tourGroupIds.length,
									)}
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
	linkHref: PropTypes.string,
	wishlist: PropTypes.object,
	imageUrl: PropTypes.string,
};

export default WishlistCard;
