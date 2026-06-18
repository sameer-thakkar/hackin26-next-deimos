'use client';

import type { ReactNode } from 'react';
import React from 'react';
import { CSSTransition } from 'react-transition-group';
// eslint-disable-next-line no-restricted-imports
import styled from 'styled-components';

import Conditional from 'Components/common/conditional';

import { CloseIcon } from 'Assets/svg/checkout/CloseIcon';

import { FOCUSABLE_SELECTOR } from 'Constants/accessibility';
import { MODAL_CLOSE_REASON } from 'Constants/constants';

import colors from 'Static/typography/colors';

// Animation duration in ms
const ANIMATION_DURATION = 500;

const CoreModalContainer = styled.div`
	align-items: center;
	background: rgba(0, 0, 0, 0.5);
	box-sizing: border-box;
	display: flex;
	height: 100%;
	justify-content: center;
	left: 0;
	position: fixed;
	top: 0;
	width: 100%;
	z-index: 999;

	&.modal-enter {
		background: rgba(0, 0, 0, 0);
	}

	&.modal-enter-active {
		background: rgba(0, 0, 0, 0.5);
		transition: background ${ANIMATION_DURATION}ms
			cubic-bezier(0.7, 0, 0.3, 1);
	}

	&.modal-exit {
		background: rgba(0, 0, 0, 0.5);
	}

	&.modal-exit-active {
		background: rgba(0, 0, 0, 0);
		transition: background ${ANIMATION_DURATION}ms
			cubic-bezier(0.7, 0, 0.3, 1);
	}

	.right-end-modal {
		align-items: flex-start !important;
		justify-content: flex-end !important;
	}
`;

const ModalContent = styled.div`
	align-items: center;
	background: ${colors.WHITE};
	box-shadow: 0 0 20px rgba(0, 0, 0, 0.1);
	box-sizing: border-box;
	display: flex;
	flex-direction: column;
	justify-content: center;
	min-height: 50%;
	min-width: 80%;
	overflow: auto;
	position: relative;

	&.content-enter {
		transform: translateY(100vh);
	}

	&.content-enter-active {
		transform: translateY(0);
		transition: all ${ANIMATION_DURATION}ms cubic-bezier(0.7, 0, 0.3, 1);
	}

	&.content-exit {
		transform: translateY(0);
	}

	&.content-exit-active {
		transform: translateY(100vh);
		transition: all ${ANIMATION_DURATION}ms cubic-bezier(0.7, 0, 0.3, 1);
	}

	/* Add appear classes */
	&.content-appear {
		transform: translateY(100vh);
	}

	&.content-appear-active {
		transform: translateY(0);
		transition: all ${ANIMATION_DURATION}ms cubic-bezier(0.7, 0, 0.3, 1);
	}

	/* Existing enter/exit classes */
	&.content-enter {
		transform: translateY(100vh);
	}

	&.content-enter-active {
		transform: translateY(0);
		transition: all ${ANIMATION_DURATION}ms cubic-bezier(0.7, 0, 0.3, 1);
	}

	&.display-block {
		display: block;
	}
	&.fixed-width {
		min-width: auto;
		width: 23.4375rem;
	}
	&.large-fixed-width {
		min-width: auto;
		width: 37.5rem;
	}
	&.full-width {
		min-width: auto;
		width: 100vw;
	}
	&.full-width-height {
		height: 100vh;
		min-width: auto;
		width: 100vw;
	}
`;

const CloseButton = styled.div`
	cursor: pointer;
	height: 1.5rem;
	margin: 0.5rem;
	position: absolute;
	right: 0.75rem;
	top: 1.5rem;
	width: 1.5rem;
	z-index: 2;
`;

type OwnProps = {
	containerClassName?: string;
	containerHideClassName?: string;
	contentClassName?: string;
	open?: boolean;
	showCloseButton?: boolean;
	onRequestClose?: (...args: any[]) => any;
	children?: ReactNode;
	ariaLabel?: string;
	ariaLabelledby?: string;
};

class Modal extends React.Component<OwnProps> {
	static defaultProps = {
		containerClassName: '',
		containerHideClassName: '',
		contentClassName: '',
	};

	// Ref to the dialog content element for focus management.
	contentRef = React.createRef<HTMLDivElement>();

	// Element that had focus before the dialog opened, so we can restore it.
	previouslyFocusedElement: HTMLElement | null = null;

