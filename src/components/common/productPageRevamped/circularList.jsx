import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';

const InnerWrapper = styled.div`
	display: inline-flex;
	position: relative;
`;

class CircularList extends React.PureComponent {
	static propTypes = {
		className: PropTypes.string,
		elementsToSlide: PropTypes.number,
		elementsToShow: PropTypes.number,
		children: PropTypes.node,
		initialIndex: PropTypes.number,
		registerNext: PropTypes.func,
		registerPrev: PropTypes.func,
	};

	constructor(props, context) {
		super(props, context);
		this.state = { startIndex: this.props.initialIndex || 0 };
	}

	componentDidMount() {
		this.setInnerWrapperLeft();
		const { registerNext, registerPrev } = this.props;
		if (registerNext) {
			registerNext(this.onNext);
		}

		if (registerPrev) {
			registerPrev(this.onPrev);
		}
	}

	componentDidUpdate() {
		this.setInnerWrapperLeft();
	}

	componentWillUnmount() {
		clearTimeout(this.animateTimeout);
	}

	onPrev = () => {
		if (!this.isAnimating) {
			this.isAnimating = true;
			this.innerWrapper.style.left = '0';
			this.innerWrapper.style.transition = 'left 500ms ease-in-out';
			this.animateTimeout = setTimeout(() => {
				this.setState({
					startIndex:
						this.state.startIndex - this.props.elementsToSlide,
				});
				this.innerWrapper.style.transition = 'none';
				this.isAnimating = false;
			}, 516);
		}
	};

	onNext = () => {
		if (!this.isAnimating) {
			this.isAnimating = true;
			this.innerWrapper.style.left = `${
				-2 * this.props.elementsToSlide * this.getChildWidth()
			}px`;
			this.innerWrapper.style.transition = 'left 500ms ease-in-out';
			this.animateTimeout = setTimeout(() => {
				this.setState({
					startIndex:
						this.state.startIndex + this.props.elementsToSlide,
				});
				this.innerWrapper.style.transition = 'none';
				this.isAnimating = false;
			}, 516);
		}
	};

	getChildrenAsArray = () => {
		const { children } = this.props;
		if (Array.isArray(children)) return children;
		else if (children) return [children];
		return [];
	};

	getChildWidth() {
		const { elementsToSlide, elementsToShow } = this.props;
		return (
			this.innerWrapper.offsetWidth /
			(2 * elementsToSlide + elementsToShow)
		);
	}

	getChildAt(i, children = this.getChildrenAsArray()) {
		let index = i % children.length;
		if (index < 0) {
			index = children.length + index;
		}
		return children[index];
	}

	getRenderedChildren() {
		const { elementsToShow, elementsToSlide } = this.props;
		const childrenAsArray = this.getChildrenAsArray();
		if (!this.hasOverflowingChildren(childrenAsArray))
			return childrenAsArray;

		const { startIndex } = this.state;
		const renderedChildren = [];
		if (!childrenAsArray.length) return renderedChildren;
		for (
			let i = startIndex - elementsToSlide;
			i < startIndex + elementsToShow + elementsToSlide;
			i++
		) {
			const child = this.getChildAt(i, childrenAsArray);
			const clone = React.cloneElement(child, { key: i });
			renderedChildren.push(clone);
		}
		return renderedChildren;
	}

	setInnerWrapperLeft() {
		if (this.hasOverflowingChildren()) {
			this.innerWrapper.style.left = `${
				-this.props.elementsToSlide * this.getChildWidth()
			}px`;
		} else {
			this.innerWrapper.style.left = '0px';
		}
	}

	hasOverflowingChildren(children = this.getChildrenAsArray()) {
		return children.length > this.props.elementsToShow;
	}

	render() {
		const innerWrapperStyles = {
			display: 'inline-flex',
			position: 'relative',
		};
		return (
			<div className={`${this.props.className}`}>
				<InnerWrapper
					ref={node => (this.innerWrapper = node)}
					style={innerWrapperStyles}
				>
					{this.getRenderedChildren()}
				</InnerWrapper>
			</div>
		);
	}
}

export default CircularList;
