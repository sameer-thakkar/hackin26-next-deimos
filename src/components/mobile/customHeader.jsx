import React from 'react';
import Link from 'next/link';
import PropTypes from 'prop-types';
import styled from 'styled-components';

import Conditional from 'Components/common/conditional';

import { ChevronBack } from 'Assets/commonSvgs';
import { CancelSvg } from 'Assets/svg/product';

import { isServer } from 'Utils/envUtils';
import {
	checkIfClassNameExistsInList,
	getHeightForContainerInPixels,
	getNodeFromClassName,
} from 'Utils/gen';

import colors from 'Static/typography/colors';

const CustomHeaderContainer = styled.div`
	z-index: 102;
	position: sticky;
	top: 0;
	width: 100%;
	display: flex;
	align-items: center;
	padding: 0 2.4rem;
	justify-content: space-between;
	height: 5.6rem;
	background-color: rgb(255, 255, 255);
	border-bottom: 1px solid ${colors.GREY.EB};

	.header-component-wrapper {
		display: flex;
		width: 100%;
		justify-content: center;
	}
`;

const CloseButtonWrapper = styled.div`
	z-index: 1;

	svg {
		width: 2rem;
	}
`;

class CustomHeader extends React.Component {
	state = {
		additionalPopupNodeLoaded: false,
	};

	componentDidMount() {
		const elem = this.selfRef.current;
		const additionalPopUpNode = getNodeFromClassName('webengage-push-down');
		const additionalPopUpHeight =
			getHeightForContainerInPixels(additionalPopUpNode);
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
			let additionalPopUpHeight =
				getHeightForContainerInPixels(additionalPopUpNode);
			const heightChangeInterval = setInterval(() => {
				const newAdditionalPopUpHeight =
					getHeightForContainerInPixels(additionalPopUpNode);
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
			icon,
			experienceLink,
			instantCheckout,
		} = this.props;
		const { href, as } = experienceLink || {};

		return (
			<CustomHeaderContainer
				className={`${className ? className.toString() : ''}`}
				ref={this.selfRef}
			>
				<Conditional if={!instantCheckout}>
					<CloseButtonWrapper
						onClick={
							onSVGClick && !experienceLink ? onSVGClick : null
						}
					>
						{experienceLink ? (
							<Link href={href} as={as}>
								{icon || <CancelSvg />}
							</Link>
						) : (
							<ChevronBack />
						)}
					</CloseButtonWrapper>
				</Conditional>
				<div className='header-component-wrapper'>{children}</div>
			</CustomHeaderContainer>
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
