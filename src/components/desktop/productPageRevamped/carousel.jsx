import React from 'react';
import PropTypes from 'prop-types';
import { LeftArrowSvg, RightArrowSvg } from 'Assets/svg/productPage';
import styled, { css } from 'styled-components';
import colors from 'Static/typography/colors';

const CoreCarouselWrapper = styled.div`
	position: relative;
	width: 100%;
	height: 100%;
	background-color: rgba(0, 0, 0, 1);

	border-radius: 0.8rem;
`;

const SlideWrapper = styled.div`
	position: absolute;
	display: flex;
	top: 0;
	left: 0;
	right: 0;
	bottom: 0;
	width: 100%;
	height: 100%;
	overflow: hidden;
	background: ${colors.GREY.LIGHTEST};
	opacity: ${props => (props.isVisible ? 1 : 0)};
	border-radius: 0.8rem;
	transition: opacity 1s ease !important;

	.core-carousel-image {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
`;

const Indicator = styled.div`
	position: absolute;
	width: 100%;
	bottom: ${props => (props.IsSafetyDetailsCarousel ? '6em' : '1.6em')};
	z-index: 2;
	text-align: center;
`;

const Dot = styled.div`
	display: inline-block;
	margin: 0.5em;
	width: 1em;
	height: 1em;
	background: ${props => (props.isActive ? colors.WHITE : colors.WHITE_DOT3)};
	cursor: pointer;
	border-radius: 50%;
	transition: all 0.7s ease !important;
`;

const modalCarouselArrow = css`
	width: 3em;
	height: 3em;
	background-color: ${colors.WHITE};
	top: 20em;
	box-shadow: 0 4px 6px rgba(0, 0, 0, 0.08);
`;

const ArrowButton = styled.div`
	background-color: ${colors.WHITE_DOT3};
	position: absolute;
	top: 50%;
	transform: translateY(-50%);
	width: 4em;
	height: 4em;
	border-radius: 3em;
	cursor: pointer;
	display: flex;
	justify-content: center;
	align-items: center;
	z-index: 2;

	${({ left, isModalCarousel }) => {
		if (isModalCarousel) {
			return left
				? `
						left: -1.6em;
						${modalCarouselArrow}
				  `
				: `
						right: -1.6em;
						${modalCarouselArrow}
				  `;
		}
		return left
			? `
					left: 1.6em;
			  `
			: `
					right: 1.6em;
			  `;
	}};

	svg {
		width: 40%;
		height: 40%;
		fill: ${colors.WHITE};
		stroke: ${colors.WHITE};
		transform: translateX(${props => (props.left ? '-1.5px' : '1.5px')});
	}
`;

class Carousel extends React.PureComponent {
	constructor(props, context) {
		super(props, context);
		this.state = {
			activeIndex: props.defaultIndex,
		};
	}

	componentDidMount() {
		this.resetSlideshow();
	}

	componentWillUnmount() {
		window.clearInterval(this.slideshowInterval);
	}

	onPreviousClick = () => {
		const length = this.props.children.length || this.props.children.length;
		const prevIndex = (this.state.activeIndex - 1) % length;
		this.changeActiveIndex(prevIndex < 0 ? prevIndex + 5 : prevIndex);
	};

	onNextClick = () => {
		const length = this.props.children.length || this.props.children.length;
		this.changeActiveIndex((this.state.activeIndex + 1) % length);
	};

	resetSlideshow = () => {
		window.clearInterval(this.slideshowInterval);
		this.slideshowInterval = window.setInterval(() => {
			const length =
				this.props.children.length || this.props.children.length;
			this.changeActiveIndex((this.state.activeIndex + 1) % length);
		}, this.props.defaultTransitionDuration);
	};

	changeActiveIndex = activeIndex => {
		this.setState({ activeIndex });
		if (this.props.onChange) this.props.onChange(activeIndex);
	};

	render() {
		const { safetyDetailsCarousel, children, isMobile } = this.props;
		return (
			<CoreCarouselWrapper>
				{children.map((c, i) => {
					const relIndex = i - this.state.activeIndex;
					return (
						<SlideWrapper isVisible={relIndex === 0} key={i}>
							{c}
						</SlideWrapper>
					);
				})}
				{children.length > 1 ? (
					<Indicator isSafetyDetailsCarousel={safetyDetailsCarousel}>
						{children.map((c, i) => {
							const relIndex = i - this.state.activeIndex;
							return (
								<Dot
									isActive={relIndex === 0}
									key={i}
									onClick={() => {
										if (this.state.activeIndex !== i) {
											this.changeActiveIndex(i);
										}
									}}
								/>
							);
						})}
					</Indicator>
				) : null}
				{children.length > 1 && !isMobile ? (
					<ArrowButton
						isModalCarousel={safetyDetailsCarousel}
						onClick={this.onPreviousClick}
						left
					>
						<LeftArrowSvg />
					</ArrowButton>
				) : null}
				{children.length > 1 && !isMobile ? (
					<ArrowButton
						isModalCarousel={safetyDetailsCarousel}
						onClick={this.onNextClick}
						right
					>
						<RightArrowSvg />
					</ArrowButton>
				) : null}
			</CoreCarouselWrapper>
		);
	}
}

Carousel.propTypes = {
	defaultIndex: PropTypes.number,
	defaultTransitionDuration: PropTypes.number,
	children: PropTypes.node,
	onChange: PropTypes.func,
	isMobile: PropTypes.bool,
	safetyDetailsCarousel: PropTypes.bool,
};

Carousel.defaultProps = {
	defaultIndex: 0,
	defaultTransitionDuration: 5000,
};

export default Carousel;
