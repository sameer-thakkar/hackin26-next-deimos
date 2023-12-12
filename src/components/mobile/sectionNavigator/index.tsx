import { useCallback, useEffect, useRef, useState } from 'react';
import classNames from 'classnames';

import Conditional from 'Components/common/conditional';
import RenderOneOf from 'Components/common/renderOneOf';

import BurgerMenu from 'Assets/svg/burgerMenu';
import { CloseSvg } from 'Assets/svg/productCard';

import useCaptureClickOutside from 'Hooks/useCaptureClickOutside';
import { debounce, truncateWithEllipsis } from 'Utils/gen';

import { strings } from 'Constants/strings';

import { SectionNavigatorProps } from './interface';
import {
	GradientOverlay,
	NavigatorItem,
	NavigatorMenu,
	NavigatorToggle,
	SectionNavigatorWrapper,
	ToggleContainer,
} from './style';

let isAutoScrolled = false;

const SectionNavigator = ({
	sections,
	topOffset,
	onSectionClick,
	onMenuToggle,
}: SectionNavigatorProps) => {
	const [showMenu, setShowMenu] = useState(false);
	const [activeSection, setActiveSection] = useState<string | null>(null);
	const [overlayMode, setOverlayMode] = useState<'top' | 'bottom' | null>(
		null,
	);

	const wrapperRef = useRef<HTMLDivElement | null>(null);
	const menuRef = useRef<HTMLUListElement | null>(null);
	const observerRef = useRef<IntersectionObserver>();
	const scrollEventRef = useRef<NodeJS.Timeout>();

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

	useEffect(() => {
		registerIntersectionObserver();

		return () => {
			observerRef.current?.disconnect();
		};
	}, [sections, registerIntersectionObserver]);

	useEffect(() => {
		window.addEventListener('scroll', handleScroll);

		return () => {
			window.removeEventListener('scroll', handleScroll);
		};
	}, []);

	useEffect(() => {
		const handleMenuScroll = debounce(() => {
			const isAtBottom =
				menuRef.current &&
				menuRef.current.scrollHeight - menuRef.current.scrollTop ===
					menuRef.current.clientHeight;

			isAtBottom ? setOverlayMode('top') : setOverlayMode('bottom');
		}, 100);

		if (showMenu) {
			document.body.style.overflow = 'hidden';

			const menuHeight =
				(menuRef.current && menuRef.current?.clientHeight) || 0;

			if (menuHeight && menuHeight >= 320) {
				menuRef.current?.addEventListener('scroll', handleMenuScroll);
			}
		} else {
			document.body.style.overflow = '';
		}

		return () => {
			if (menuRef.current) {
				menuRef.current.removeEventListener('scroll', handleMenuScroll);
			}
		};
	}, [showMenu]);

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
		<SectionNavigatorWrapper ref={wrapperRef}>
			<Conditional if={showMenu}>
				<NavigatorMenu
					ref={menuRef}
					className={classNames({
						'is-active': showMenu,
					})}
				>
					<NavigatorItem>
						<button onClick={scrollToTop}>
							{strings.PP_SCROLL_TO_TOP}
						</button>
					</NavigatorItem>

					{sections.map((section, index) => {
						const { sectionId, label } = section;
						return (
							<NavigatorItem
								key={index}
								className={classNames({
									'is-active': activeSection === sectionId,
								})}
							>
								<button
									onClick={() =>
										handleSectionClick(sectionId)
									}
								>
									{truncateWithEllipsis({
										text: label,
										limit: 30,
									})}
								</button>
							</NavigatorItem>
						);
					})}
				</NavigatorMenu>

				<Conditional if={!!overlayMode}>
					<GradientOverlay $direction={overlayMode!} />
				</Conditional>
			</Conditional>

			<ToggleContainer
				aria-label={`${showMenu ? 'Close' : 'Open'} navigator menu`}
				onClick={toggleMenu}
			>
				<NavigatorToggle>
					<RenderOneOf positionalConditions={[!showMenu, showMenu]}>
						<BurgerMenu height={24} width={24} />
						<CloseSvg height={16} width={16} />
					</RenderOneOf>
				</NavigatorToggle>
			</ToggleContainer>
		</SectionNavigatorWrapper>
	);
};

export default SectionNavigator;
