import React from 'react';
import PropTypes from 'prop-types';
import { LeftArrowSvg, RightArrowSvg } from 'Assets/svg/productPage';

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
			<div className='core-carousel-wrapper'>
				{children.map((c, i) => {
					const relIndex = i - this.state.activeIndex;
					return (
						<div
							key={i}
							className={`core-carousel-slide-wrapper ${
								relIndex === 0 ? 'is-visible' : ''
							}`}
						>
							{c}
						</div>
					);
				})}
				{children.length > 1 ? (
					<div
						className={`core-carousel-indicator ${
							safetyDetailsCarousel
								? 'modal-carousel-indicator'
								: ''
						}`}
					>
						{children.map((c, i) => {
							const relIndex = i - this.state.activeIndex;
							return (
								<div
									key={i}
									className={`core-carousel-dot ${
										relIndex === 0
											? 'core-carousel-is-dot-active'
											: ''
									}`}
									onClick={() => {
										if (this.state.activeIndex !== i) {
											this.changeActiveIndex(i);
										}
									}}
								/>
							);
						})}
					</div>
				) : null}
				{children.length > 1 && !isMobile ? (
					<div
						className={`core-carousel-arrow-left ${
							safetyDetailsCarousel
								? 'modal-carousel-arrow-left'
								: ''
						}`}
						onClick={this.onPreviousClick}
					>
						<LeftArrowSvg />
					</div>
				) : null}
				{children.length > 1 && !isMobile ? (
					<div
						className={`core-carousel-arrow-right ${
							safetyDetailsCarousel
								? 'modal-carousel-arrow-right'
								: ''
						}`}
						onClick={this.onNextClick}
					>
						<RightArrowSvg />
					</div>
				) : null}
			</div>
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
