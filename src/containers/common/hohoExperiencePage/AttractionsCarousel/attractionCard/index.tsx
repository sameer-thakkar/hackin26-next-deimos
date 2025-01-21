import Image from 'Components/common/image';

import type { TAttractionCard } from '../types';

import { CardContent, CardWrapper, ImageWrapper } from './styles';

const AttractionCard = (props: TAttractionCard) => {
	const { name, imageUrl, stopName, isMobile, index } = props;

	const IMAGE_DIMENSIONS = (() => {
		if (props.imageDimensions) {
			return {
				WIDTH: props.imageDimensions?.width,
				HEIGHT: props.imageDimensions?.height,
			};
		}
		if (isMobile) {
			return {
				WIDTH: 104,
				HEIGHT: 63,
			};
		}
		return {
			WIDTH: 133,
			HEIGHT: 82,
		};
	})();

	const ATTRACTIONS_PLACEHOLDER =
		'https://cdn-imgix-open.headout.com/MB/assets/attractions-placeholder.png';

	return (
		<div>
			<CardWrapper>
				<ImageWrapper>
					<Image
						key={imageUrl || name}
						src={imageUrl || ATTRACTIONS_PLACEHOLDER}
						alt={name}
						width={IMAGE_DIMENSIONS.WIDTH}
						height={IMAGE_DIMENSIONS.HEIGHT}
						priority={index < 5}
						placeholder='blur'
						draggable={false}
					/>
				</ImageWrapper>

				<CardContent>
					<div className='card-title'>{name}</div>
					<div className='card-subtitle'>{stopName}</div>
				</CardContent>
			</CardWrapper>
		</div>
	);
};

export default AttractionCard;
