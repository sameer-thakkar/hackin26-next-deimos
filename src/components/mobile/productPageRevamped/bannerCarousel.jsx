import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import BannerComp from './banner';
import withAmp from 'HOC/withAmp';
import Conditional from 'Components/common/conditional';
import Image from 'Components/common/image';
import colors from 'Static/typography/colors';

const BannerWrapper = styled.div`
	position: relative;
	height: 100%;
	width: 100%;
	padding: 0;

	font-size: 0;
	white-space: nowrap;
	overflow: hidden;
`;

const PaginatorWrapper = styled.ul`
	bottom: ${props => (props.isOverlay ? '1.2rem' : '3rem')};
	left: 0;
	right: 0;
	display: flex;
	justify-content: center;
	position: absolute;
	margin: 0;
	padding: 0;

	list-style: none;
`;

const Paginator = styled.li`
	transition: 0.5s;
	opacity: 0.5;
	width: 0.75rem;
	height: 0.75rem;
	margin-right: 0.75rem;
	border-radius: 50%;

	background-color: ${colors.WHITE};

	${props => props.isActive && `opacity: 1;`}
`;

class BannerCarousel extends React.PureComponent {
	static propTypes = {
		banners: PropTypes.array,
		className: PropTypes.string,
		onClick: PropTypes.func,
		pageType: PropTypes.string,
		amp: PropTypes.bool,
		isOverlay: PropTypes.bool,
	};

	state = { curIndex: 0 };

	componentDidMount() {
		const { banners } = this.props;
		if (banners.size > 1) {
			this.swiper();
		}
	}

	componentDidUpdate(prevProps) {
		const { banners } = this.props;
		if (banners.size !== prevProps.banners.size) {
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

	createPagination(isOverlay) {
		const { banners } = this.props;
		const { curIndex } = this.state;
		const size = banners.size;
		if (size <= 1) {
			return '';
		}
		const paginator = [];
		[...Array(size)].map((x, i) => {
			paginator.push(
				<Paginator isActive={i === curIndex} key={i} data-num={i} />,
			);
			return true;
		});
		return (
			<PaginatorWrapper isOverlay={isOverlay}>
				{paginator}
			</PaginatorWrapper>
		);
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
		const { className, onClick, amp, isOverlay } = this.props;
		return (
			<BannerWrapper
				className={className}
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
					{this.createPagination(isOverlay)}
				</Conditional>
			</BannerWrapper>
		);
	}
}

export default withAmp(BannerCarousel);
