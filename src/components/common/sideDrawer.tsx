import type { MouseEvent } from 'react';
import { forwardRef, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import classNames from 'classnames';
import FocusTrap from 'focus-trap-react';
/* eslint-disable-next-line no-restricted-imports */
import styled, { createGlobalStyle } from 'styled-components';

import { isServer } from 'Utils/envUtils';
import PlatformUtils from 'Utils/platformUtils';

import colors from 'Static/typography/colors';

const TRANSITION_SPEED = 300;
export const GlobalModalStyles = createGlobalStyle`
	.drawer-container {
		--transition-speed: ${TRANSITION_SPEED}ms;
	}

	.drawer {
		&.background{
			background: ${colors.WHITE};
			box-shadow: 0 0 15px rgba(0, 0, 0, 0.5);
		}
		position: fixed;
		overflow: auto;
		transition: transform var(--transition-speed) ease;
		font: inherit;

		&.left {
			top: 0;
			left: 0;
			&.full-width {
				bottom: 0;
				width: 30%;
				height: 100%;
			}
		}
		&.right {
			top: 0;
			right: 0;
			&.full-width {
				bottom: 0;
				width: 30%;
				height: 100%;
			}
		}
		&.top {
			top: 0;
			left: 0;
			&.full-width {
				left: 0;
				right: 0;
				width: 100%;
			}
		}
		&.bottom {
			bottom: 0;
			left: 0;
			&.full-width {
				left: 0;
				right: 0;
				width: 100%;
			}
		}
		&.ltr{
			transform: translateX(-100%);
			&.in.open{
				transform: translateX(0);
			}
		}
		&.rtl{
			transform: translateX(100%);
			&.in.open{
					transform: translateX(0);
				}
		}
		&.ttb{
			transform: translateY(-100%);
			&.in.open{
				transform: translateY(0%);
			}
		}
		&.btt{
			transform: translateY(100%);
			&.in.open{
				transform: translateY(0%);
			}
		}
	}
	.drawer-container.mobile-drawer .full-width{
		width: 100% !important;
	}
	.drawer-container.in.open .backdrop {
		visibility: visible;
		opacity: 1;
		pointer-events: auto;
	}
`;

const StyledBackDrop = styled.div<{ color?: string; zIndex: number }>`
	visibility: hidden;
	opacity: 0;
	background: ${props => props.color ?? ' #0000007f'};
	transition: opacity var(--transition-speed) ease,
		visibility var(--transition-speed) ease;
	width: 100%;
	height: 100%;
	top: 0;
	left: 0;
	position: fixed;
	pointer-events: none;
	z-index: ${props => props.zIndex};
`;
const StyledDrawer = styled.div<{
	position?: TCustomPosition;
	zIndex: number;
}>`
	${({ position }) => ({ ...position })};
	z-index: ${props => props.zIndex};
	height: 100%;
	width: 100%;
	position: fixed;
	top: 0;
	left: 0;
`;

//hook to maintain the CSS transitioning state of the drawer
//avoiding to remove the dom elements while the drawer is still transitioning
const useMountTransition = (isMounted: boolean, unmountDelay: number) => {
	const [isTransitioning, setIsTransitioning] = useState(false);

	useEffect(() => {
		let timeoutId: NodeJS.Timeout;

		if (isMounted && !isTransitioning) {
			setIsTransitioning(true);
		} else if (!isMounted && isTransitioning) {
			timeoutId = setTimeout(
				() => setIsTransitioning(false),
				unmountDelay,
			);
		}
		return () => {
			clearTimeout(timeoutId);
		};
	}, [unmountDelay, isMounted, isTransitioning]);

	return isTransitioning;
};

function createPortalRoot() {
	const drawerRoot = document.createElement('div');
	drawerRoot.setAttribute('id', 'drawer-root');
	return drawerRoot;
}

function getTransitionDirection(position: string) {
	switch (position) {
		case 'left':
			return 'ltr';
		case 'right':
			return 'rtl';
		case 'top':
			return 'ttb';
		case 'bottom':
			return 'btt';
		default:
			return 'rtl';
	}
}
type TCustomPosition = {
	[position: string]: string;
};
type TDrawerPropsCommon = {
	isOpen: boolean;
	children: React.ReactElement;
	className?: string;
	onClose?: () => void;
	removeWhenClosed?: boolean;
	fullWidth?: boolean;
	backdrop: boolean;
	background?: boolean;
	focusTrap: boolean;
	position?: 'left' | 'right' | 'top' | 'bottom' | TCustomPosition;
	customTransition?: 'rtl' | 'ltr' | 'ttb' | 'btt';
	customZIndex?: number;
	transitionDuration?: number;
	disablePageScroll?: boolean;
	backdropColor?: string;
};

const Drawer = forwardRef<HTMLDivElement, TDrawerPropsCommon>(
	(
		{
			isOpen,
			children,
			className,
			onClose,
			position = 'left',
			removeWhenClosed = true,
			customTransition,
			customZIndex,
			fullWidth = false,
			backdrop = false,
			focusTrap = false,
			background = false,
			disablePageScroll = false,
			backdropColor,
		},
		ref,
	) => {
		const isMobile = !PlatformUtils.isDesktop();
		const direction =
			typeof position === 'object'
				? customTransition
				: getTransitionDirection(position);
		const isServerEnv = isServer();
		const bodyRef = useRef(
			!isServerEnv ? document.querySelector('body') : null,
		);
		const portalRootRef = useRef(
			!isServerEnv &&
				(document.getElementById('drawer-root') ?? createPortalRoot()),
		);
		const isTransitioning = useMountTransition(isOpen, TRANSITION_SPEED);

		useEffect(() => {
			if (!bodyRef.current || !portalRootRef.current) return;

			bodyRef.current.appendChild(portalRootRef.current);
			const bodyEl = bodyRef.current;

			return () => {
				bodyEl.style.overflow = '';
				portalRootRef.current = false;
			};
		}, []);

		useEffect(() => {
			if (!bodyRef.current) return;
			if (disablePageScroll) {
				if (isOpen) {
					bodyRef.current.style.overflow = 'hidden';
				} else {
					bodyRef.current.style.overflow = '';
				}
			}
		}, [isOpen]);

		useEffect(() => {
			if (isMobile) return;

			const onKeyPress = (e: KeyboardEvent) => {
				if (e.key === 'Escape') {
					onClose?.();
				}
			};

			if (isOpen) {
				window.addEventListener('keyup', onKeyPress);
			}

			return () => {
				window.removeEventListener('keyup', onKeyPress);
			};
		}, [isOpen, onClose]);

		if (!isTransitioning && removeWhenClosed && !isOpen) {
			return null;
		}

		const backDropClose = (e: MouseEvent<HTMLDivElement>) => {
			e.preventDefault();
			e.stopPropagation();
			onClose?.();
		};

		return (
			<>
				{portalRootRef.current &&
					createPortal(
						<FocusTrap active={focusTrap && isOpen}>
							<div
								aria-hidden={isOpen ? 'false' : 'true'}
								className={classNames('drawer-container', {
									open: isOpen,
									in: isTransitioning,
									className,
									'full-width': fullWidth,
									'mobile-drawer': isMobile,
								})}
							>
								<StyledDrawer
									className={classNames(
										'drawer',
										direction,
										typeof position !== 'object'
											? position
											: false,
										{
											open: isOpen,
											in: isTransitioning,
											'full-width': fullWidth,
											background: background,
										},
									)}
									position={
										typeof position === 'object'
											? position
											: undefined
									}
									zIndex={customZIndex ?? 100}
									role='dialog'
									ref={ref}
								>
									{children}
								</StyledDrawer>
								{backdrop && (
									<StyledBackDrop
										className='backdrop'
										color={backdropColor}
										onClick={backDropClose}
										zIndex={
											customZIndex ? customZIndex - 1 : 99
										}
									/>
								)}
							</div>
						</FocusTrap>,
						portalRootRef.current,
					)}
			</>
		);
	},
);
Drawer.displayName = 'Drawer';
export default Drawer;
