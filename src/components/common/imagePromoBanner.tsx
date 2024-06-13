import { useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import Link from 'next/link';
import styled from 'styled-components';

import Image from 'Components/common/image';

import { getExperiencePageUrl } from 'Utils/productUtils';
import { getDeviceType } from 'Utils/stateUtils';

import { DEVICE_TYPE, FIREWORKS_LOTTIE_URL } from 'Constants/constants';

import colors from 'Static/typography/colors';

const PromoWrapper = styled.div<{
	$height: number;
	$width: number;
}>`
	width: ${({ $width }) => `${$width / 16}rem`};
	position: relative;
	overflow: hidden;
	margin-top: 2rem;

	.fireworks-lottie {
		overflow: hidden;
		height: ${({ $height }) => `${$height / 16}rem`};
		width: 115%;
		right: -1.5rem;
		position: absolute;
		pointer-events: none;
		margin-top: -20.5rem;
	}

	@media only screen and (min-width: 768px) {
		.fireworks-lottie {
			height: 120%;
			width: 100%;
			right: -15rem;
			margin-top: -27rem;
		}
	}
`;

const ImageContainer = styled.div`
	background: ${colors.SKELETON_GREY};
`;

type TImagePromoBannerProps = {
	tgid: number;
	imageUrl: string;
	imageAlt: string;
	height: number;
	width: number;
	lang: string;
	onBannerClick?: () => void;
};

const ImagePromoBanner = ({
	tgid,
	imageUrl,
	imageAlt,
	height,
	width,
	lang,
	onBannerClick,
}: TImagePromoBannerProps) => {
	const lottieContainerRef = useRef<HTMLDivElement | null>(null);
	const experienceUrl = getExperiencePageUrl({
		id: tgid,
		lang,
	});
	const isDesktop =
		useSelector(state => getDeviceType(state)) === DEVICE_TYPE.DESKTOP;

	useEffect(() => {
		if (lottieContainerRef.current) {
			import('lottie-web').then(lottieWebInstance => {
				lottieWebInstance.default.loadAnimation({
					autoplay: true,
					loop: true,
					path: FIREWORKS_LOTTIE_URL,
					container: lottieContainerRef.current!,
					rendererSettings: {
						filterSize: {
							width: '200%',
							height: '200%',
							x: '-50%',
							y: '-50%',
						},
					},
				});
			});
		}
	});

	return (
		<PromoWrapper $height={height} $width={width}>
			<Link href={experienceUrl} passHref>
				<ImageContainer
					onClick={onBannerClick}
					as={'a'}
					target={isDesktop ? '_blank' : '_self'}
				>
					<Image
						src={imageUrl}
						alt={imageAlt}
						height={height}
						width={width}
						enhance
					/>
				</ImageContainer>
			</Link>
			<div className='fireworks-lottie' ref={lottieContainerRef} />
		</PromoWrapper>
	);
};

export default ImagePromoBanner;
