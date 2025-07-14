import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import { Button } from '@headout/eevee';

import { LeftArrowIcon } from 'Assets/svg/LeftArrowIcon';

import { backButtonOverrideStyles, fullPageModalStyles } from './styles';
import type { TFullPageModal } from './types';

const FullPageModal = ({
	isOpen,
	onClose,
	children,
	BackgroundImage,
}: TFullPageModal) => {
	const [mounted, setMounted] = useState(false);
	const headerRef = useRef<HTMLDivElement>(null);
	const wrapperRef = useRef<HTMLDivElement>(null);
	const buttonRef = useRef<HTMLButtonElement>(null);
	const styles = fullPageModalStyles();

	useEffect(() => {
		setMounted(true);
		document.body.style.overflow = isOpen ? 'hidden' : '';
		return () => {
			document.body.style.overflow = '';
		};
	}, [isOpen]);

	const handleScroll = () => {
		const wrapper = wrapperRef?.current;
		const button = buttonRef?.current;
		const header = headerRef?.current;
		if (!wrapper || !button || !header) return;

		const headerHeight = header.offsetHeight;
		const scrolledPastHeader = wrapper.scrollTop > headerHeight;
		button.dataset.scrolled = scrolledPastHeader.toString();
	};

	const handleClose = () => {
		const wrapper = wrapperRef?.current;
		if (wrapper) wrapper.dataset.isOpen = 'false';
		setTimeout(() => {
			onClose();
			if (wrapper) wrapper.scrollTop = 0;
		}, 300);
	};

	if (!mounted) return null;

	return createPortal(
		<div className={styles.container} data-is-open={isOpen}>
			<div className={styles.backgroundImageContainer}>
				{BackgroundImage && <BackgroundImage />}
			</div>
			<div
				className={styles.content}
				data-is-open={isOpen}
				ref={wrapperRef}
				onScroll={handleScroll}
			>
				<div className={styles.header} ref={headerRef}>
					<Button
						as={'button'}
						ref={buttonRef}
						primaryText=''
						iconAriaLabel='Go back'
						size='small'
						icon={<LeftArrowIcon />}
						btnType='transparent'
						onClick={handleClose}
						overrideStyles={{ root: backButtonOverrideStyles }}
					/>
				</div>
				<div>{children}</div>
			</div>
		</div>,
		document.body,
	);
};

export default FullPageModal;
