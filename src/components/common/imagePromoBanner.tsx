import { useSelector } from 'react-redux';
import Link from 'next/link';
import styled from 'styled-components';

import Image from 'Components/common/image';

import { getExperiencePageUrl } from 'Utils/productUtils';
import { getDeviceType } from 'Utils/stateUtils';

import { DEVICE_TYPE } from 'Constants/constants';

import colors from 'Static/typography/colors';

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
	const experienceUrl = getExperiencePageUrl({
		id: tgid,
		lang,
	});
	const isDesktop =
		useSelector(state => getDeviceType(state)) === DEVICE_TYPE.DESKTOP;

	return (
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
				/>
			</ImageContainer>
		</Link>
	);
};

export default ImagePromoBanner;
