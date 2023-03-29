import React from 'react';
import Link from 'next/link';
import PropTypes from 'prop-types';

import { ALL_COLLECTIONS } from 'Constants/constants';

class HoverLink extends React.Component {
	state = { showPopup: false, style: {} };

	onClick = () => {
		const { showPopup } = this.state;
		showPopup ? this.hidePopupBox() : this.showPopupBox();
	};

	componentDidMount() {
		const { isHeaderDropdown } = this.props;
		if (isHeaderDropdown && typeof window !== 'undefined') {
			const headerWidth =
				(typeof document !== 'undefined' &&
					document.querySelector('.header')?.offsetWidth) ||
				1200;
			this.setState({
				style: { left: (headerWidth - (window?.innerWidth || 0)) / 2 },
			});
		}
	}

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
						style={this.state.style}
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
		const { changeCategory } = this.props;
		this.timer = setTimeout(() => {
			if (changeCategory) changeCategory(ALL_COLLECTIONS);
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
	text: PropTypes.node,
	children: PropTypes.node,
	isLink: PropTypes.bool,
	isHeaderDropdown: PropTypes.bool,
	changeCategory: PropTypes.func,
};

export default HoverLink;
