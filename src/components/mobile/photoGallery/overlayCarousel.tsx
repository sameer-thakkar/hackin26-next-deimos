import { forwardRef, useImperativeHandle, useRef, useState } from 'react';

import Image from 'Components/common/image';
import { DummyImage } from 'Components/mobile/mbSelectScreen/skeletonLoader';

import {
	CarouselContainer,
	CarouselImage,
	CarouselSlides,
	HideOverflow,
} from './styles';

interface ImageProps {
	url: string;
	alt: string;
}

type CarouselProps = {
	images: ImageProps[];
	height: number;
	width: number;
	activeSection: string;
};

export const OverlayCarousel = forwardRef(
	({ images, height, width, activeSection }: CarouselProps, ref) => {
		const carouselRef = useRef<HTMLDivElement>(null);
		const slideRef = useRef<HTMLDivElement>(null);

		const [isRtl, setisRtl] = useState<boolean>(true);

		useImperativeHandle(ref, () => ({
			getAlert(index: number, rtl: boolean = true) {
				setisRtl(rtl);
				if (!carouselRef?.current || !slideRef?.current) return;

				const ele = slideRef.current;
				if (!rtl) ele.style.transform = `translateX(-${index * 100}%)`;
				setTimeout(() => {
					ele.style.transition = `transform 0.3s ease-in-out`;
					carouselRef.current!.style.zIndex = '1000';
					ele.style.transform = rtl
						? `translateX(-${index * 100}%)`
						: `translateX(${index * 100}%)`;
				}, 0);
			},
		}));

		const handleTransitionEnd = () => {
			if (!carouselRef?.current || !slideRef?.current) return;
			const ele = slideRef.current;
			carouselRef.current.style.zIndex = '-1';
			ele.style.transition = `none`;
			ele.style.transform = `translateX(0)`;
		};

		const imageArray = isRtl ? images : images?.reverse();

		return (
			<CarouselContainer $activeSection={activeSection} ref={carouselRef}>
				<HideOverflow>
					<CarouselSlides
						ref={slideRef}
						onTransitionEnd={handleTransitionEnd}
					>
						{imageArray?.map((item: any, index: number) => (
							<CarouselImage
								$activeSection={activeSection}
								key={item?.url + index}
							>
								<Image
									draggable={false}
									layout='fill'
									height={height}
									width={width}
									src={item.url}
									alt={item.alt}
								/>
								<DummyImage />
							</CarouselImage>
						))}
					</CarouselSlides>
				</HideOverflow>
			</CarouselContainer>
		);
	},
);

OverlayCarousel.displayName = 'OverlayCarousel';
