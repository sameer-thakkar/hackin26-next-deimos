import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { getSectionContainerId } from 'Utils/cityUtils';
import { debounce } from 'Utils/gen';

import type { TSectionTabInfo, TSectionTabsCarouselProps } from './types';

export const useSectionsTabCarousel = ({
	sectionTabInfos = [],
	topOffset = 0,
	onOverrideLazyload,
	resetAtTop,
	onSectionTabClick: onSectionTabClickFromProps,
	isMobile = false,
	intersectionObserverOptions = {},
}: TSectionTabsCarouselProps) => {
	const sectionObserver = useRef<IntersectionObserver | null>(null);
	const stickyObserver = useRef<IntersectionObserver | null>(null);
	const scrollEventRef = useRef<NodeJS.Timeout | null>(null);
	const sectionsTabCarouselContainerRef = useRef<HTMLDivElement | null>(null);
	const stickySentinelRef = useRef<HTMLDivElement | null>(null);
	const isAutoScrolled = useRef(false);
	const resetAtTopRef = useRef(resetAtTop);
	resetAtTopRef.current = resetAtTop;

	const [activeSectionId, setActiveSectionId] = useState<string | null>(null);
	const [isSticking, setIsSticking] = useState(false);

	const debouncedSetActiveSectionId = useMemo(
		() =>
			debounce((id: string) => setActiveSectionId(id), 150) as ((
				id: string,
			) => void) & { cancel: () => void },
		[],
	);

	const handleSectionIntersection: IntersectionObserverCallback = useCallback(
		entries => {
			const firstSection = sectionTabInfos.find(({ lazyContainerId }) =>
				entries.some(
					({ isIntersecting, target }) =>
						target.id === lazyContainerId && isIntersecting,
				),
			);

			if (firstSection && !isAutoScrolled.current) {
				entries.forEach(({ isIntersecting, target }) => {
					if (
						activeSectionId !== target.id &&
						isIntersecting &&
						firstSection.lazyContainerId === target.id
					) {
						debouncedSetActiveSectionId(target.id);
					}
				});
			}
		},
		[activeSectionId, sectionTabInfos, debouncedSetActiveSectionId],
	);

	// Scroll listener only for reset-at-top behaviour — no DOM reads
	const handleScroll = useCallback(() => {
		if (scrollEventRef.current) {
			clearTimeout(scrollEventRef.current);
		}

		scrollEventRef.current = setTimeout(() => {
			isAutoScrolled.current = false;
		}, 100);

		if (resetAtTopRef.current && !window.scrollY) setActiveSectionId(null);
	}, []);

	const registerScrollObserver = useCallback(() => {
		sectionObserver.current = new IntersectionObserver(
			handleSectionIntersection,
			{
				root: null,
				rootMargin: `-${topOffset}px 0px -65% 0px`,
				threshold: isMobile ? 0.3 : 0,
				...(isMobile ? intersectionObserverOptions : {}),
			},
		);

		sectionTabInfos.forEach(sectionInfo => {
			const { lazyContainerId } = sectionInfo;
			const element = document.getElementById(lazyContainerId);

			if (element) {
				sectionObserver.current?.observe(element);
			}
		});
	}, [
		sectionTabInfos,
		topOffset,
		isMobile,
		intersectionObserverOptions,
		handleSectionIntersection,
	]);

	// IntersectionObserver on a sentinel element to detect sticky state
	// without reading getBoundingClientRect on every scroll event
	const registerStickyObserver = useCallback(() => {
		stickyObserver.current = new IntersectionObserver(
			([entry]) => {
				setIsSticking(!entry.isIntersecting);
			},
			{
				root: null,
				// When sentinel (placed just above the carousel) exits viewport top,
				// the carousel has become sticky
				rootMargin: `${-(topOffset as number)}px 0px 0px 0px`,
				threshold: 0,
			},
		);

		if (stickySentinelRef.current) {
			stickyObserver.current.observe(stickySentinelRef.current);
		}
	}, [topOffset]);

	const scrollToTabByLazyContainerId = (
		id: string,
		smooth: boolean = true,
	) => {
		const container = sectionTabInfos.find(
			({ lazyContainerId }) => lazyContainerId === id,
		);
		if (container) {
			const { type, title } = container;
			const tabId = getSectionContainerId({
				type,
				title,
				suffix: '_tabs',
			});
			const element = document.getElementById(tabId);
			if (element) {
				sectionsTabCarouselContainerRef.current?.scrollTo({
					top: 0,
					left: element.offsetLeft - 20,
					behavior: smooth ? 'smooth' : 'auto',
				});
			}
		}
	};

	useEffect(() => {
		registerScrollObserver();

		return () => {
			sectionObserver.current?.disconnect();
		};
	}, [sectionTabInfos, registerScrollObserver]);

	// Sticky detection via IO sentinel (works for both mobile and desktop)
	// Scroll listener retained only for the cheap reset-at-top check
	useEffect(() => {
		registerStickyObserver();
		window.addEventListener('scroll', handleScroll, { passive: true });

		return () => {
			stickyObserver.current?.disconnect();
			window.removeEventListener('scroll', handleScroll);
			debouncedSetActiveSectionId.cancel();
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [isMobile]);

	useEffect(() => {
		if (isMobile && activeSectionId && !isAutoScrolled.current) {
			scrollToTabByLazyContainerId(activeSectionId);
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [activeSectionId, isMobile]);

	const onSectionTabClick = async (
		sectionTabInfo: TSectionTabInfo,
		index: number,
	) => {
		const { lazyContainerId } = sectionTabInfo;
		if (onOverrideLazyload) await onOverrideLazyload();
		const target = document.getElementById(lazyContainerId);
		if (target) {
			const rect = target.getBoundingClientRect();
			const scrollPosition = isMobile
				? target.offsetTop - topOffset
				: window.scrollY + rect.top - topOffset;
			isAutoScrolled.current = true;
			window.scrollTo({
				top: scrollPosition,
				left: isMobile ? 0 : undefined,
				behavior: 'smooth',
			});
			setActiveSectionId(target.id);
			if (isMobile) {
				scrollToTabByLazyContainerId(target.id);
			}
		}

		onSectionTabClickFromProps?.({ sectionTabInfo, index });
	};

	return {
		sectionsTabCarouselContainerRef,
		stickySentinelRef,
		activeSectionId,
		isSticking,
		onSectionTabClick,
	};
};
