import { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';

import Conditional from 'Components/common/conditional';
import {
	ImageGalleryWrapper,
	ShowAllPhotosButton,
	slideOverrideStyles,
	slidesWrapperOverrideStyles,
	ViewMoreOverlay,
} from 'Components/common/hopOnHopOff/imageGallery/style';
import Image from 'Components/common/image';
import PhotoGallery from 'Components/desktop/photoGallery';

import { ImageSvg } from 'Assets/commonSvgs';

import { trackEvent } from 'Utils/analytics';
import PlatformUtils from 'Utils/platformUtils';
import { getProduct } from 'Utils/stateUtils';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { strings } from 'Constants/strings';

interface ImageGalleryProps {
	tgid: number;
	heroImageDimension?: {
		width: number;
		height: number;
	};
	imageDimensions?: {
		width: number;
		height: number;
	};
}

const ImageGallery = ({
	tgid,
	heroImageDimension,
	imageDimensions,
}: ImageGalleryProps) => {
	const [isGalleryOpen, setIsGalleryOpen] = useState(false);
	const [initialIndex, setInitialIndex] = useState(0);

	const product = useSelector(state => getProduct(state, tgid));
	const { imageUploads } = product;

	const isMobile = !PlatformUtils.isDesktop();

	const onShowAllPhotos = (index: number) => {
		setInitialIndex(index);
		setIsGalleryOpen(true);
		trackEvent({
			eventName: ANALYTICS_EVENTS.IMAGE_GALLERY.OPENED,
			[ANALYTICS_PROPERTIES.TOUR_GROUP_ID]: tgid,
		});
	};

	const onClose = () => {
		setIsGalleryOpen(false);
		trackEvent({
			eventName: ANALYTICS_EVENTS.IMAGE_GALLERY.CLOSED,
			[ANALYTICS_PROPERTIES.TOUR_GROUP_ID]: tgid,
		});
	};

	const getImageDimensions = (index: number) => {
		if (index === 0) {
			return heroImageDimension ?? { width: 414, height: 294 };
		}
		return imageDimensions ?? { width: 142, height: 143 };
	};

	return (
		<ImageGalleryWrapper>
			<Conditional if={!isMobile}>
				{imageUploads.slice(0, 5).map((image: any, index: number) => (
					<div
						className='image-wrapper'
						key={index}
						onClick={() => onShowAllPhotos(index)}
					>
						<Image
							alt={image.caption}
							src={image.url}
							width={getImageDimensions(index).width}
							height={getImageDimensions(index).height}
						/>
						<Conditional if={index === 4}>
							<ViewMoreOverlay>
								<ShowAllPhotosButton>
									<ImageSvg />
									{strings.HOHO.SHOW_ALL_PHOTOS}
								</ShowAllPhotosButton>
							</ViewMoreOverlay>
						</Conditional>
					</div>
				))}
			</Conditional>
			<Conditional if={isMobile}>
				{imageUploads.slice(0, 3).map((image: any, index: number) => (
					<div
						className='image-wrapper'
						key={index}
						onClick={() => onShowAllPhotos(index)}
					>
						<Image
							alt={image.caption}
							src={image.url}
							width={index == 0 ? 343 : 168}
							height={index === 0 ? 212 : 104}
						/>
						<Conditional if={index === 2}>
							<ViewMoreOverlay>
								<ShowAllPhotosButton>
									<ImageSvg />
									{strings.HOHO.SHOW_ALL_PHOTOS}
								</ShowAllPhotosButton>
							</ViewMoreOverlay>
						</Conditional>
					</div>
				))}
			</Conditional>
			<Conditional if={isGalleryOpen}>
				<PhotoGallery
					imageUploads={imageUploads}
					productName={'All photos'}
					showGallery={isGalleryOpen}
					initialIndex={initialIndex}
					reviews={[]}
					onClose={onClose}
					onActiveIndexChange={index => {
						trackEvent({
							eventName:
								ANALYTICS_EVENTS.IMAGE_GALLERY.IMAGE_VIEWED,
							[ANALYTICS_PROPERTIES.RANKING]: index + 1,
						});
					}}
					slidesWrapperOverrideStyles={
						isMobile ? slidesWrapperOverrideStyles : {}
					}
					slideOverrideStyles={isMobile ? slideOverrideStyles : {}}
				/>
			</Conditional>
		</ImageGalleryWrapper>
	);
};

export default ImageGallery;
