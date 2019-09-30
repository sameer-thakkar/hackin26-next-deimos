import React from 'react';
import PropTypes from 'prop-types';
import NoTailArrow from './noTailArrow';

class HorizontalScroll extends React.Component {
	static propTypes = {
		className: PropTypes.string,
		elementsToSlide: PropTypes.number,
		showScrollbar: PropTypes.bool,
		itemsInView: PropTypes.number.isRequired,
		children: PropTypes.array,
		arrowProps: PropTypes.object,
		initialIndex: PropTypes.number,
	};

	constructor(props, context) {
		super(props, context);
		this.state = {
			isAnimating: false,
			scrollIndex: 0,
		};
		if (props.initialIndex) {
			this.updateScrollIndex(props.initialIndex);
		}
	}

	componentDidMount() {
		this.horizontalScrollContainer.addEventListener(
			'scroll',
			this.handleScroll,
			{ passive: false, capture: true },
		);
		this.horizontalScrollContainer.addEventListener(
			'mousewheel',
			this.handleScroll,
			{ passive: false, capture: true },
		);
		this.horizontalScrollWrapper.style.transform = `translateX(-${this.state
			.scrollIndex * this.getChildWidth()}px)`;
	}

	componentWillUnmount() {
		this.horizontalScrollContainer.removeEventListener(
			'scroll',
			this.handleScroll,
			{ passive: false, capture: true },
		);
		this.horizontalScrollContainer.removeEventListener(
			'mousewheel',
			this.handleScroll,
			{ passive: false, capture: true },
		);
	}

	getSlideWidth() {
		return this.getChildWidth() * this.props.elementsToSlide;
	}

	getChildWidth() {
		return (
			this.horizontalScrollWrapper.scrollWidth /
			this.props.children.length
		);
	}

	updateScrollIndex(delta) {
		const state = this.state;
		state.scrollIndex += delta;
		state.scrollIndex = Math.max(0, state.scrollIndex);
		state.scrollIndex = Math.min(
			this.props.children.length - this.props.itemsInView,
			state.scrollIndex,
		);
		this.setState(state);
	}

	toggleAnimate() {
		const state = this.state;
		state.isAnimating = !state.isAnimating;
		this.setState(state);
	}

	handleScroll = event => {
		if (!this.state.isAnimating) {
			if (event.deltaX < -1) {
				this.handlePrev();
			} else if (event.deltaX > 1) {
				this.handleNext();
			}
		}
		if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) {
			event.stopPropagation();
			event.preventDefault();
		}
	};

	handlePrev = () => {
		if (!this.state.isAnimating && this.state.scrollIndex > 0) {
			this.toggleAnimate();
			this.updateScrollIndex(0 - this.props.elementsToSlide);
			this.horizontalScrollWrapper.style.transform = `translateX(-${this
				.state.scrollIndex * this.getChildWidth()}px)`;
			setTimeout(() => {
				this.toggleAnimate();
			}, 600); // same as in less file
		}
	};

	handleNext = () => {
		if (
			!this.state.isAnimating &&
			this.state.scrollIndex + this.props.itemsInView <
				this.props.children.length
		) {
			this.toggleAnimate();
			this.updateScrollIndex(this.props.elementsToSlide);
			this.horizontalScrollWrapper.style.transform = `translateX(-${this
				.state.scrollIndex * this.getChildWidth()}px)`;
			setTimeout(() => {
				this.toggleAnimate();
			}, 600); // same as in less file
		}
	};

	render() {
		const noTailArrow = <NoTailArrow {...this.props.arrowProps} />;
		return (
			<div className={`scroll-container-wrapper ${this.props.className}`}>
				<div className='scroll-prev-wrapper'>
					<div
						className={`scroll-prev ${
							this.props.itemsInView > this.props.children.length
								? 'hidden'
								: ''
						} ${this.state.scrollIndex === 0 ? 'disabled' : ''} `} // eslint-disable-line max-len
						onClick={this.handlePrev}
					>
						{noTailArrow}
					</div>
				</div>
				<div
					className={`scroll-container ${
						this.props.showScrollbar ? 'show-scrollbar' : ''
					}`}
					ref={node => {
						this.horizontalScrollContainer = node;
					}}
				>
					<div
						className='scroll-wrapper'
						ref={node => {
							this.horizontalScrollWrapper = node;
						}}
					>
						{this.props.children}
					</div>
				</div>
				<div className='scroll-next-wrapper'>
					<div
						className={`scroll-next ${
							this.props.itemsInView > this.props.children.length
								? 'hidden'
								: ''
						} ${
							this.state.scrollIndex + this.props.itemsInView >=
							this.props.children.length
								? 'disabled'
								: ''
						} `} // eslint-disable-line max-len
						onClick={this.handleNext}
					>
						{noTailArrow}
					</div>
				</div>
			</div>
		);
	}
}

HorizontalScroll.defaultProps = {
	showScrollbar: false,
	elementsToSlide: 2,
	className: '',
	arrowProps: {
		scaleX: 0.22221979,
		scaleY: 0.22221979,
		translateX: -2.1387033,
		translateY: -1.8887697,
		height: 18,
		width: 18,
	},
};

export default HorizontalScroll;
