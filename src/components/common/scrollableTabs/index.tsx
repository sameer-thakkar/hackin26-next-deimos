import React, { useEffect, useRef, useState } from 'react';

import {
	ActiveTabNameUnderline,
	ChildWrapper,
	ScrollableTabsContentWrapper,
	ScrollableTabsWrapper,
	TabName,
	TabNames,
	TabNamesWrapper,
} from 'Components/common/scrollableTabs/style';

import LSpan from '../localizedTags/localizedSpan';

export type TScrollableTabsProps = {
	tabNames: string[];
	children: (JSX.Element | null)[];
	isMobile: boolean;
	onClickCallback?: (tabName: string, index: number) => void;
	onSectionViewed?: (tabName: string) => void;
};

const ScrollableTabs = ({
	tabNames,
	children,
	isMobile,
	onClickCallback,
	onSectionViewed,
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
	}, [tabNames.length]);

	const reconnectObserverOnScroll = () => {
		reconnectObserver(0);
	};

	const reconnectObserver = (timeout: number = 1500) => {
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
	};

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
	}, []);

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
		window.scrollTo({
			top:
				(selectedTabChild?.getBoundingClientRect().top ?? 0) +
				window.scrollY -
				(isMobile ? 62 + 16 + 33 + 24 : 68 + 24 + 37 + 28),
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
	}, [activeTabName]);

	return (
		<ScrollableTabsWrapper>
			<TabNamesWrapper id='tab-names-wrapper'>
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
			</TabNamesWrapper>
			<ScrollableTabsContentWrapper>
				{children
					?.filter(child => Boolean(child))
					.map?.((child, index) => {
						return (
							<ChildWrapper
								id={`${tabNames[index]}-scrollable-section`}
								key={index}
							>
								<LSpan>{child}</LSpan>
							</ChildWrapper>
						);
					})}
			</ScrollableTabsContentWrapper>
		</ScrollableTabsWrapper>
	);
};

export default ScrollableTabs;
