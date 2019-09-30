import React from 'react';
import PropTypes from 'prop-types';
import Carousel from '../core/desktop/carousel';
import YT from 'Constants/youtube';
import Image from '../core/common/image';
import PageLoader from '../core/common/pageLoader';

/**
 * this carousel handles the full banner
 * video carousel for product pages
 * @NOTE: this is an experiment showing youtube
 * videos to the user
 */
class VideoCarousel extends React.Component {
	constructor(props, context) {
		super(props, context);
		this.state = {
			videoReady: false,
			showVideo: false,
			youtube: null,
			loadedIndexes: [0],
			activeIndex: 0,
		};
	}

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

	fetchYoutubeChunk = () => {
		import(
			/* webpackChunkName: 'Youtube' */ '../core/common/youtubeVideo'
		).then(component => {
			this.setState({ youtube: component.default });
		});
	};

	playVideo = () => {
		this.videoEvent.target.playVideo();
	};

	render() {
		const { images, width, height, videoId } = this.props;
		const { youtube: Youtube, loadedIndexes, activeIndex } = this.state;
		const className = `video-carousel-wrapper ${this.props.className ||
			''}`;
		const imageComps = images.map((image, i) => (
			<Image
				key={i}
				className='core-carousel-image'
				url={image.get('url')}
				width={width}
				height={height}
				alt={image.get('alt')}
				title={image.get('title')}
				render={loadedIndexes.includes(i) || activeIndex >= i}
			/>
		));
		return (
			<div className={className}>
				<div
					className={`carousel-wrapper ${
						this.state.showVideo ? '' : 'is-active'
					}`}
				>
					<Carousel onChange={this.onIndexChange}>
						{imageComps}
					</Carousel>
					{videoId ? (
						<div className='video-carousel-play-wrapper'>
							<svg
								className='video-carousel-play'
								viewBox='0 0 24 24'
								onClick={this.onClickPlay}
							>
								<path d='M10,16.5V7.5L16,12M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2Z' />
							</svg>
						</div>
					) : null}
				</div>
				{videoId ? (
					<div
						className={`video-wrapper ${
							this.state.showVideo ? 'is-active' : ''
						}`}
					>
						{Youtube ? (
							<Youtube
								videoId={videoId}
								loop={1}
								onReady={this.onVideoReady}
								onStateChange={this.onStateChange}
							/>
						) : (
							<PageLoader className='video-loader' />
						)}
					</div>
				) : null}
			</div>
		);
	}
}

VideoCarousel.propTypes = {
	videoId: PropTypes.string,
	images: PropTypes.object.isRequired,
	className: PropTypes.string,
	width: PropTypes.number.isRequired,
	height: PropTypes.number.isRequired,
};

export default VideoCarousel;
