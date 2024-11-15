import React from 'react';
import Link from 'next/link';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import Conditional from 'Components/common/conditional';

import { ArrowLeft } from 'Assets/svg/header/ArrowLeft';
import { CancelSvg } from 'Assets/svg/product';

import { isServer } from 'Utils/envUtils';
import {
	checkIfClassNameExistsInList,
	getHeightForContainerInPixels,
	getNodeFromClassName,
} from 'Utils/gen';

import colors from 'Static/typography/colors';

const CustomHeaderContainer = styled.div<{
	$isTransparent: boolean;
	$showDateTime?: boolean;
	$isExperimentalFlow?: boolean;
	$isCheckoutPageExperiment?: boolean;
}>`
	z-index: 103;
	position: sticky;
	top: 0;
	width: 100%;
	display: flex;
	align-items: ${({ $showDateTime }) => !$showDateTime && 'center'};
	justify-content: space-between;
	height: ${({ $showDateTime }) => ($showDateTime ? '5rem' : '3.5rem')};
	padding: ${({
		$showDateTime,
		$isExperimentalFlow,
		$isCheckoutPageExperiment,
	}) =>
		$showDateTime
			? '1rem 1.5rem 0.75rem'
			: `0 ${
					$isExperimentalFlow || $isCheckoutPageExperiment
						? '1rem'
						: '1.5rem'
			  }`};
	background-color: ${({ $isTransparent }) =>
		$isTransparent ? 'transparent' : 'rgb(255, 255, 255)'};

	border-bottom: 1px solid;
	border-color: ${({ $isTransparent, $isCheckoutPageExperiment }) =>
		$isCheckoutPageExperiment
			? `${$isTransparent ? 'transparent' : colors.GREY.E2}`
			: `${
					$isTransparent ? 'rgba(226, 226, 226, 0.2)' : colors.GREY.EB
			  }`};

	.header-component-wrapper {
		display: flex;
		width: 100%;
		margin-right: 1.25rem;
		justify-content: center;
	}
`;

const CloseButtonWrapper = styled.div`
	z-index: 1;

	svg {
		width: 1.25rem;
	}
`;

type Props = {
	onSVGClick?: (...args: any[]) => any;
	className?: string;
	svgSymbolId?: string;
	experienceLink?: any;
	instantCheckout?: boolean;
	isTransparent?: boolean;
	showDateTime?: boolean;
	isExperimentalFlow?: boolean;
	isCheckoutPageExperiment?: boolean;
	children: React.ReactNode;
};

type State = any;

class CustomHeader extends React.Component<Props, State> {
	state = {
		additionalPopupNodeLoaded: false,
	};

	componentDidMount() {
		const elem = this.selfRef.current;
		const additionalPopUpNode = getNodeFromClassName('webengage-push-down');
		const additionalPopUpHeight =
			getHeightForContainerInPixels(additionalPopUpNode);
		if (elem) {
			(elem as any).style.top = `${additionalPopUpHeight}px`;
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
								// @ts-expect-error TS(2345): Argument of type 'NodeList' is not assignable to p... Remove this comment to see the full error message
								removedNodes,
								'webengage-push-down',
							)
						) {
							if (elem) {
								(elem as any).style.top = '0';
							}
							observerRef.disconnect();
						}
						const addedNodes = mutation.addedNodes;
						if (
							mutation.type === 'childList' &&
							checkIfClassNameExistsInList(
								// @ts-expect-error TS(2345): Argument of type 'NodeList' is not assignable to p... Remove this comment to see the full error message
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

	componentDidUpdate(_prevProps: Props, prevState: State) {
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
					(elem as any).style.top = `${newAdditionalPopUpHeight}px`;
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
			// @ts-expect-error TS(2339): Property 'icon' does not exist on type 'Readonly<P... Remove this comment to see the full error message
			icon,
			experienceLink,
			instantCheckout,
			isTransparent = false,
			showDateTime,
			isExperimentalFlow,
			isCheckoutPageExperiment = false,
		} = this.props;
		const { href, as } = experienceLink || {};

		return (
			<CustomHeaderContainer
				$isTransparent={isTransparent}
				$showDateTime={showDateTime}
				$isCheckoutPageExperiment={isCheckoutPageExperiment}
				className={`${className ? className.toString() : ''}`}
				$isExperimentalFlow={isExperimentalFlow}
				// @ts-expect-error TS(2769): No overload matches this call.
				ref={this.selfRef}
			>
				<Conditional if={!instantCheckout}>
					<CloseButtonWrapper
						// @ts-expect-error TS(2769): No overload matches this call.
						onClick={
							onSVGClick && !experienceLink ? onSVGClick : null
						}
					>
						{experienceLink ? (
							<Link href={href} as={as}>
								{icon || <CancelSvg />}
							</Link>
						) : (
							<ArrowLeft
								stroke={
									isTransparent
										? colors.WHITE
										: colors.GREY_DS.G2
								}
							/>
						)}
					</CloseButtonWrapper>
				</Conditional>
				<div className='header-component-wrapper'>{children}</div>
			</CustomHeaderContainer>
		);
	}
}

export default CustomHeader;
