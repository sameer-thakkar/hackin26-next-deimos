import { CSSProperties, MouseEvent, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import classNames from 'classnames';
import FocusTrap from 'focus-trap-react';
import { createGlobalStyle } from 'styled-components';

import { isServer } from 'Utils/envUtils';

const TRANSITION_SPEED = 300;
const GlobalModalStyles = createGlobalStyle`
	.drawer-container {
		--transition-speed: ${TRANSITION_SPEED}ms;
	}

	.drawer {
		background: #fff;
		width: 30%;
		height: 100%;
		overflow: auto;
		position: fixed;
		box-shadow: 0 0 15px rgba(0, 0, 0, 0.5);
		transition: transform var(--transition-speed) ease;
		z-index: 10000;
		font: inherit;
	}

	.drawer.left {
		top: 0;
		left: 0;
		transform: translateX(-105%);
	}

	.drawer.right {
		top: 0;
		right: 0;
		transform: translateX(100%);
	}

	.drawer.top {
		top: 0;
		left: 0;
		right: 0;
		width: 100%;
		transform: translateY(-100%);
		height: 40%;
	}

	.drawer.bottom {
		bottom: 0;
		left: 0;
		right: 0;
		width: 100%;
		transform: translateY(100%);
		height: 40%;
	}

	.drawer-container.in.open .left,
	.drawer-container.in.open .right {
		transform: translateX(0);
	}

	.drawer-container.in.open .top,
	.drawer-container.in.open .bottom {
		transform: translateY(0);
	}

	.backdrop {
		visibility: hidden;
		opacity: 0;
		background: rgba(0, 0, 0, 0.5);
		transition: opacity var(--transition-speed) ease,
			visibility var(--transition-speed) ease;
		width: 100%;
		height: 100%;
		top: 0;
		left: 0;
		position: fixed;
		pointer-events: none;
		z-index: 10;
	}

	.drawer-container.in.open .backdrop {
		visibility: visible;
		opacity: 1;
		pointer-events: auto;
		z-index: 9999;
	}

`;

//hook to maintain the CSS transitioning state of the drawer
//avoiding to remove the dom elements while the drawer is still transitioning & the state isOpen is false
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
type DrawerProps = {
	isOpen: boolean;
	children: React.ReactChildren;
	className?: string;
	onClose: () => void;
	position?: string;
	removeWhenClosed?: boolean;
	style?: CSSProperties;
};
const Drawer = ({
	isOpen,
	children,
	className,
	onClose,
	position = 'left',
	removeWhenClosed = true,
	style,
}: DrawerProps) => {
	const isServerEnv = isServer();
	const bodyRef = useRef(
		!isServerEnv ? document.querySelector('body') : null,
	);
	const portalRootRef = useRef(
		(!isServerEnv && document.getElementById('drawer-root')) ||
			createPortalRoot(),
	);
	const isTransitioning = useMountTransition(isOpen, TRANSITION_SPEED);

	useEffect(() => {
		if (!bodyRef.current) return;

		bodyRef.current.appendChild(portalRootRef.current);
		const portal = portalRootRef.current;
		const bodyEl = bodyRef.current;

		return () => {
			portal.remove();
			bodyEl.style.overflow = '';
		};
	}, []);

	useEffect(() => {
		const updatePageScroll = () => {
			if (!bodyRef.current) return;
			if (isOpen) {
				bodyRef.current.style.overflow = 'hidden';
			} else {
				bodyRef.current.style.overflow = '';
			}
		};

		updatePageScroll();
	}, [isOpen]);

	useEffect(() => {
		const onKeyPress = (e: KeyboardEvent) => {
			if (e.key === 'Escape') {
				onClose();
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
		onClose();
	};

	return (
		<>
			<GlobalModalStyles />
			{createPortal(
				<FocusTrap active={isOpen}>
					<div
						aria-hidden={isOpen ? 'false' : 'true'}
						className={classNames('drawer-container', {
							open: isOpen,
							in: isTransitioning,
							className,
						})}
					>
						<div
							className={classNames('drawer', position)}
							style={style}
							role='dialog'
						>
							{children}
						</div>
						<div className='backdrop' onClick={backDropClose} />
					</div>
				</FocusTrap>,
				portalRootRef.current,
			)}
		</>
	);
};

export default Drawer;
