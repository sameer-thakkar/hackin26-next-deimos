import React from 'react';
import PropTypes from 'prop-types';
import NoTailArrow from './noTailArrow';
import { clone } from 'Utils/gen';

class ImageScroll extends React.Component {
	static propTypes = {
		firstImageLoaded: PropTypes.bool,
		nextImageLoaded: PropTypes.bool,
		className: PropTypes.string,
		elementsToSlide: PropTypes.number,
		showScrollbar: PropTypes.bool,
		itemsInView: PropTypes.number.isRequired,
		children: PropTypes.array,
		arrowProps: PropTypes.object,
	};

	constructor(props, context) {
		super(props, context);
		this.state = this.getState(this.props);
	}

	componentDidMount() {
		this.initListeners();
		this.initScroll();
	}

	componentWillReceiveProps(nextProps) {
		this.setState(this.getState(nextProps));
	}

	componentDidUpdate(prevProps, _prevState) {
		this.initListeners();
		if (prevProps.children.length !== this.props.children.length) {
			this.initScroll();
		}
	}

	componentWillUnmount() {
		this.scrollContainer.removeEventListener('scroll', this.handleScroll, {
			passive: false,
			capture: true,
		});
		this.scrollContainer.removeEventListener(
			'mousewheel',
			this.handleScroll,
			{ passive: false, capture: true },
		);
		if (this.scrollContainerCover) {
			this.scrollContainerCover.removeEventListener(
				'scroll',
				this.handleScroll,
				{ passive: false, capture: true },
			);
			this.scrollContainerCover.removeEventListener(
				'mousewheel',
				this.handleScroll,
				{ passive: false, capture: true },
			);
		}
		window.removeEventListener('resize', this.handleResize);
	}

	getState(props) {
		const numChilds = props.children.length;
		const childrenClone = clone(props.children);
		let children = childrenClone;
		if (numChilds > 1) {
			const copyChildren = childrenClone.map((child, index) =>
				React.cloneElement(child, { key: index + numChilds + 1 }),
			);
			children = children.concat(copyChildren);
			if (numChilds === 2) {
				const copyChildren2 = childrenClone.map((child, index) =>
					React.cloneElement(child, {
						key: index + 2 * numChilds + 1,
					}),
				);
				children = children.concat(copyChildren2);
			}
		}
		return {
			isAnimating: false,
			scrollIndex: numChilds === 1 ? 0 : numChilds,
			children,
			scrollLeft: false,
			scrollRight: false,
		};
	}

	getSlideWidth() {
		return this.getChildWidth() * this.props.elementsToSlide;
	}

	getChildWidth() {
		return this.scrollWrapper.scrollWidth / this.state.children.length;
	}

	updateScrollIndex(delta) {
		const state = this.state;
		state.scrollIndex += delta;
		this.setState(state);
	}

	toggleAnimate() {
		this.setState({ isAnimating: !this.state.isAnimating });
		this.initScroll();
	}

	handleResize = () => this.initScroll();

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
		if (!this.state.isAnimating) {
			this.toggleAnimate();
			this.setState({ scrollRight: true });
			setTimeout(() => {
				this.setState({ scrollRight: false });
				this.arrayRotate(this.state.children, true);
				this.toggleAnimate();
			}, 600); // same as transition period in less file
		}
	};

	handleNext = () => {
		if (!this.state.isAnimating) {
			this.toggleAnimate();
			this.setState({ scrollLeft: true });
			setTimeout(() => {
				this.setState({ scrollLeft: false });
				this.arrayRotate(this.state.children, false);
				this.toggleAnimate();
			}, 600); // same as transition period in less file
		}
	};

	arrayRotate = (arr, reverse) => {
		if (reverse) {
			arr.unshift(arr.pop());
		} else {
			arr.push(arr.shift());
		}
		return arr;
	};

	initListeners() {
		this.scrollContainer.addEventListener('scroll', this.handleScroll, {
			passive: false,
			capture: true,
		});
		this.scrollContainer.addEventListener('mousewheel', this.handleScroll, {
			passive: false,
			capture: true,
		});
		if (this.scrollContainerCover) {
			this.scrollContainerCover.addEventListener(
				'scroll',
				this.handleScroll,
				{ passive: false, capture: true },
			);
			this.scrollContainerCover.addEventListener(
				'mousewheel',
				this.handleScroll,
				{ passive: false, capture: true },
			);
		}
		window.addEventListener('resize', this.handleResize);
	}

	initScroll() {
		this.scrollContainer.scrollLeft =
			this.state.scrollIndex * this.getChildWidth();
	}

	render() {
		const showCover =
			this.state.children.length > 1 && this.props.nextImageLoaded;
		const showArrow =
			this.state.children.length > 1 && this.props.firstImageLoaded;

		const noTailArrow = <NoTailArrow {...this.props.arrowProps} />;
		return (
			<div className={`scroll-container-wrapper ${this.props.className}`}>
				<div
					className={`scroll-prev-wrapper ${
						showArrow ? 'is-active' : ''
					}`}
				>
					<div
						className={`scroll-prev ${
							this.state.children.length === 1 ? 'disabled' : ''
						} `}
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
						this.scrollContainer = node;
					}}
				>
					<div
						className={`scroll-wrapper ${
							this.state.scrollLeft ? 'scroll-left' : ''
						} ${this.state.scrollRight ? 'scroll-right' : ''}`}
						ref={node => {
							this.scrollWrapper = node;
						}}
					>
						{this.state.children}
					</div>
				</div>
				<div
					className={`scroll-container-cover ${
						showCover ? 'is-active' : ''
					}`}
					ref={node => {
						this.scrollContainerCover = node;
					}}
				/>
				<div
					className={`scroll-next-wrapper ${
						showArrow ? 'is-active' : ''
					}`}
				>
					<div
						className={`scroll-next ${
							this.state.children.length === 1 ? 'disabled' : ''
						} `}
						onClick={this.handleNext}
					>
						{noTailArrow}
					</div>
				</div>
			</div>
		);
	}
}

ImageScroll.defaultProps = {
	nextImageLoaded: false,
	showScrollbar: false,
	elementsToSlide: 1,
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

export default ImageScroll;
