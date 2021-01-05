import React from 'react';
import PropTypes from 'prop-types';
import Link from 'next/link';
import EmbedSvg from '../common/embedSVG';
import {
	checkIfClassNameExistsInList,
	getHeightForContainerInPixels,
	getNodeFromClassName,
} from 'Utils/gen';
import { isServer } from 'Utils/envUtils';
import productPageSvg from 'Static/svg/product.svg';
import Conditional from 'Components/common/conditional';

class CustomHeader extends React.Component {
	state = {
		additionalPopupNodeLoaded: false,
	};

	componentDidMount() {
		const elem = this.selfRef.current;
		const additionalPopUpNode = getNodeFromClassName('webengage-push-down');
		const additionalPopUpHeight = getHeightForContainerInPixels(
			additionalPopUpNode,
		);
		if (elem) {
			elem.style.top = `${additionalPopUpHeight}px`;
		}
		if (additionalPopUpHeight) {
			this.setState({
				additionalPopupNodeLoaded: true,
			});
		}
		if (!isServer()) {
			const observer = new MutationObserver(
				(mutationsList, observerRef) => {
					mutationsList.forEach(mutation => {
						const removedNodes = mutation.removedNodes;
						if (
							mutation.type === 'childList' &&
							checkIfClassNameExistsInList(
								removedNodes,
								'webengage-push-down',
							)
						) {
							if (elem) {
								elem.style.top = '0';
							}
							observerRef.disconnect();
						}
						const addedNodes = mutation.addedNodes;
						if (
							mutation.type === 'childList' &&
							checkIfClassNameExistsInList(
								addedNodes,
								'webengage-push-down',
							)
						) {
							this.setState({
								additionalPopupNodeLoaded: true,
							});
						}
					});
				},
			);
			observer.observe(document, {
				childList: true,
				subtree: true,
				attributes: true,
				characterData: false,
			});
		}
	}

	componentDidUpdate(_prevProps, prevState) {
		const { additionalPopupNodeLoaded } = this.state;
		if (
			prevState.additionalPopupNodeLoaded !== additionalPopupNodeLoaded &&
			additionalPopupNodeLoaded
		) {
			const elem = this.selfRef && this.selfRef.current;
			const additionalPopUpNode = getNodeFromClassName(
				'webengage-push-down',
			);
			let additionalPopUpHeight = getHeightForContainerInPixels(
				additionalPopUpNode,
			);
			const heightChangeInterval = setInterval(() => {
				const newAdditionalPopUpHeight = getHeightForContainerInPixels(
					additionalPopUpNode,
				);
				if (
					newAdditionalPopUpHeight === additionalPopUpHeight &&
					newAdditionalPopUpHeight
				) {
					clearInterval(heightChangeInterval);
				}
				if (elem) {
					elem.style.top = `${newAdditionalPopUpHeight}px`;
				}
				additionalPopUpHeight = newAdditionalPopUpHeight;
			}, 25);
		}
	}

	selfRef = React.createRef();

	render() {
		const {
			onSVGClick,
			children,
			className,
			svgSymbolId,
			experienceLink,
			instantCheckout,
		} = this.props;
		const { href, as } = experienceLink || {};
		return (
			<div
				className={`custom-header-container ${
					className ? className.toString() : ''
				}`}
				ref={this.selfRef}
			>
				<Conditional if={!instantCheckout}>
					<div
						className='close-button-wrapper'
						onClick={experienceLink ? null : onSVGClick}
					>
						{experienceLink ? (
							<Link href={href} as={as}>
								<EmbedSvg
									path={productPageSvg}
									symbolID={svgSymbolId || 'cancel'}
								/>
							</Link>
						) : (
							<EmbedSvg
								path={productPageSvg}
								symbolID={svgSymbolId || 'cancel'}
							/>
						)}
					</div>
				</Conditional>
				<div className='header-component-wrapper'>{children}</div>
			</div>
		);
	}
}

CustomHeader.propTypes = {
	onSVGClick: PropTypes.func,
	children: PropTypes.object,
	className: PropTypes.string,
	svgSymbolId: PropTypes.string,
	experienceLink: PropTypes.object,
	instantCheckout: PropTypes.bool,
};

export default CustomHeader;
