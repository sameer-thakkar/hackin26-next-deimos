import { useCallback, useEffect, useRef, useState } from 'react';
import classNames from 'classnames';

import { Text } from '@headout/eevee';

import Conditional from 'Components/common/conditional';
import RenderOneOf from 'Components/common/renderOneOf';

import BurgerMenu from 'Assets/svg/burgerMenu';
import { CloseSvg } from 'Assets/svg/productCard';

import useCaptureClickOutside from 'Hooks/useCaptureClickOutside';
import { truncateWithEllipsis } from 'Utils/gen';

import { EXPERIENCE_PAGE_CONTENT_START_ID } from 'Constants/constants';
import { strings } from 'Constants/strings';

import type { SectionNavigatorProps } from './interface';
import {
	GradientOverlay,
	NavigatorIndicator,
	NavigatorItem,
	NavigatorItems,
	NavigatorLine,
	NavigatorMenu,
	NavigatorToggle,
	SectionNavigatorWrapper,
} from './style';

let isAutoScrolled = false;

const SectionNavigator = ({
	sections,
	topOffset,
	listingPrice,
	onSectionClick,
	onMenuToggle,
}: SectionNavigatorProps) => {
	const [showMenu, setShowMenu] = useState(false);
	const [activeSection, setActiveSection] = useState<string | null>(null);
	const [overlayMode, setOverlayMode] = useState<'top' | 'bottom' | null>(
		null,
	);
	const [showNavigator, setShowNavigator] = useState(false);

	const menuRef = useRef<HTMLUListElement | null>(null);
	const wrapperRef = useRef<HTMLDivElement | null>(null);
	const observerRef = useRef<IntersectionObserver>();
	const scrollEventRef = useRef<NodeJS.Timeout>();

	const { finalPrice, originalPrice } = listingPrice ?? {};

	useCaptureClickOutside(wrapperRef, () => setShowMenu(false), [], {
		onTouchEvent: true,
	});

	const handleSectionIntersection: IntersectionObserverCallback = useCallback(
		entries => {
			const firstSection = sections.find(({ sectionId }) =>
				entries.some(
					({ isIntersecting, target }) =>
						target.id === sectionId && isIntersecting,
				),
			);

			if (firstSection && !isAutoScrolled) {
				entries.forEach(({ isIntersecting, target }) => {
					if (
						activeSection !== target.id &&
						isIntersecting &&
						firstSection.sectionId === target.id
					) {
						setActiveSection(target.id);
					}
				});
			}
		},
		[activeSection, sections],
	);

	const registerIntersectionObserver = useCallback(() => {
		const observerOptions = {
			root: null,
			rootMargin: `-${topOffset}px 0px -70% 0px`,
			threshold: 0,
		};

		observerRef.current = new IntersectionObserver(
			handleSectionIntersection,
			observerOptions,
		);

		sections.forEach(section => {
			const target = document.getElementById(section.sectionId);
			if (target) observerRef.current?.observe(target);
		});
	}, [sections, topOffset]);

	const handleSectionClick = (sectionId: string) => {
		const target = document.getElementById(sectionId);

		if (target) {
			const rect = target.getBoundingClientRect();
			const scrollPosition = window.scrollY + rect.top - topOffset;

			isAutoScrolled = true;

			setActiveSection(sectionId);

			window.scrollTo({
				top: scrollPosition,
				behavior: 'smooth',
			});

			target.setAttribute('open', 'true');
			target.ariaExpanded = 'true';

			setShowMenu(false);

			const pattern = /\([^)]*\)/g;
			const label = sectionId.replace(pattern, '').trim();

			onSectionClick?.(label);
		}
	};

	const handleScroll = () => {
		if (scrollEventRef?.current) {
			clearTimeout(scrollEventRef.current);
		}

		scrollEventRef.current = setTimeout(() => {
			isAutoScrolled = false;
		}, 100);
	};

	const handleMenuScroll = useCallback(() => {
		const menuElement = menuRef.current;

		if (!menuElement) return;

		const isAtBottom =
			Math.abs(
				menuElement.scrollHeight -
					menuElement.scrollTop -
					menuElement.clientHeight,
			) < 2;

		if (isAtBottom) {
			setOverlayMode('top');
		} else {
			setOverlayMode('bottom');
		}
	}, [menuRef]);

	useEffect(() => {
		registerIntersectionObserver();

		return () => {
			observerRef.current?.disconnect();
		};
	}, [sections, registerIntersectionObserver]);

	useEffect(() => {
		const contentObserver = new IntersectionObserver(
			([entry]) => {
				if (entry.isIntersecting) {
					setShowNavigator(false);
				} else {
					const eleY = entry.boundingClientRect.y;
					const windowHeight = window.innerHeight;
					setShowNavigator(eleY <= windowHeight);
				}
			},
			{
				rootMargin: '-56px 0px 0px 0px',
			},
		);

		const contentEl = document.getElementById(
			EXPERIENCE_PAGE_CONTENT_START_ID,
		);
		contentObserver.observe(contentEl!);

		return () => {
			contentObserver.disconnect();
		};
	}, []);

	useEffect(() => {
		window.addEventListener('scroll', handleScroll);

		return () => {
			window.removeEventListener('scroll', handleScroll);
		};
	}, []);

	useEffect(() => {
		let menuRefCurrent = menuRef.current;

		if (showMenu) {
			document.body.style.overflow = 'hidden';

			const menuHeight = menuRefCurrent?.clientHeight || 0;

			if (menuHeight >= 290) {
				menuRefCurrent?.addEventListener('scroll', handleMenuScroll);

				// Set initial overlay mode to bottom.
				if (!overlayMode) setOverlayMode('bottom');
			}
		} else {
			document.body.style.overflow = '';
		}

		return () => {
			if (menuRefCurrent) {
				menuRefCurrent.removeEventListener('scroll', handleMenuScroll);
			}
		};
	}, [showMenu, handleMenuScroll]);

	const toggleMenu = () => {
		setShowMenu(!showMenu);
		onMenuToggle?.();
	};

	const scrollToTop = () => {
		window.scrollTo({
			top: 0,
			behavior: 'smooth',
		});

		if (overlayMode) setOverlayMode('bottom');

		setActiveSection(null);
		setShowMenu(false);
		onSectionClick?.(strings.PP_SCROLL_TO_TOP);
	};

	return (
		<SectionNavigatorWrapper
			ref={wrapperRef}
			className={showNavigator ? 'is-visible' : ''}
			$hasDiscount={originalPrice > finalPrice}
		>
			<Conditional if={showMenu}>
				<NavigatorMenu
					className={classNames({
						'is-active': showMenu,
					})}
				>
					<NavigatorLine />
					<NavigatorItems ref={menuRef}>
						<NavigatorItem>
							<button onClick={scrollToTop}>
								{strings.PP_SCROLL_TO_TOP}
							</button>
						</NavigatorItem>

						{sections.map((section, index) => {
							const { sectionId, label, isNew } = section;
							return (
								<NavigatorItem
									key={index}
									className={classNames({
										'is-active':
											activeSection === sectionId,
									})}
								>
									<Conditional
										if={activeSection === sectionId}
									>
										<NavigatorIndicator />
									</Conditional>
									<button
										onClick={() =>
											handleSectionClick(sectionId)
										}
									>
										{truncateWithEllipsis({
											text: label,
											limit: 30,
										})}
										{isNew && (
											<div className='new-tag'>
												<Text
													className='new-tag-text'
													textStyle='Semantics/UI Label/Extra Small'
													color='core.primary.white'
												>
													{strings.CMN_NEW}
												</Text>
											</div>
										)}
									</button>
								</NavigatorItem>
							);
						})}
					</NavigatorItems>
				</NavigatorMenu>

				<Conditional if={!!overlayMode}>
					<GradientOverlay $direction={overlayMode!} />
				</Conditional>
			</Conditional>

			<NavigatorToggle
				aria-label={`${showMenu ? 'Close' : 'Open'} navigator menu`}
				onClick={toggleMenu}
			>
				<div className='navigator-icon'>
					<RenderOneOf positionalConditions={[!showMenu, showMenu]}>
						<BurgerMenu height={16} width={16} />
						<CloseSvg height={12} width={12} />
					</RenderOneOf>
				</div>
			</NavigatorToggle>
		</SectionNavigatorWrapper>
	);
};

export default SectionNavigator;
