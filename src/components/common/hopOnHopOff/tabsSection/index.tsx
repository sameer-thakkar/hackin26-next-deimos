import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/router';

import { css, cx } from '@headout/pixie/css';

import Conditional from 'Components/common/conditional';

import { ArrowLarge } from 'Assets/svg/homePage';

import { trackEvent } from 'Utils/analytics';
import PlatformUtils from 'Utils/platformUtils';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';

type TTabContainerProps = {
	name: string;
	hasScrolled: boolean;
	setHasScrolled: (hasScrolled: boolean) => void;
};

type TTabSection = Element & {
	getAttribute: (name: string) => string | null;
	getBoundingClientRect: () => DOMRect;
};

const TabContainer: React.FC<TTabContainerProps> = ({
	name,
	hasScrolled,
	setHasScrolled,
}) => {
	const isDesktop = PlatformUtils.isDesktop();
	const [tabList, setTabList] = useState<string[]>([]);
	const [activeTab, setActiveTab] = useState<string>('');
	const [highlightPosition, setHighlightPosition] = useState(0);
	const [highlightWidth, setHighlightWidth] = useState(0);
	const [shouldTranslate, setShouldTranslate] = useState(true);

	const SCROLL_OFFSET = isDesktop ? 68 : 109;

	const visitedTabsRef = useRef<Set<string>>(new Set());

	const isScrollingRef = useRef(false);
	const scrollTimeoutRef = useRef<NodeJS.Timeout>();

	const router = useRouter();

	const handleScroll = useCallback(() => {
		if (isScrollingRef.current) return;

		const contentSectionWrapper = document.getElementById(
			'content-section-wrapper',
		) as HTMLElement | null;

		// Fallback to Options element if content-section-wrapper is not found
		const fallbackElement = document.getElementById(
			'Options',
		) as HTMLElement | null;

		const tabSections = document.querySelectorAll<TTabSection>(
			'.tab-detail-section',
		);

		if (contentSectionWrapper || fallbackElement) {
			const referencePosition =
				(contentSectionWrapper
					? contentSectionWrapper?.getBoundingClientRect?.()?.top - 32 // 32px buffer to account for reviews text at top of content section
					: fallbackElement?.getBoundingClientRect?.()?.bottom) ?? 0;

			setHasScrolled(referencePosition <= SCROLL_OFFSET);
		}
		const topMostSection = Array.from(tabSections).reduce(
			(acc, section) => {
				const { top } = section.getBoundingClientRect();

				if (top <= SCROLL_OFFSET + 32) {
					return section;
				}
				return acc;
			},
			null as TTabSection | null,
		);

		if (topMostSection) {
			const newActiveTab = topMostSection.getAttribute('data-tab-name');
			if (newActiveTab) setActiveTab(newActiveTab);
		}
	}, [setHasScrolled]);

	useEffect(() => {
		const tabSections = document.querySelectorAll<TTabSection>(
			'.tab-detail-section',
		);
		const tabs = Array.from(tabSections)
			.map(section => section.getAttribute('data-tab-name'))
			.filter((name): name is string => !!name);

		setTabList(tabs);
		if (tabs.length > 0) setActiveTab(tabs[0]);

		window.addEventListener('scroll', handleScroll);
		handleScroll();

		return () => window.removeEventListener('scroll', handleScroll);
	}, [handleScroll]);

	useEffect(() => {
		const headingElement = document.querySelector<HTMLElement>('.heading');

		if (headingElement) {
			const isOverflowing =
				headingElement.scrollWidth > headingElement.clientWidth;
			setShouldTranslate(!isOverflowing);
		}
	}, []);

	useEffect(() => {
		if (!tabList.length) return;
		const tabElement = document.querySelector<HTMLElement>(
			'[data-tab-element="active"]',
		);
		const tabListElement = document.querySelector('.tab-detail-section');

		trackSectionViewedEvent(activeTab);

		if (tabElement && tabListElement) {
			const scrollLeft = tabListElement.scrollLeft;
			setHighlightPosition(tabElement.offsetLeft - scrollLeft);
			setHighlightWidth(tabElement.offsetWidth);

			tabElement.scrollIntoView({
				behavior: 'smooth',
				block: 'nearest',
				inline: 'center',
			});
		}
	}, [activeTab, tabList]);

	const trackSectionViewedEvent = (sectionName: string) => {
		if (visitedTabsRef.current.has(sectionName)) return;
		visitedTabsRef.current.add(sectionName);

		const ranking = tabList.indexOf(sectionName);

		trackEvent({
			eventName: ANALYTICS_EVENTS.SELECT_PAGE_SECTION_VIEWED,
			[ANALYTICS_PROPERTIES.SECTION]: sectionName,
			[ANALYTICS_PROPERTIES.RANKING]: ranking,
		});
	};

	const handleTabClick = useCallback((tab: string, index: number) => {
		isScrollingRef.current = true;
		const section = document.querySelector<HTMLElement>(
			`[data-tab-name="${tab}"]`,
		);

		trackEvent({
			eventName: 'Information Tab Clicked',
			'Information Heading': section?.id ?? tab,
		});

		if (index === 0) {
			window.scrollTo({
				top: 0,
				behavior: 'smooth',
			});
		} else if (section) {
			const offset = SCROLL_OFFSET;
			const elementPosition = section.getBoundingClientRect().top;
			const offsetPosition =
				elementPosition + window.pageYOffset - offset;

			window.scrollTo({
				top: offsetPosition,
				behavior: 'smooth',
			});
		}

		setActiveTab(tab);

		if (scrollTimeoutRef.current) {
			clearTimeout(scrollTimeoutRef.current);
		}

		scrollTimeoutRef.current = setTimeout(() => {
			isScrollingRef.current = false;
			index === 0 && setHasScrolled(false);
		}, 1000);
	}, []);

	return (
		<>
			<Conditional if={!PlatformUtils.isDesktop()}>
				<div className={headingWrapper}>
					<div
						onClick={() => router.back()}
						className='arrow-container'
					>
						<ArrowLarge />
					</div>
					<div
						className={cx(
							'heading',
							shouldTranslate && 'translate',
						)}
					>
						{name}
					</div>
				</div>
			</Conditional>
			<Conditional if={tabList && tabList.length > 1}>
				<div className={cx(tabContainer, hasScrolled && 'scrolled')}>
					<div className={tabListWrapper}>
						{tabList.map((tab, index) => (
							<div
								className={cx(
									tabItem,
									activeTab === tab && activeTabItem,
								)}
								key={tab}
								data-tab-element={
									activeTab === tab ? 'active' : 'inactive'
								}
								onClick={() => handleTabClick(tab, index)}
							>
								{tab}
							</div>
						))}
						<div
							style={{
								marginLeft: `${highlightPosition}px`,
								width: `${highlightWidth}px`,
							}}
							className={activeHighlight}
						/>
					</div>
				</div>
			</Conditional>
		</>
	);
};

