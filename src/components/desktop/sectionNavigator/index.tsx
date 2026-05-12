import React, {
	useCallback,
	useEffect,
	useMemo,
	useRef,
	useState,
} from 'react';

import { Text } from '@headout/eevee';

import LP from 'Components/common/localizedTags/localizedParagraph';
import DynamicWidthContentCarousel from 'Components/desktop/dynamicWidthContentCarousel';
import type {
	SectionActiveHighlightMeta,
	SectionNavigatorProps,
} from 'Components/desktop/sectionNavigator/interface';
import {
	SectionActiveTabMarker,
	SectionNavigatorListItem,
	SectionNavigatorWrapper,
} from 'Components/desktop/sectionNavigator/styles';

import { trackEvent } from 'Utils/analytics';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';

let isAutoScrolled = false;
const SectionNavigator = ({
	sections,
	topOffset,
	isVisible,
	sectionTabEventConfig,
	onTabSelection,
	resetElementRef,
}: SectionNavigatorProps) => {
	const intl = useIntlAdapter();
	const observerRef = useRef<IntersectionObserver>();
	const resetElementObserverRef = useRef<IntersectionObserver>();
	const [activeTab, setActiveTab] = useState<string | null>(null);
	const [activeTabMarkerMeta, setActiveTabMarkerMeta] =
		useState<SectionActiveHighlightMeta>({ left: '0px', width: '0px' });
	const [isResetElementInView, setIsResetElementInView] = useState(false);
	const scrollEventRef = useRef<NodeJS.Timeout>();
	const sectionTabGap = 24;

	const handleSectionIntersection: IntersectionObserverCallback = useCallback(
		entries => {
			if (isResetElementInView) {
				return;
			}

			const firstSection = sections.find(({ sectionId }) =>
				entries.some(
					({ isIntersecting, target }) =>
						target.id === sectionId && isIntersecting,
				),
			);

			if (firstSection && !isAutoScrolled) {
				entries.forEach(({ isIntersecting, target }) => {
					if (
						activeTab !== target.id &&
						isIntersecting &&
						firstSection.sectionId === target.id
					) {
						setActiveTab(target.id);
					}
				});
			}
		},
		[activeTab, sections, isResetElementInView],
	);

	const handleResetElementIntersection: IntersectionObserverCallback =
		useCallback(entries => {
			setIsResetElementInView(entries[0].isIntersecting);
			if (entries[0].isIntersecting) {
				setActiveTab(null);
			}
		}, []);

	const registerResetElementObserver = useCallback(() => {
		const observerOptions = {
			root: null,
			rootMargin: '0px',
			threshold: 0,
		};

		resetElementObserverRef.current = new IntersectionObserver(
			handleResetElementIntersection,
			observerOptions,
		);

		if (resetElementRef?.current) {
			resetElementObserverRef.current?.observe(resetElementRef.current);
		}
	}, [resetElementRef]);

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
			if (target) {
				observerRef.current?.observe(target);
			}
		});
	}, [sections, topOffset, handleSectionIntersection]);

	const handleTabClick = (sectionId: string) => {
		const target = document.getElementById(sectionId);
		if (target) {
			const rect = target.getBoundingClientRect();
			const scrollPosition = window.scrollY + rect.top - topOffset;
			isAutoScrolled = true;
			setActiveTab(sectionId);
			window.scrollTo({
				top: scrollPosition,
				behavior: 'smooth',
			});
			onTabSelection?.(sectionId);
			trackSectionTabClicked(sectionId);
		}
	};

	const calculateLeftOffset = (
		listItems: HTMLLIElement[],
		activeIndex: number,
	) => {
		return listItems.slice(0, activeIndex).reduce((total, current) => {
			const tabWidth = current.getBoundingClientRect().width;
			return total + tabWidth;
		}, 0);
	};

	const calculateGap = (sectionTabGap: number, activeIndex: number) =>
		sectionTabGap * activeIndex;

	const calculateActiveTabMarkerPosition = (activeTab: string) => {
		const activeIndex = sections.findIndex(
			section => section.sectionId === activeTab,
		);

		if (activeIndex >= 0) {
			const listItems = Array.from(
				document
					.getElementById('section-navigator-list')
					?.querySelectorAll('li') ?? [],
			);

			if (listItems.length) {
				const leftOffset = calculateLeftOffset(listItems, activeIndex);
				const gap = calculateGap(sectionTabGap, activeIndex);
				const activeTabWidth =
					listItems[activeIndex].getBoundingClientRect().width;

				setActiveTabMarkerMeta({
					left: `${leftOffset + gap}px`,
					width: `${activeTabWidth}px`,
				});
			}
		}
	};

	const memoizedCalculateActiveTabMarkerPosition = useMemo(
		() => calculateActiveTabMarkerPosition,
		[sections],
	);

	const handleScroll = () => {
		if (scrollEventRef?.current) {
			clearTimeout(scrollEventRef.current);
		}

		scrollEventRef.current = setTimeout(() => {
			isAutoScrolled = false;
		}, 100);
	};

	const trackSectionTabClicked = (label: string) => {
		const pattern = /\([^)]*\)/g;
		const tab = label.replace(pattern, '').trim();

		trackEvent({
			eventName: sectionTabEventConfig.eventName,
			[ANALYTICS_PROPERTIES.SECTION_NAVIGATION_OPTION_TYPE]: tab,
			...(sectionTabEventConfig.additionalProperties ?? {}),
		});
	};

	useEffect(() => {
		registerIntersectionObserver();

		return () => {
			observerRef.current?.disconnect();
		};
	}, [sections, registerIntersectionObserver]);

	useEffect(() => {
		if (activeTab) {
			memoizedCalculateActiveTabMarkerPosition(activeTab);
		}
	}, [activeTab, memoizedCalculateActiveTabMarkerPosition]);

	useEffect(() => {
		window.addEventListener('scroll', handleScroll);

		return () => {
			window.removeEventListener('scroll', handleScroll);
		};
	}, []);

	useEffect(() => {
		if (resetElementRef?.current) {
			registerResetElementObserver();
		}

		return () => {
			resetElementObserverRef.current?.disconnect();
		};
	}, [registerResetElementObserver, resetElementRef]);

	return (
		<SectionNavigatorWrapper
			$isVisible={isVisible}
			$listGap={sectionTabGap}
		>
			<DynamicWidthContentCarousel
				className='navigator-container'
				innerWrapperClassName='list-wrapper'
				innerWrapperProps={{
					role: 'tablist',
					id: 'section-navigator-list',
				}}
			>
				<SectionActiveTabMarker
					$left={activeTabMarkerMeta.left}
					$width={activeTabMarkerMeta.width}
					$isResetElementInView={isResetElementInView}
				/>
				{sections.map(({ sectionId, label, isNew }) => (
					<SectionNavigatorListItem
						key={sectionId}
						id={`list-item-${sectionId}`}
						$active={activeTab === sectionId}
						onClick={() => handleTabClick(sectionId)}
						role='tabpanel'
					>
						<LP className='list-item-text'>{label}</LP>
						{isNew && (
							<div className='new-tag'>
								<Text
									className='new-tag-text'
									textStyle='ui.label.extraSmall'
									color='core.primary.white'
								>
									{intl.t('CMN_NEW')}
								</Text>
							</div>
						)}
					</SectionNavigatorListItem>
				))}
			</DynamicWidthContentCarousel>
		</SectionNavigatorWrapper>
	);
};

export default SectionNavigator;