	componentDidMount() {
		if (this.props.open) {
			this.toggleBodyOverflow(true);
			this.captureAndMoveFocus();
		}
		window.addEventListener('keydown', this.handleKeyDown);
	}

	componentDidUpdate(prevProps: OwnProps) {
		if (prevProps.open !== this.props.open) {
			this.toggleBodyOverflow(this.props.open ?? false);
			if (this.props.open) {
				this.captureAndMoveFocus();
			} else {
				this.restoreFocus();
			}
		}
	}

	componentWillUnmount() {
		if (this.props.open) {
			this.toggleBodyOverflow(false);
			this.restoreFocus();
		}
		window.removeEventListener('keydown', this.handleKeyDown);
	}

	getFocusableElements = (): HTMLElement[] => {
		const container = this.contentRef.current;
		if (!container) return [];
		return Array.from(
			container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
		);
	};

	captureAndMoveFocus = () => {
		if (typeof document === 'undefined') return;
		this.previouslyFocusedElement =
			document.activeElement as HTMLElement | null;

		// Defer to allow the CSSTransition content to mount.
		window.setTimeout(() => {
			const container = this.contentRef.current;
			if (!container) return;
			const focusable = this.getFocusableElements();
			if (focusable.length > 0) {
				focusable[0].focus();
			} else {
				container.focus();
			}
		}, 0);
	};

	restoreFocus = () => {
		const previous = this.previouslyFocusedElement;
		if (previous && typeof previous.focus === 'function') {
			previous.focus();
		}
		this.previouslyFocusedElement = null;
	};

	handleKeyDown = (event: KeyboardEvent) => {
		const { open, onRequestClose } = this.props;
		if (!open) return;

		if (event.key === 'Escape' && onRequestClose) {
			onRequestClose();
			return;
		}

		if (event.key === 'Tab') {
			const focusable = this.getFocusableElements();
			if (focusable.length === 0) {
				// Keep focus on the dialog container.
				event.preventDefault();
				this.contentRef.current?.focus();
				return;
			}
			const first = focusable[0];
			const last = focusable[focusable.length - 1];
			const active = document.activeElement;

			if (event.shiftKey) {
				if (
					active === first ||
					!this.contentRef.current?.contains(active)
				) {
					event.preventDefault();
					last.focus();
				}
			} else if (active === last) {
				event.preventDefault();
				first.focus();
			}
		}
	};

	toggleBodyOverflow = (isOpen: boolean) => {
		if (typeof window === 'undefined' || !window.document) return;

		const bodyClass = window.document.body.classList;
		if (isOpen) {
			bodyClass.add('overflow-hidden');
		} else {
			bodyClass.remove('overflow-hidden');
		}
	};

	render() {
		const {
			open,
			containerClassName,
			contentClassName,
			onRequestClose,
			children,
			// @ts-expect-error TS(2339): Property 'dimensionsStyle' does not exist on type ... Remove this comment to see the full error message
			dimensionsStyle,
			showCloseButton,
			ariaLabel,
			ariaLabelledby,
		} = this.props;

		return (
			<CSSTransition
				in={open}
				timeout={ANIMATION_DURATION}
				classNames='modal'
				unmountOnExit
			>
				<CoreModalContainer
					className={`core-modal-container ${containerClassName}`}
					onClick={e => {
						e.preventDefault();
						if (onRequestClose) {
							onRequestClose(MODAL_CLOSE_REASON.CLICK_OUTSIDE, e);
						}
					}}
				>
					<CSSTransition
						in={open}
						appear={true}
						timeout={ANIMATION_DURATION}
						classNames='content'
					>
						<ModalContent
							ref={this.contentRef}
							role='dialog'
							aria-modal='true'
							aria-label={ariaLabelledby ? undefined : ariaLabel}
							aria-labelledby={ariaLabelledby}
							tabIndex={-1}
							className={`core-modal-content ${contentClassName}`}
							onClick={e => {
								e.stopPropagation();
								e.preventDefault();
							}}
							style={dimensionsStyle}
						>
							<Conditional if={showCloseButton}>
								<CloseButton
									className='modal-close-button'
									onClick={() =>
										onRequestClose?.(
											MODAL_CLOSE_REASON.CLOSE_BUTTON,
										)
									}
								>
									<CloseIcon />
								</CloseButton>
							</Conditional>
							{children}
						</ModalContent>
					</CSSTransition>
				</CoreModalContainer>
			</CSSTransition>
		);
	}
}

export default Modal;
