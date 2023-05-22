import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';

import DropDown from 'Components/common/breadCrumb/components/dropdown';
import Conditional from 'Components/common/conditional';
import RenderOneOf from 'Components/common/renderOneOf';

import { ChevronRight } from 'Assets/svg/productCard';

import {
	IBreadCrumbProps,
	IDropdownPosition,
	IInnerTextOrLinkProps,
} from './interface';
import {
	StyledBreadCrumb,
	StyledBreadCrumbText,
	StyledBreadCrumbWrapper,
} from './style';

const InnerTextOrLink = ({
	index,
	onBreadcrumbClick,
	linkUrl,
	size,
	chevronLimit,
	text,
	linkTitle,
	underline,
}: IInnerTextOrLinkProps) => {
	return (
		<StyledBreadCrumb
			className='link-wrapper'
			key={index}
			onClick={() => onBreadcrumbClick(index)}
			onTouchStart={() => onBreadcrumbClick(index)}
		>
			<RenderOneOf positionalConditions={[!linkUrl, linkUrl]} noDefault>
				<StyledBreadCrumbText
					className={`${index === size - 1 ? 'fade-text' : ''}`}
					title={linkTitle}
					$underline={underline}
				>
					{text}
				</StyledBreadCrumbText>
				<Link href={linkUrl!} passHref>
					<StyledBreadCrumbText
						as={'a'}
						className={`block breadcrumb-link`}
						title={linkTitle}
						$underline={underline}
					>
						{text}
					</StyledBreadCrumbText>
				</Link>
			</RenderOneOf>
			<Conditional if={index < chevronLimit}>
				<ChevronRight className={'breadcrumb-icon'} />
			</Conditional>
		</StyledBreadCrumb>
	);
};

const BreadCrumb = ({
	linkTexts,
	linkUrls,
	linkTitles,
	linkTypes,
	trackNavigationBreadcrumbsClick,
	isProductPage,
	isMobile,
}: IBreadCrumbProps) => {
	const [isDropdownVisible, setIsDropdownVisible] = useState(false);
	const ref = useRef<HTMLDivElement | null>(null);

	const ellipsisRef = useRef<HTMLDivElement | null>(null);
	const [dropdownPosition, setDropdownPosition] =
		useState<IDropdownPosition>();

	const size = Math.min(linkTexts.length, linkUrls.length);

	useEffect(() => {
		const onWindowSizeChange = () => {
			if (!ellipsisRef || !ellipsisRef.current || !ref || !ref.current)
				return;
			const { height, bottom } = ref.current.getBoundingClientRect();
			const { right } = ellipsisRef.current.getBoundingClientRect();
			const posX = right;
			const posY = isMobile
				? ref.current.offsetTop + height + 60
				: bottom;
			setDropdownPosition({ posX, posY });
		};
		onWindowSizeChange();
		window.addEventListener('resize', onWindowSizeChange);
	}, []);

	const onBreadcrumbClick = (index: number) => {
		if (linkTypes?.[index])
			trackNavigationBreadcrumbsClick?.(linkTypes[index]);
	};

	const showMoreLinks = () => {
		setIsDropdownVisible(true);
	};

	const hideMoreLinks = () => {
		setIsDropdownVisible(false);
	};

	return (
		<StyledBreadCrumbWrapper
			className='notranslate'
			$isProductPage={isProductPage}
			onMouseLeave={hideMoreLinks}
			ref={ref}
		>
			{linkTexts.slice(0, Math.min(2, size)).map((text, index) => {
				const linkUrl = linkUrls[index];
				const linkTitle = linkTitles ? linkTitles[index] : '';

				const underline = index === size - 1;

				return (
					<InnerTextOrLink
						index={index}
						onBreadcrumbClick={onBreadcrumbClick}
						linkTitle={linkTitle}
						text={text}
						size={size}
						linkUrl={linkUrl}
						chevronLimit={size - 1}
						underline={underline}
					/>
				);
			})}
			<Conditional if={size > 5}>
				<StyledBreadCrumb
					className='link-wrapper'
					onClick={showMoreLinks}
					onMouseEnter={showMoreLinks}
					onMouseLeave={hideMoreLinks}
					onTouchStart={showMoreLinks}
				>
					<StyledBreadCrumbText
						className='breadcrumb-ellipsis'
						title='More crumbs'
						ref={ellipsisRef}
					>
						...
						<Conditional if={isDropdownVisible}>
							<DropDown
								linkTexts={linkTexts}
								linkUrls={linkUrls}
								linkTitles={linkTitles}
								showMoreLinks={showMoreLinks}
								size={size}
								posX={dropdownPosition?.posX}
								posY={dropdownPosition?.posY}
							/>
						</Conditional>
					</StyledBreadCrumbText>
					<ChevronRight className={'breadcrumb-icon'} />
				</StyledBreadCrumb>
			</Conditional>
			<Conditional if={size > 2}>
				{linkTexts
					.slice(Math.max(2, size - 3), size)
					.map((text, index) => {
						const currentIndex = size > 5 ? index + 3 : index + 2;
						const linkUrl = linkUrls[currentIndex];
						const linkTitle = linkTitles
							? linkTitles[currentIndex]
							: '';
						const underline = currentIndex === size - 1;

						return (
							<InnerTextOrLink
								index={currentIndex}
								onBreadcrumbClick={onBreadcrumbClick}
								linkTitle={linkTitle}
								text={text}
								size={size}
								linkUrl={linkUrl}
								chevronLimit={Math.min(size - 1, 5)}
								underline={underline}
							/>
						);
					})}
			</Conditional>
		</StyledBreadCrumbWrapper>
	);
};

export default BreadCrumb;
