import Image from 'Components/common/image';

import { CardContent, CardWrapper, ImageWrapper } from './styles';

const AttractionCard = (props: any) => {
	const { name, imageUrl, stopName, isMobile, index } = props;
	const IMAGE_DIMENSIONS = {
		WIDTH: isMobile ? 104 : 133,
		HEIGHT: isMobile ? 63 : 82,
	};

	return (
		<div>
			<CardWrapper>
				<ImageWrapper>
					<Image
						key={imageUrl}
						src={imageUrl}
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
