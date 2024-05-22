import {
	forwardRef,
	useCallback,
	useEffect,
	useImperativeHandle,
	useRef,
	useState,
} from 'react';
import styled from 'styled-components';

import { trackEvent } from 'Utils/analytics';

import { SELECT_PAGE } from 'Constants/analytics';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';

const TabContainer = styled.div<{ $isSticky: boolean }>`
	display: flex;
	padding: 0.625rem 1.25rem 0.5rem;
	flex-direction: column;
	align-items: flex-start;
	gap: 0.625rem;
	position: sticky;
	top: 3.5rem;
	z-index: 2;
	background: ${colors.WHITE};
	box-shadow: ${({ $isSticky }) =>
		$isSticky ? '0px 2px 12px 0px rgba(0, 0, 0, 0.05);' : 'none;'};
`;

const TabWrapper = styled.div`
	border-radius: 0.5rem;
	background: ${colors.GREY.F0};
	width: 100%;
	display: flex;
	padding: 0.125rem;
	justify-content: center;
	align-items: center;
	position: relative;
	button {
		display: flex;
		padding: 0.5rem 0;
		align-items: center;
		width: 100%;
		align-self: stretch;
		border: none;
		outline: none;
		background: transparent;
		justify-content: center;
		z-index: 2;
		cursor: pointer;
		span {
			height: 1.125rem;
			font-family: ${fonts.HALYARD.TEXT};
			flex-grow: 1;
			overflow: hidden;
			text-align: center;
			text-overflow: ellipsis;
			whitespace: nowrap;
			font-size: 0.75rem;
			font-style: normal;
			font-weight: 500;
			line-height: 1rem; /* 133.333% */
		}
	}
`;

const HighlightWrapper = styled.div`
	position: absolute;
	left: 0.125rem;
	height: calc(calc(100%) - 0.25rem);
	width: calc(calc(50%) - 0.125rem);
	border-radius: 0.375rem;
	transition: all 450ms cubic-bezier(0.7, -0.2, 0.3, 1.2);
	border-radius: 0.375rem;
	border: 0.0313rem solid ${colors.GREY.F8};
	background: ${colors.WHITE};
	box-shadow: 0 0.125rem 0.5rem 0 rgba(0, 0, 0, 0.1),
		0 0 0.0625rem 0 rgba(0, 0, 0, 0.1);
`;

const TabContentWrapper = styled.div`
	display: flex;
	align-items: flex-start;
	margin-bottom: 2.5rem;
	overflow: hidden;
	.tab-child {
		transition: transform 450ms cubic-bezier(0.7, -0.2, 0.3, 1);
	}
`;

type TabInfo = {
	title: string;
};

type SelectTabProps = {
	tabInfo: TabInfo[];
	children: React.ReactNode;
	onTabChange: (title: string) => void;
	isOverlayed: boolean;
	getNonLocalisedTabState: (tabState: string) => any;
};

const TabButton = ({
	title,
	index,
	onClick,
}: {
	title: string;
	index: number;
	onClick: () => void;
}) => {
	return (
		<button onClick={onClick} key={title + index}>
			<span>{title}</span>
		</button>
	);
};

export const SelectTab = forwardRef(
	(
		{
			tabInfo,
			children,
			onTabChange,
			isOverlayed,
			getNonLocalisedTabState,
		}: SelectTabProps,
		ref,
	) => {
		const [active, setActive] = useState(0);

		const [visited, setVisited] = useState({
			[tabInfo[0].title]: false,
			[tabInfo[1].title]: false,
		}) as any;

		const highlightRef = useRef<HTMLDivElement>(null);
		const contentRef = useRef<HTMLDivElement>(null);

		const jumpToTab = useCallback(
			(index: number) => {
				if (!visited[tabInfo[index].title]) {
					trackEvent({
						eventName: SELECT_PAGE.TAB_SWITCH,
						'Tab State': getNonLocalisedTabState(
							tabInfo[index].title,
						),
					});
					setVisited((prevState: any) => ({
						...prevState,
						[tabInfo[index].title]: true,
					}));
				}
				setActive(index);
			},
			[tabInfo, visited],
		);

		useImperativeHandle(ref, () => ({
			jumpToTab,
		}));

		const handleResize = useCallback((entries: any) => {
			for (const entry of entries) {
				const newHeight = entry.target.clientHeight;
				contentRef.current!.style.height = `${newHeight}px`;
			}
		}, []);

		useEffect(() => {
			const targetElement = contentRef.current!.children[active];
			if (targetElement) {
				const resizeObserver = new ResizeObserver(handleResize);
				resizeObserver.observe(targetElement);
				return () => {
					resizeObserver.disconnect();
				};
			}
		}, [active, handleResize]);

		useEffect(() => {
			if (highlightRef.current && contentRef.current) {
				if (isOverlayed) {
					disableTransform();
				} else {
					enableTransform();
				}
			}
		}, [active, highlightRef, tabInfo, isOverlayed]);

		useEffect(() => {
			onTabChange(tabInfo[active].title);
		}, [active, onTabChange, tabInfo]);

		const disableTransform = () => {
			contentRef.current!.style.transform = 'none';
			const children = contentRef.current!.children;
			for (let i = 0; i < children.length; i++) {
				const child = children[i] as HTMLElement;
				child.style.transform = 'none';
			}
		};

		const enableTransform = () => {
			const percent = (active / tabInfo.length) * 100;
			highlightRef.current!.style.left = percent
				? `${percent}%`
				: '0.2rem';

			const translateXValue = 2 * (percent * -1);
			const children = contentRef.current!.children;

			for (let i = 0; i < children.length; i++) {
				const child = children[i] as HTMLElement;
				child.style.transform = `translateX(${translateXValue}%)`;
			}
		};

		const [isSticky, setIsSticky] = useState(false);

		const tabContainerRef = useRef<HTMLDivElement>(null);

		useEffect(() => {
			if (!tabContainerRef.current) return;

			function checkStickyProperties() {
				if (!tabContainerRef.current) return;
				const stickyElement = tabContainerRef.current;
				const boundingClientRect =
					stickyElement.getBoundingClientRect();

				if (boundingClientRect.top <= 56) {
					if (!isSticky) setIsSticky(true);
				} else {
					setIsSticky(false);
				}
			}

			window.addEventListener('scroll', checkStickyProperties);
		}, [tabContainerRef]);

		return (
			<div>
				<TabContainer $isSticky={isSticky} ref={tabContainerRef}>
					<TabWrapper>
						<HighlightWrapper ref={highlightRef} />
						{tabInfo.map((item, index) => (
							<TabButton
								key={item.title + index}
								title={item.title}
								index={index}
								onClick={() => {
									if (!visited[tabInfo[index].title]) {
										trackEvent({
											eventName: SELECT_PAGE.TAB_SWITCH,
											'Tab State':
												getNonLocalisedTabState(
													tabInfo[index].title,
												),
										});
										setVisited((prevState: any) => ({
											...prevState,
											[tabInfo[index].title]: true,
										}));
									}

									setActive(index);
								}}
							/>
						))}
					</TabWrapper>
				</TabContainer>
				<TabContentWrapper ref={contentRef}>
					{children}
				</TabContentWrapper>
			</div>
		);
	},
);

SelectTab.displayName = 'SelectTab';
