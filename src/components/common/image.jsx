import React from 'react';
import PropTypes from 'prop-types';
import { CDN_IMGIX_BASE_SERVER } from 'Constants/constants';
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

	componentWillReceiveProps(nextProps) {
		const { render } = this.state;
		if (!render && nextProps.render) {
			this.timeout = setTimeout(this.triggerRender, 0);
		}
	}

	componentWillUnmount() {
		clearTimeout(this.timeout);
	}

	getRenderedImage = () => {
		const { url, width, height, format, amp, alt, layout } = this.props;
		const otherProps = this.getOtherProps();
		const isImgixUrl = /imgix/.test(url);
		if (!isImgixUrl) {
			if (amp)
				return (
					<amp-img
						src={url}
						height={height}
						width={width}
						alt={alt}
						layout={layout}
					/>
				);
			else return <img src={url} alt={alt} {...otherProps} />;
		}
		const strippedUrl = url ? url.split('?')[0] : '';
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
					height={height}
					width={width}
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
			// Removing the _owner line since it's not stable and has broken in recent version.
			// const parentCompName = this._reactInternalInstance._currentElement._owner._instance.__proto__.constructor.name; // eslint-disable-line
			// LogUtils.warn('Image needs to have an alt text(`alt` prop) or role="presentation".', parentCompName);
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
	url: PropTypes.string.isRequired,
	width: PropTypes.number,
	height: PropTypes.number,
	render: PropTypes.bool,
	format: PropTypes.string,
	amp: PropTypes.bool,
	layout: PropTypes.string,
};

export default withAmp(Image);
