import React from 'react';
import PropTypes from 'prop-types';
import Link from 'next/link';

class HoverLink extends React.Component {
	constructor(props) {
		super(props);
		this.state = { showPopup: false };
	}

	shouldComponentUpdate(nextProps, nextState) {
		return (
			this.props.to !== nextProps.to ||
			this.props.className !== nextProps.className ||
			this.props.onClick !== nextProps.onClick ||
			this.props.text !== nextProps.text ||
			this.props.isLink !== nextProps.isLink ||
			this.props.children !== nextProps.children ||
			this.state.showPopup !== nextState.showPopup
		);
	}

	onClick = () => {
		const { showPopup } = this.state;
		showPopup ? this.hidePopupBox() : this.showPopupBox();
	};
	getLinkTextElement = () => {
		const { to, className, text, children, isLink, href } = this.props;
		const { showPopup } = this.state;
		if (!isLink) {
			return (
				<div
					className={className}
					onClick={this.onClick}
					onMouseEnter={this.showPopupBox}
					onMouseLeave={this.hidePopupBox}
				>
					<div className='header-element'>
						<span className={showPopup ? 'highlightText' : ''}>
							{text}
						</span>
					</div>
					<div
						className={`popup-container ${
							showPopup ? 'show-popup' : ''
						}`}
					>
						<div
							className='popup-div'
							onClick={() => this.onClick()}
						>
							{children}
						</div>
					</div>
				</div>
			);
		}
		return (
			<Link prefetch={false} href={href} as={to}>
				<a
					className={className}
					onClick={this.onClick}
					onMouseEnter={this.showPopupBox}
					onMouseLeave={this.hidePopupBox}
				>
					<div className='header-element'>
						<div className='header-element'>
							<span>{text}</span>
						</div>
						<div
							className={`popup-container ${
								showPopup ? 'show-popup' : ''
							}`}
						>
							{children}
						</div>
					</div>
				</a>
			</Link>
		);
	};
	toggleHover = () => {
		this.setState({ showHover: !this.state.showHover });
	};
	showPopupBox = () => {
		if (this.timer) {
			clearTimeout(this.timer);
		}
		this.setState({ showPopup: true });
	};
	hidePopupBox = () => {
		this.timer = setTimeout(() => {
			this.setState({ showPopup: false });
		}, 10);
	};

	render() {
		return this.getLinkTextElement();
	}
}

HoverLink.propTypes = {
	href: PropTypes.string,
	className: PropTypes.string,
	onClick: PropTypes.func,
	text: PropTypes.node.isRequired,
	children: PropTypes.node,
	isLink: PropTypes.bool,
};

export default HoverLink;