const activeHighlight = css({
	position: 'absolute',
	bottom: '0',
	left: '0',
	width: '80px',
	height: '3px',
	backgroundColor: 'core.grey.900',
	transition: 'margin-left 0.2s ease-in-out, width 0.2s ease-in-out',
});

const headingWrapper = css({
	display: 'flex',
	justifyContent: 'space-between',
	alignItems: 'center',
	backgroundColor: 'semantic.surface.light.white',
	padding: '10px 12px',
	paddingRight: 'space.24',
	borderBottom: '1px solid #e2e2e2',
	gap: 'space.4',
	position: 'fixed',
	top: '0',
	zIndex: '101',
	height: '57px',
	width: '100%',

	'& .heading': {
		textStyle: 'heading.small',
		overflow: 'hidden',
		textOverflow: 'ellipsis',
		whiteSpace: 'nowrap',
		margin: '0 auto',
		flexShrink: 1,

		width: '100%',
		textAlign: 'center',

		'&.translate': {
			paddingRight: 'space.24',
		},
	},

	'& .arrow-container': {
		padding: '8px',
		flexShrink: 0,
	},
});

const tabContainer = css({
	position: 'fixed',
	top: '0',
	zIndex: '100',
	width: '100%',
	backgroundColor: 'white',
	boxShadow: '0px 1px 6px 1px #1111111A, 0px 1px 4px 0px #1111110D',
	transform: 'translateY(-100%)',
	transition: 'transform 0.3s ease-in-out',

	'&.scrolled': {
		transform: 'translateY(0)',
	},
	'@media (max-width: 768px)': {
		'&.scrolled': {
			transform: 'translateY(57px)',
		},
	},
});

const tabListWrapper = css({
	display: 'flex',
	gap: 'space.4',
	padding: 'space.4 space.8',
	overflowX: 'auto',
	width: '100%',
	position: 'relative',

	'&::-webkit-scrollbar': {
		display: 'none',
	},
	scrollbarWidth: 'none',

	'@media (min-width: 768px)': {
		width: '76.5rem',
		margin: '0 auto',
	},
});

const tabItem = css({
	padding: 'space.10',
	color: 'core.grey.700',
	textStyle: 'ui.label.regular.heavy',
	whiteSpace: 'nowrap',
	cursor: 'pointer',
	transition: 'color 0.2s ease-in-out',

	'@media (min-width: 768px)': {
		textStyle: 'subheading.large',
		paddingTop: 'space.16',
		paddingBottom: 'space.16',
	},
});

const activeTabItem = css({
	color: 'core.grey.900',
});

export default TabContainer;
