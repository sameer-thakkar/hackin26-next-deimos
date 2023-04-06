import React from 'react';

import { getImgixCategoryCardImageUrl } from 'Utils/imageUtils';

type Props = {
	title?: string;
	imageURL?: string;
	className?: string;
	cityName?: string;
	clickUrl?: string;
	clickTarget?: '_blank' | '_self';
	clickEvent?: (...args: any[]) => any;
};

const CollectionCard = ({
	clickUrl,
	clickTarget,
	className,
	cityName,
	imageURL,
	title,
	clickEvent,
}: Props) => (
	<a
		className='category-card-link-wrapper block'
		href={clickUrl}
		target={clickTarget}
		rel='noopener noreferrer'
		onClick={clickEvent}
	>
		<div
			className={`category-card-wrapper ${className || ''} ${
				cityName ? '' : 'no-city-name'
			}`}
		>
			<div className='category-card'>
				<div
					className='category-image'
					style={{
						backgroundImage: `url(${getImgixCategoryCardImageUrl(
							imageURL || '',
						)})`,
					}}
				/>
				<div className='category-content-wrapper'>
					<div className='category-title'>
						<span>{title}</span>
					</div>
				</div>
			</div>
		</div>
	</a>
);

export default CollectionCard;
