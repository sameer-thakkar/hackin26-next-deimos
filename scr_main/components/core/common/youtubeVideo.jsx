import React from 'react';
import PropTypes from 'prop-types';
import YouTube from 'react-youtube';
import UrlUtils from 'Utils/urlUtils';
import embedScript from 'Components/common/embedScript';

/**
 * This is a wrapper around the YouTube video
 * component with some sane props and handlers
 * Reference links:
 *  YouTube Player Variables (playerVars): https://developers.google.com/youtube/player_parameters
 *  YouTube iFrame API: https://developers.google.com/youtube/iframe_api_reference#Functions
 */
class YouTubeVideo extends React.PureComponent {
	componentDidMount() {
		if (!document.getElementById('ytIframeLib')) {
			embedScript({
				id: 'ytIframeLib',
				type: 'text/javascript',
				scriptAsync: true,
				scriptSrc: 'https://www.youtube.com/iframe_api',
			});
		}
	}

	getDefaultOpts() {
		return {
			height: '100%',
			width: '100%',
			playerVars: {
				autoplay: 0,
				disablekb: 1,
				enablejsapi: 1,
				modestbranding: 1,
				color: 'white',
				loop: this.props.loop,
				rel: 0,
				showinfo: 0,
				origin: UrlUtils.getBaseUrl(),
			},
		};
	}

	render() {
		return (
			<YouTube
				videoId={this.props.videoId}
				opts={this.getDefaultOpts()}
				onReady={this.props.onReady}
				onPlay={this.props.onPlay}
				onPause={this.props.onPause}
				onStateChange={this.props.onStateChange}
			/>
		);
	}
}

YouTubeVideo.propTypes = {
	videoId: PropTypes.string.isRequired,
	loop: PropTypes.oneOf([0, 1]),
	onReady: PropTypes.func,
	onPlay: PropTypes.func,
	onPause: PropTypes.func,
	onStateChange: PropTypes.func,
};

YouTubeVideo.defaultProps = {
	loop: 0,
};

export default YouTubeVideo;
