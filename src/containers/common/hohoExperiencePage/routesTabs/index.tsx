import type { Dispatch, SetStateAction } from 'react';
import { useEffect, useRef, useState } from 'react';

import { css } from '@headout/pixie/css';

import Conditional from 'Components/common/conditional';

import { trackEvent } from 'Utils/analytics';
import { debounce } from 'Utils/gen';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';

import { Panel, Tab, TabControl, TabsWrapper } from './styles';

interface TabProps {
	tabs: Array<{ header: any; body: any; id: string | number }>;
	setActiveIndex: Dispatch<SetStateAction<number>>;
	defaultActiveIndex?: number;
	showHoHoExperimentV2?: boolean;
}

const SWIPE_THRESHOLD = 50;

const RouteTabs = ({
	tabs,
	defaultActiveIndex = 0,
	setActiveIndex,
	showHoHoExperimentV2,
}: TabProps) => {
	const swipeRef = useRef({
		touchStartX: 0,
		touchEndX: 0,
		touchStartY: 0,
		touchEndY: 0,
		eventAttached: false,
		activeTab: defaultActiveIndex,
	});
	const activeRef = useRef<null | HTMLDivElement>(null);
	const containerRef = useRef<null | HTMLDivElement>(null);

	const [activeTab, setTab] = useState(defaultActiveIndex);

	useEffect(() => {
		swipeRef.current.activeTab = activeTab;
	}, [activeTab]);

	useEffect(() => {
		const onSwipeStart = debounce((e: any) => {
			swipeRef.current.touchStartX = e.changedTouches[0].screenX;
			swipeRef.current.touchStartY = e.changedTouches[0].screenY;
		}, 250);

		const onSwipeEnd = debounce((e: any) => {
			swipeRef.current.touchEndX = e.changedTouches[0].screenX;
			swipeRef.current.touchEndY = e.changedTouches[0].screenY;

			const {
				touchEndX,
				touchStartX,
				activeTab,
				touchStartY,
				touchEndY,
			} = swipeRef.current;
			const horizontalDelta = touchStartX - touchEndX;
			const verticalDelta = touchStartY - touchEndY;
			if (
				Math.abs(horizontalDelta) > SWIPE_THRESHOLD &&
				Math.abs(verticalDelta) < SWIPE_THRESHOLD
			) {
				const isSwipeLeft = horizontalDelta > 0;
				const len = tabs.length;
				if (!isSwipeLeft) {
					const newTabIndex = (activeTab - 1) % len;
					setTab(newTabIndex < 0 ? len - 1 : newTabIndex);
				} else setTab((activeTab + 1) % len);
			}
			if (activeRef?.current && containerRef?.current) {
				containerRef.current.scrollLeft =
					activeRef.current.offsetLeft / 2;
			}
		}, 250);

		containerRef.current?.addEventListener('touchstart', onSwipeStart);
		containerRef.current?.addEventListener('touchend', onSwipeEnd);

		return () => {
			containerRef.current?.removeEventListener(
				'touchstart',
				onSwipeStart,
			);
			containerRef.current?.removeEventListener('touchEnd', onSwipeEnd);
		};
	}, []);
	return (
		<TabsWrapper $showHoHoExperimentV2={showHoHoExperimentV2}>
			<Conditional if={tabs.length > 1}>
				<TabControl ref={containerRef}>
					{tabs.map((tab, index) => {
						const itemProps =
							activeTab === index ? { ref: activeRef } : {};
						return (
							<>
								<Tab
									{...itemProps}
									active={index === activeTab}
									key={`tab${index + 1}`}
									onClick={() => {
										setActiveIndex(index);
										setTab(index);
										trackEvent({
											eventName:
												ANALYTICS_EVENTS.ITINERARY
													.ITINERARY_VARIANT_CLICKED,
											[ANALYTICS_PROPERTIES.ITINERARY_ID]:
												tab.id,
											[ANALYTICS_PROPERTIES.ITINERARY_NAME]:
												tab.header,
											[ANALYTICS_PROPERTIES.RANKING]:
												index + 1,
										});
									}}
								>
									{tab.header}
								</Tab>
							</>
						);
					})}
				</TabControl>
			</Conditional>
			<Conditional if={tabs.length == 1}>
				{tabs.map(tab => {
					return (
						<>
							<div
								className={css({
									textStyle: 'Semantics/Heading/Regular',
									color: 'semantic.text.grey.2',
									marginLeft: 'space.16',
									fontWeight: 'font.weight.500',
								})}
							>
								{tab.header}
							</div>
						</>
					);
				})}
			</Conditional>
			<div>
				{tabs.map((tab, index) => (
					<Panel
						active={index === activeTab}
						$showHoHoExperimentV2={showHoHoExperimentV2}
						key={tab.header}
					>
						{tab.body}
					</Panel>
				))}
			</div>
		</TabsWrapper>
	);
};

export default RouteTabs;
