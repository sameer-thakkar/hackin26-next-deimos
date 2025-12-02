import type { RefObject } from 'react';
import { useEffect } from 'react';

type TUseFocusTrapOptions = {
	/**
	 * Whether the focus trap is active (e.g., when modal is open)
	 */
	isActive: boolean;
	/**
	 * Optional callback to execute when Escape key is pressed
	 */
	onEscape?: () => void;
	/**
	 * Whether to automatically focus the first focusable element when activated
	 * @default true
	 */
	autoFocus?: boolean;
};

/**
 * Custom hook that creates a focus trap within a container element.
 * Commonly used for modals, dialogs, and dropdowns to improve accessibility.
 *
 * Features:
 * - Traps focus within the container using Tab/Shift+Tab
 * - Handles Escape key to trigger onEscape callback
 * - Automatically focuses the first focusable element when activated
 * - Cleans up event listeners when deactivated
 *
 * @param containerRef - React ref to the container element
 * @param options - Configuration options
 *
 * @example
 * ```tsx
 * const modalRef = useRef<HTMLDivElement>(null);
 * useFocusTrap(modalRef, {
 *   isActive: isModalOpen,
 *   onEscape: closeModal
 * });
 * ```
 */
export const useFocusTrap = (
	containerRef: RefObject<HTMLElement>,
	options: TUseFocusTrapOptions,
) => {
	const { isActive, onEscape, autoFocus = true } = options;

	useEffect(() => {
		if (!isActive || !containerRef.current) return;

		// Selector for all focusable elements
		const focusableSelector =
			'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

		const focusableElements = Array.from(
			containerRef.current.querySelectorAll(focusableSelector),
		) as HTMLElement[];

		if (focusableElements.length === 0) return;

		const firstFocusableElement = focusableElements[0];
		const lastFocusableElement =
			focusableElements[focusableElements.length - 1];

		// Focus the first element when trap activates
		if (autoFocus) {
			firstFocusableElement.focus();
		}

		// Handle keyboard events for focus trap
		const handleKeyDown = (e: KeyboardEvent) => {
			// Close modal on Escape
			if (e.key === 'Escape') {
				e.preventDefault();
				onEscape?.();
				return;
			}

			// Handle Tab key for focus trap
			if (e.key === 'Tab') {
				// Shift + Tab (moving backwards)
				if (e.shiftKey) {
					if (document.activeElement === firstFocusableElement) {
						e.preventDefault();
						lastFocusableElement.focus();
					}
				}
				// Tab (moving forwards)
				else {
					if (document.activeElement === lastFocusableElement) {
						e.preventDefault();
						firstFocusableElement.focus();
					}
				}
			}
		};

		const containerElement = containerRef.current;
		containerElement.addEventListener('keydown', handleKeyDown);

		return () => {
			containerElement.removeEventListener('keydown', handleKeyDown);
		};
	}, [isActive, onEscape, autoFocus, containerRef]);
};
