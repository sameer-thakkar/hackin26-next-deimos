import dynamic from 'next/dynamic';
import styled from 'styled-components';

import RenderOneOf from 'Components/common/renderOneOf';

import colors from 'Static/typography/colors';

const Image = dynamic(() => import('Components/common/image'));
const YoutubeVideo = dynamic(() => import('Components/common/youtubeVideo'), {
	ssr: false,
});

const MediaContainer = styled.div`
	height: 49.5rem;
	border-radius: 1.2rem;
	background: ${colors.SKELETON_GREY};

	.banner-image,
	.banner-video {
		border-radius: 1.2rem;
	}

	.banner-video {
		height: 100%;
	}
`;

type Media = {
	url: string;
	alt: string;
	title?: string;
	credit?: string;
};

type SingleBannerProps = {
	imageUpload?: Media;
	experienceVideo?: Media;
};

const SingleMediaBanner = ({
	imageUpload,
	experienceVideo,
}: SingleBannerProps) => {
	return (
		<MediaContainer className='media-container'>
			<RenderOneOf
				positionalConditions={[!!experienceVideo, !!imageUpload]}
			>
				<YoutubeVideo
					containerClass='banner-video'
					thumbnailUrl={imageUpload?.url}
					videoUrl={experienceVideo?.url!}
				/>

				<Image
					priority
					src={imageUpload?.url!}
					alt={imageUpload?.alt!}
					className='banner-image'
					width={792}
					height={495}
					cropFaces={false}
				/>
			</RenderOneOf>
		</MediaContainer>
	);
};

export default SingleMediaBanner;
