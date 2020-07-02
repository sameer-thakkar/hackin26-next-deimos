/* Node Dependencies */
import React from 'react';
import styled from 'styled-components';
import PropTypes from 'prop-types';

/* Components/Containers */
import Carousel from 'Components/core/desktop/carousel';
import Image from 'Components/core/common/image';
import Youtube from 'Components/core/common/youtubeVideo';
import PageLoader from 'Components/core/common/pageLoader';

/* Constants */
import YT from 'Constants/youtube';

/* Utils */
import PlatformUtils from 'Utils/platformUtils';

/* Fonts/Colors */
import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';

const SafetyMediaCarouselContainer = styled.div`
	width: 100%;
	height: 45em;
	margin-top: 4.8em;
	@media (max-width : 768px) ${({ isMobile }) => isMobile ? ', all' : ''}{
	}
`;

const MediaContainer = styled.div`
	width: 100%;
	height: 100%;
	line-height: 0;
	
	img{
		height: 39.4em!important;
	}
`;

const MediaDescription = styled.div`
	background-color: ${colors.BLACK};
	display: flex;
	justify-content: flex-start;
	align-items: center;
	padding: 0 1.6em;
	font-size: 1.2em!important;
	font-family: ${fonts.AVENIR};
	font-weight: ${fonts.FONT_WEIGHT.NORMAL};
	line-height: 1.5em!important;
	color: ${colors.WHITE};
	height: 4.67em;
`;

class SafetyMediaCarousel extends React.Component {

	state = {
		videoReady: false,
		showVideo: false,
		youtube: null,
		loadedIndexes: [0],
		activeIndex: 0,
	};

	onClickPlay = () => {
		if (this.state.youtube && this.videoEvent) {
			this.playVideo();
		} else {
			this.fetchYoutubeChunk();
			this.setState({ showVideo: true });
		}
	};

	onIndexChange = index => {
		this.setState({
			activeIndex: index,
			loadedIndexes: [...this.state.loadedIndexes, index],
		});
	};

	// handle youtube iframe events
	onStateChange = e => {
		switch (e.data) {
			case YT.State.ENDED:
				this.setState({ showVideo: false });
				break;
			case YT.State.PLAYING:
				this.setState({ showVideo: true });
				break;
			case YT.State.PAUSED:
				// @NOTE: called everytime a seek is started
				this.setState({ showVideo: false });
				break;
			case YT.State.BUFFERING:
				this.setState({ showVideo: true });
				break;
			default:
				break;
		}
	};

	onVideoReady = e => {
		this.videoEvent = e;
		this.setState({ videoReady: true });
		if (this.state.showVideo) this.playVideo();
	};

	playVideo = () => {
		this.videoEvent.target.playVideo();
	};

	mediaComps = () => {
		const { media : {safetyImages : images} } = this.props.product;
		const { loadedIndexes, activeIndex } = this.state;
		return images.map((media, i) => {
			const {url, altText, description} = media;
			return(
				<MediaContainer>
					<Image
						key={i}
						className='core-carousel-image'
						url={url}
						alt={altText}
						render={loadedIndexes.includes(i) || activeIndex >= i}
					/>
					<MediaDescription>{description}</MediaDescription>
				</MediaContainer>
			)
		});
	};

	render() {
		return (
			<SafetyMediaCarouselContainer className={'video-carousel-wrapper'}>
				<Carousel
					isMobile={!PlatformUtils.isDesktop()}
					onChange={this.onIndexChange}
					safetyDetailsCarousel
				>
					{this.mediaComps()}
				</Carousel>
			</SafetyMediaCarouselContainer>
		);
	}
}

SafetyMediaCarousel.propTypes = {
	product: PropTypes.object
};

export default SafetyMediaCarousel;
