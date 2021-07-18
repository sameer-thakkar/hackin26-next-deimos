import React from 'react';
import PropTypes from 'prop-types';
import BannerComp from './banner';
import withAmp from 'HOC/withAmp';
import Conditional from 'Components/common/conditional';
import Image from 'Components/common/image';

class BannerCarousel extends React.PureComponent {
	static propTypes = {
		banners: PropTypes.array,
		className: PropTypes.string,
		onClick: PropTypes.func,
		pageType: PropTypes.string,
		amp: PropTypes.bool,
	};

	state = { curIndex: 0 };

	componentDidMount() {
		const { banners } = this.props;
		if (banners.size > 1) {
			this.swiper();
		}
	}

	componentWillReceiveProps(nextProps) {
		const { banners } = this.props;
		if (banners.size !== nextProps.banners.size) {
			this.swiper();
		}
	}

	onClick = () => {
		const { onClick } = this.props;
		onClick();
	};

	getBannerComponents() {
		const { banners, pageType, isMobile } = this.props;
		const { curIndex } = this.state;
		const style = { transform: `translateX(${-1 * curIndex * 100}%)` };
		return banners.map((banner, i) => (
			<BannerComp
				key={i}
				banner={banner}
				swipeOnly={true}
				renderImage={
					curIndex === i || curIndex - i === 1 || i - curIndex === 1
				}
				style={style}
				pageType={pageType}
				isMobile={isMobile}
			/>
		));
	}

	swiper() {
		const banner = this.bannerWrapper;
		banner.addEventListener('touchstart', event => {
			this.xPos = event.touches[0].clientX;
			this.yPos = event.touches[0].clientY;
		});
		banner.addEventListener('touchmove', event => {
			let xCount = this.state.curIndex;
			if (!this.xPos || !this.yPos) {
				return;
			}

			const images = banner.querySelectorAll('.banner-image');
			const x = event.touches[0].clientX;
			const y = event.touches[0].clientY;
			const xDiff = this.xPos - x;
			const yDiff = this.yPos - y;

			if (
				xDiff > 0 &&
				xCount < images.length - 1 &&
				Math.abs(xDiff) > Math.abs(yDiff)
			) {
				xCount++;
			} else if (
				xDiff < 0 &&
				xCount > 0 &&
				Math.abs(xDiff) > Math.abs(yDiff)
			) {
				xCount--;
			} else {
				return;
			}

			this.setState({ curIndex: xCount });

			this.xPos = null;
		});
	}

	createPagination() {
		const { banners } = this.props;
		const { curIndex } = this.state;
		const size = banners.size;
		if (size <= 1) {
			return '';
		}
		const paginator = [];
		[...Array(size)].map((x, i) => {
			paginator.push(
				<li
					className={
						i === curIndex ? 'paginator active' : 'paginator'
					}
					key={i}
					data-num={i}
				/>,
			);
			return true;
		});
		return <ul className='paginator-wrapper'>{paginator}</ul>;
	}

	getBannersAmp() {
		return this.props.banners.map((banner, i) => (
			<Image
				key={i}
				url={banner.get('imageUrl')}
				width={400}
				height={250}
				role='presentation'
				layout='fill'
			/>
		));
	}

	render() {
		const { className, onClick, amp } = this.props;
		return (
			<div
				className={`banner-wrapper banner-swipe ${className}`}
				onClick={onClick}
				ref={div => {
					this.bannerWrapper = div;
				}}
			>
				<Conditional if={amp}>
					<amp-carousel
						width='400'
						height='250'
						layout='responsive'
						type='slides'
						autoplay=''
						delay='1500'
					>
						{this.getBannersAmp()}
					</amp-carousel>
				</Conditional>
				<Conditional if={!amp}>
					{this.getBannerComponents()}
					{this.createPagination()}
				</Conditional>
			</div>
		);
	}
}

export default withAmp(BannerCarousel);
