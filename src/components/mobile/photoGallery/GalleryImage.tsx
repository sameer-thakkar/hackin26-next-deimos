import { useState } from 'react';

import Image from 'Components/common/image';
import { DummyImage } from 'Components/mobile/mbSelectScreen/skeletonLoader';

type GalleryImageProps = {
	item: any;
	width: number;
	height: number;
};

export const GalleryImage = ({ item, width, height }: GalleryImageProps) => {
	const [isLoaded, setIsLoaded] = useState(false);

	return (
		<>
			{!isLoaded && <DummyImage />}
			<Image
				width={width}
				height={height}
				layout='fill'
				src={item.url}
				alt={item.name}
				draggable={false}
				onLoadingComplete={() => setIsLoaded(true)}
				enhance
			/>
		</>
	);
};
