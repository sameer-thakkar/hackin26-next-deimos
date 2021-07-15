import React from 'react';
import PropTypes from 'prop-types';
import Link from 'next/link';
import { isServer } from 'Utils/envUtils';

class HoverLink extends React.Component {
	state = { showPopup: false };

	onClick = () => {
		const { showPopup } = this.state;
		showPopup ? this.hidePopupBox() : this.showPopupBox();
	};

	getLinkTextElement = () => {
		const {
			to,
			className,
			text,
			children,
			isLink,
			href,
			isHeaderDropdown,
		} = this.props;
		const { showPopup } = this.state;
		let style = {};
		if (isHeaderDropdown) {
			const headerWidth =
				(document &&
					document.querySelector('.header') &&
					document.querySelector('.header').offsetWidth) ||
				1200;
			style = { left: (headerWidth - window.innerWidth) / 2 };
		}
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
						style={style}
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
		return !isServer() && this.getLinkTextElement();
	}
}

HoverLink.propTypes = {
	href: PropTypes.string,
	className: PropTypes.string,
	onClick: PropTypes.func,
	text: PropTypes.node,
	children: PropTypes.node,
	isLink: PropTypes.bool,
	isHeaderDropdown: PropTypes.bool,
};

export default HoverLink;
