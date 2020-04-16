import React from 'react';
import PropTypes from 'prop-types';
import EmbedSvg from 'Components/core/common/embedSVG';
import Gen from 'Utils/gen';
import EnvUtils from 'Utils/envUtils';
import { checkIfClassNameExistsInList } from 'Utils/domUtils';

class CustomHeader extends React.Component {
	state = {
		additionalPopupNodeLoaded: false,
	};

	componentDidMount() {
		const elem = this.selfRef.current;
		const additionalPopUpNode = Gen.getNodeFromClassName(
			'webengage-push-down',
		);
		const additionalPopUpHeight = Gen.getHeightForContainerInPixels(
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
		if (!EnvUtils.isServer()) {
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
			const additionalPopUpNode = Gen.getNodeFromClassName(
				'webengage-push-down',
			);
			let additionalPopUpHeight = Gen.getHeightForContainerInPixels(
				additionalPopUpNode,
			);
			const heightChangeInterval = setInterval(() => {
				const newAdditionalPopUpHeight = Gen.getHeightForContainerInPixels(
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
		const { onSVGClick, children, className, svgSymbolId } = this.props;
		const productPageSvg = require('Static/svg/product.svg');
		return (
			<div
				className={`custom-header-container ${
					className ? className.toString() : ''
				}`}
				ref={this.selfRef}
			>
				<div className='close-button-wrapper' onClick={onSVGClick}>
					<EmbedSvg
						path={productPageSvg}
						symbolID={svgSymbolId || 'cancel'}
					/>
				</div>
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
};

export default CustomHeader;
