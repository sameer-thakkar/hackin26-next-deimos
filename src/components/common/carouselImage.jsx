import React from 'react';
import PropTypes from 'prop-types';
import { isServer } from 'Utils/envUtils';
import { getImgixCarouselImageUrl } from 'Utils/imageUtils';

class CarouselImage extends React.Component {
	static propTypes = {
		image: PropTypes.object,
		handleImageLoaded: PropTypes.func,
	};

	constructor(props, context) {
		super(props, context);
		this.state = {
			isLoaded: false,
		};
	}

	handleImageLoaded = () => {
		this.setState({ isLoaded: true });
		this.props.handleImageLoaded();
	};

	render() {
		// TODO: we are anyways going to change the carousel component, so to avoid changing carousel isloaded logic I am not rendering it on the server itself.
		// You will see the warning in react for re-render of that component.
		if (isServer()) {
			return <div />;
		}

		const { url, alt, title } = this.props.image;
		return (
			<div>
				<img
					className={`carousel-image ${
						this.state.isLoaded ? 'is-loaded' : ''
					}`}
					role='presentation'
					src={`${getImgixCarouselImageUrl(url)}`}
					alt={alt}
					title={title}
					onLoad={() => {
						this.handleImageLoaded();
					}}
					onError={() => {
						this.handleImageLoaded();
					}}
				/>
			</div>
		);
	}
}

export default CarouselImage;
