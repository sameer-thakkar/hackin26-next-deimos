import React from 'react';
import PropTypes from 'prop-types';
import {
	CDN_IMGIX_BASE_SERVER,
	CDN_IMGIX_OPEN_BASE_SERVER,
} from 'Constants/constants';
import { warn } from 'Utils/logUtils';
import { isDevelopmentEnvironment, isServer } from 'Utils/envUtils';
import LazyLoad from 'react-lazyload';
import withAmp from 'HOC/withAmp';

class Image extends React.PureComponent {
	constructor(...args) {
		super(...args);
		this.state = {
			render: this.props.render || false,
		};
	}

	UNSAFE_componentWillReceiveProps(nextProps) {
		const { render } = this.state;
		if (!render && nextProps.render) {
			this.timeout = setTimeout(this.triggerRender, 0);
		}
	}

	componentWillUnmount() {
		clearTimeout(this.timeout);
	}

	getRenderedImage = () => {
		const {
			url,
			width,
			height,
			format,
			amp,
			alt,
			layout,
			heightRatio,
			widthRatio,
		} = this.props;
		const otherProps = this.getOtherProps();
		let updatedUrl = url;
		updatedUrl = updatedUrl?.replace(
			's3.amazonaws.com/tourlandish',
			CDN_IMGIX_BASE_SERVER,
		);
		updatedUrl = updatedUrl?.replace(
			's3.amazonaws.com/headout-open',
			CDN_IMGIX_OPEN_BASE_SERVER,
		);

		const isImgixUrl = /imgix/.test(updatedUrl);
		if (!isImgixUrl) {
			if (amp) {
				return (
					<amp-img
						src={updatedUrl}
						height={height || heightRatio}
						width={width || widthRatio}
						alt={alt}
						layout={layout}
					/>
				);
			} else return <img src={updatedUrl} alt={alt} {...otherProps} />;
		}
		const strippedUrl = updatedUrl ? updatedUrl.split('?')[0] : '';
		const cdnUrl = strippedUrl.replace(
			'headout-s3.imgix.net',
			CDN_IMGIX_BASE_SERVER,
		);
		const makeUrl = (density = 1.5, fm = 'pjpg') => {
			const w = width ? `&w=${width * density}` : '';
			const h = height ? `&h=${height * density}` : '';
			return `${cdnUrl}?auto=compress&fm=${fm}${w}${h}&crop=faces&fit=min`;
		};
		if (amp) {
			return (
				<amp-img
					src={makeUrl(1.5, format)}
					height={height || heightRatio}
					width={width || widthRatio}
					alt={alt}
					layout={layout}
				/>
			);
		} else {
			return (
				<picture>
					<source type='image/webp' srcSet={makeUrl(1.5, 'webp')} />
					<img src={makeUrl(1.5, format)} alt={alt} {...otherProps} />
				</picture>
			);
		}
	};
	getOtherProps = () => {
		const { ...otherProps } = this.props; // eslint-disable-line no-unused-vars
		if (
			!otherProps.alt &&
			otherProps.role !== 'presentation' &&
			!isServer() &&
			isDevelopmentEnvironment()
		) {
			warn(
				'Image needs to have an alt text(`alt` prop) or role="presentation".',
			);
		}
		return otherProps;
	};
	triggerRender = () => {
		this.setState({ render: true });
	};

	render() {
		const { render } = this.state;
		const { height, url, alt, amp } = this.props;
		const otherProps = this.getOtherProps();
		if (render || amp) {
			return this.getRenderedImage();
		}

		return (
			<LazyLoad height={height}>
				<noscript>{this.getRenderedImage()}</noscript>
				<img data-src={url} alt={alt} {...otherProps} />
			</LazyLoad>
		);
	}
}

Image.propTypes = {
	url: PropTypes.string,
	width: PropTypes.number,
	height: PropTypes.number,
	render: PropTypes.bool,
	format: PropTypes.string,
	amp: PropTypes.bool,
	layout: PropTypes.string,
};

export default withAmp(Image);
