import { cloneElement, useEffect, useRef, useState } from 'react';

import PlatformUtils from 'Utils/platformUtils';

import {
	StyledTab,
	TabHeaderContainer,
	TabPanelContainer,
	TabsHolder,
	TabSlider,
	TabSliderHolder,
} from './styles';
import type { TTabPanelProps, TTabProps, TTabsProps } from './types';

export const Tabs = ({ selectedTab, children }: TTabsProps) => {
	const isMobile = !PlatformUtils.isDesktop();
	const [sliderWidth, setSliderWidth] = useState(100);
	const [sliderXPos, setSliderXPos] = useState(0);
	const scrollerRef = useRef<HTMLDivElement | null>(null);
	const tabsHolderRef = useRef<HTMLDivElement | null>(null);

	useEffect(() => {
		if (!tabsHolderRef.current) return;
		const activeTab = tabsHolderRef.current.querySelector('.active');
		if (activeTab === null) return;

		let activeTabRect = activeTab.getBoundingClientRect();
		let parentRect = tabsHolderRef.current.getBoundingClientRect();
		let x = activeTabRect.left - parentRect.left;
		setSliderXPos(x ?? 0);
		requestAnimationFrame(() => {
			scrollerRef.current?.scrollTo({
				left: x,
				behavior: 'smooth',
			});
		});
		setSliderWidth(activeTabRect.width ?? 100);
	}, [selectedTab, tabsHolderRef]);

	const tabs = children.map(child => {
		return cloneElement(child, {
			className: `${isMobile ? 'mobile-tab ' : ''} ${
				child.props.value === selectedTab ? 'active ' : ''
			}`,
			key: child.props.value,
			active: child.props.value === selectedTab,
		});
	});
	if (isMobile) {
		tabs.push(<div className='spacer'></div>);
	}

	return (
		<TabHeaderContainer ref={scrollerRef} className='tabs-header-container'>
			<TabsHolder ref={tabsHolderRef}>{tabs}</TabsHolder>
			<TabSliderHolder>
				<TabSlider width={sliderWidth} x={sliderXPos} />
			</TabSliderHolder>
		</TabHeaderContainer>
	);
};

export const TabPanel = ({ children, active, className }: TTabPanelProps) => {
	return (
		<TabPanelContainer
			hidden={!active}
			active={active}
			className={className}
		>
			{cloneElement(children, { isActive: active })}
		</TabPanelContainer>
	);
};

export const Tab = ({ children, onClick, className }: TTabProps) => {
	return (
		<StyledTab role='tab' onClick={onClick} className={className}>
			{children}
		</StyledTab>
	);
};
