import React, { useCallback, useEffect, useRef, useState } from 'react';

import { css } from '@headout/pixie/css';

import {
	ActiveTabNameUnderline,
	ChildWrapper,
	ScrollableTabsContentWrapper,
	ScrollableTabsWrapper,
	TabName,
	TabNamesContent,
	TabNamesWrapper,
} from 'Components/common/scrollableTabs/style';

import Conditional from '../conditional';
import LSpan from '../localizedTags/localizedSpan';

interface Tab {
	name: string;
	content: React.ReactNode;
}

export type TScrollableTabsProps = {
	tabNames: string[];
	isMobile: boolean;
	onClickCallback?: (tabName: string, index: number) => void;
	onSectionViewed?: (tabName: string) => void;
	tabs: Tab[];
	id: string;
	isSelectPageExperimentalFlow?: {
		desktop?: boolean;
		mweb?: boolean;
	};
};

const OBSERVER_TIMEOUT_DURATION = 1500;

const ScrollableTabs = ({
	tabNames,
	isMobile,
	onClickCallback,
	onSectionViewed,
	id,
	tabs,
	isSelectPageExperimentalFlow,
}: TScrollableTabsProps) => {
	const [activeTabName, setActiveTabName] = useState(tabNames[0]);

	const observerRef = useRef<IntersectionObserver | null>(null);
	const observerResetTimeoutId = useRef<NodeJS.Timeout>();
	const capitalize = (name: string) =>
		name?.charAt?.(0)?.toUpperCase?.() + name?.slice?.(1);

	useEffect(() => {
		const observerOptions = {
			root: null,
			threshold: 0.3,
		};
		const getPercentageVisible = (entry: IntersectionObserverEntry) => {
			const element = entry.target as HTMLElement;
			const elementHeight = element.offsetHeight;
			const viewportHeight = window.innerHeight;
			const elementTop = entry.boundingClientRect.top;
			const elementBottom = entry.boundingClientRect.bottom;
			return (
				((Math.min(elementBottom, viewportHeight) -
					Math.max(elementTop, 0)) /
					elementHeight) *
				100
			);
		};
		const observer = new IntersectionObserver(entries => {
			const maxVisibleEntry = entries.reduce((maxEntry, currentEntry) => {
				const maxVisible = getPercentageVisible(maxEntry);
				const currentVisible = getPercentageVisible(currentEntry);

				return currentVisible > maxVisible ? currentEntry : maxEntry;
			}, entries[0]);

			if (
				getPercentageVisible(maxVisibleEntry) >= 25 &&
				maxVisibleEntry.isIntersecting
			) {
				const tabName = maxVisibleEntry.target.id.split('-')[0];
				setActiveTabName(tabName);
				onSectionViewed?.(tabName);
			}
		}, observerOptions);
		observerRef.current = observer;

		tabNames.forEach(tabName => {
			const element = document.getElementById(
				`${tabName}-scrollable-section`,
			);
			if (element) {
				observer.observe(element);
			}
		});

		return () => {
			observer.disconnect();
		};
	}, [onSectionViewed, tabNames]);

	const reconnectObserver = useCallback(
		(timeout: number = OBSERVER_TIMEOUT_DURATION) => {
			observerResetTimeoutId.current = setTimeout(() => {
				tabNames.forEach(tabName => {
					const element = document.getElementById(
						`${tabName}-scrollable-section`,
					);
					if (element) {
						observerRef.current?.observe?.(element);
					}
				});
				window.removeEventListener('scroll', reconnectObserverOnScroll);
			}, timeout);
		},
		// eslint-disable-next-line react-hooks/exhaustive-deps
		[tabNames],
	);

	const reconnectObserverOnScroll = useCallback(() => {
		reconnectObserver(0);
	}, [reconnectObserver]);

	useEffect(() => {
		const ageSuitabilitySection =
			document.getElementById('age-suitability');
		const disconnectObserverOnJump = () => {
			observerRef.current?.disconnect();
			setTimeout(() => {
				window.addEventListener('scroll', reconnectObserverOnScroll);
			}, 1000);
		};
		if (ageSuitabilitySection) {
			ageSuitabilitySection.addEventListener(
				'click',
				disconnectObserverOnJump,
			);
		}

		return () => {
			ageSuitabilitySection?.removeEventListener(
				'click',
				disconnectObserverOnJump,
			);
		};
	}, [reconnectObserverOnScroll]);

	const onTabNameClicked = (tabName: string, index: number) => {
		onClickCallback?.(tabName, index);
		if (observerResetTimeoutId.current) {
			clearTimeout(observerResetTimeoutId.current);
		}

		const selectedTabChild = document.getElementById(
			`${tabName}-scrollable-section`,
		);

		if (!selectedTabChild) return;

		if (observerRef.current) {
			observerRef.current.disconnect();
		}
		setActiveTabName(tabName);
		const topScrollPos = tabNames.indexOf(tabName) === 0 ? 50 : 92;
		window.scrollTo({
			top:
				(selectedTabChild?.getBoundingClientRect().top ?? 0) +
				window.scrollY -
				(isMobile ? 62 + 16 + 33 + 24 : topScrollPos),
			/**
			 * The values being added are:
			 * header height + header bottom margin + tabs height + tabs bottom margin
			 */
			behavior: 'smooth',
		});
		reconnectObserver();
	};

	useEffect(() => {
		const tabElement = document.getElementById(`${activeTabName}-tab-name`);
		const wrapper = document.getElementById('tab-names-wrapper');
		const activeTabUnderline = document.getElementById(
			'active-tab-underline',
		);

		if (tabElement) {
			activeTabUnderline?.style.setProperty(
				'width',
				`${tabElement.offsetWidth}px`,
			);
			activeTabUnderline?.style.setProperty(
				'left',
				`${tabElement.offsetLeft}px`,
			);

			if (activeTabName === tabNames[0]) {
				wrapper?.scrollBy({
					left: -wrapper?.scrollWidth,
					behavior: 'smooth',
				});
			} else if (activeTabName === tabNames[tabNames?.length - 1]) {
				wrapper?.scrollBy({
					left: wrapper?.scrollWidth,
					behavior: 'smooth',
				});
			}
		}
	}, [activeTabName, tabNames]);

	return (
		<ScrollableTabsWrapper>
			<Conditional if={!isSelectPageExperimentalFlow?.desktop}>
				<TabNamesWrapper id={`tab-names-wrapper ${id}`}>
					<TabNamesContent>
						{tabNames.map((tabName, index) => (
							<TabName
								$isActive={tabName === activeTabName}
								key={tabName}
								onClick={() => onTabNameClicked(tabName, index)}
								id={`${tabName}-tab-name`}
								className='tab-name'
							>
								{capitalize(tabName)}
							</TabName>
						))}
						<ActiveTabNameUnderline id='active-tab-underline' />
					</TabNamesContent>
				</TabNamesWrapper>
			</Conditional>
			<ScrollableTabsContentWrapper>
				{tabs
					?.filter(({ content }) => Boolean(content))
					.map?.(({ content }, index) => (
						<ChildWrapper
							id={`${tabNames[index]}-scrollable-section`}
							key={index}
						>
							<LSpan
								className={css({
									maxWidth: '100%',
								})}
							>
								{content}
							</LSpan>
						</ChildWrapper>
					))}
			</ScrollableTabsContentWrapper>
		</ScrollableTabsWrapper>
	);
};

export default ScrollableTabs;
