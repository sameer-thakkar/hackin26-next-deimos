import React from 'react';
import PropTypes from 'prop-types';
import { List } from 'immutable';
import { connect } from 'react-redux';
import Banner from 'Models/banner';
import BannerComp from './banner';
import { getBanners as getBannersfromStateUtils } from 'Utils/stateUtils';
import { BANNER_IMAGE_URLS } from 'Constants/constants';

class BannerCarouselElements extends React.Component {
	static propTypes = {
		banners: PropTypes.object,
	};

	state = { currentImage: 0 };

	componentDidMount() {
		this.startTimer();
	}

	componentWillUpdate(nextProps) {
		if (this.props.banners !== nextProps.banners) {
			clearInterval(this.timer);
			this.goTo(0);
			this.startTimer();
		}
	}

	componentWillUnmount() {
		clearInterval(this.timer);
	}

	getBannerComponents() {
		const size = this.props.banners.size;
		const curIndex = this.state.currentImage;
		return this.props.banners.map((banner, i) => (
			<BannerComp
				key={i}
				isActive={curIndex === i}
				widthAsString={`${100 / size}%`}
				banner={banner}
				renderImage={
					curIndex === i || curIndex - i === 1 || i - curIndex === 1
				}
			/>
		));
	}

	startTimer() {
		this.timer = setInterval(() => {
			const newImage =
				(this.state.currentImage + 1) % this.props.banners.size;
			this.goTo(newImage);
		}, 5000);
	}

	clickLi = index => {
		clearInterval(this.timer);
		this.goTo(index);
		this.startTimer();
	};

	goTo = index => {
		this.setState({ currentImage: index });
	};

	render() {
		const innerWrapperStyles = {
			width: `${this.props.banners.size * 100}%`,
		};
		return (
			<div id='to-get-li-width' className='feed-page-banner'>
				<div className='slider-wrapper'>
					<div
						className='slider-wrapper-inner'
						style={innerWrapperStyles}
					>
						{this.getBannerComponents()}
					</div>
				</div>
				<ul id='pager'>
					{this.props.banners.map((_, index) => (
						<li
							className={`${
								index === this.state.currentImage
									? 'active'
									: ''
							}`}
							key={index}
							onClick={() => this.clickLi(index)}
						/>
					))}
				</ul>
			</div>
		);
	}
}

const placeHolderBanners = new List(
	BANNER_IMAGE_URLS.map(
		url => new Banner({ imageUrl: url, redirectUrl: '', imageHtml: '' }),
	),
);

const getBanners = (state, params) =>
	getBannersfromStateUtils(state, params, placeHolderBanners);

const mapStateToProps = (state, ownProps) => ({
	banners: getBanners(state, ownProps.bannerParams),
});

const BannerCarousel = connect(mapStateToProps)(BannerCarouselElements);

BannerCarousel.propTypes = {
	bannerParams: PropTypes.string.isRequired,
};

export default BannerCarousel;
