import React, { useEffect, useRef } from 'react';
import { AnimationItem } from 'lottie-web';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import { useScrollIntoView } from 'Hooks/useScrollIntoView';

import { WHY_HEADOUT_LIST_DATA } from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const StyledContainer = styled.section`
	min-height: 13.2rem;
	display: flex;
	flex-direction: row;
	justify-content: flex-start;
	align-items: baseline;
	gap: 2.4rem;
	overflow-x: auto;
	scrollbar-width: none;

	&::-webkit-scrollbar {
		display: none;
	}
	padding: 3.2rem 2.4rem 4.2rem;

	@media (min-width: 768px) {
		min-height: 15rem;
		width: 100%;
		max-width: 120rem;
		margin: 0 auto;
		overflow-x: initial;
		padding: initial;
	}
`;

const StyledSectionItem = styled.div`
	display: flex;
	flex-direction: column;
	justify-content: flex-start;
	align-items: flex-start;
	min-width: 20.8rem;
	position: relative;
	overflow: visible;

	@media (min-width: 768px) {
		width: 28.2rem;
	}
`;
const StyledLogo = styled.div<{ $color: string }>`
	width: 3.6rem;
	height: 3.6rem;
	font-size: 1.8rem;
	border-radius: 50%;
	display: flex;
	align-items: center;
	justify-content: center;
	text-align: center;
	margin-bottom: 1.2rem;
	z-index: 1;

	@media (min-width: 768px) {
		width: 4.2rem;
		height: 4.2rem;
		font-size: 2.4rem;
		margin-bottom: 1.6rem;
	}
`;
const StyledTitle = styled.h3`
	${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_LARGE)}
	color: ${colors.GREY_DS.G2};
	margin-bottom: 0.4rem;
	z-index: 1;
	@media (min-width: 768px) {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)}
	}
`;
const StyledText = styled.p`
	${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)}
	z-index: 1;

	@media (min-width: 768px) {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)}
	}
	color: ${colors.GREY_DS.G4};
`;
const StyledBgBlob = styled.div<{ $color: String }>`
	position: absolute;
	left: 0;
	top: 0;
	right: 0;
	bottom: 0;
	filter: blur(40px);
	opacity: 0.2;

	background: ${({ $color }) => `
		radial-gradient(
			8rem 8rem at 35% 35%,
			${$color} 0%,
			${$color} 50%,
			rgba(255, 255, 255, 0) 50%
		),
		radial-gradient(
			8rem 8rem at 20% 60%,
			${$color} 0%,
			${$color} 50%,
			rgba(255, 255, 255, 0) 50%
		)`};
`;
const rootMargin = '0px 0px -50% 0px';
const WhyHeadoutSection = () => {
	const lottieWebAnimations = useRef([] as AnimationItem[]);
	const toggleAllAnimations = (stop = false) => {
		lottieWebAnimations.current?.forEach(anim => {
			if (stop) anim.stop();
			else anim.play();
		});
	};
	const lottieContainerRef = useScrollIntoView(
		([entry]) => {
			if (entry.isIntersecting) {
				toggleAllAnimations();
			} else {
				toggleAllAnimations(true);
			}
		},
		{
			threshold: 1,
			rootMargin,
		},
	);

	useEffect(() => {
		if (!lottieContainerRef.current) return;
		const containerEle = lottieContainerRef.current;
		import('lottie-web').then(lottieWebInstance => {
			for (let i = 0; i < (containerEle as any).children.length; i++) {
				const animation = lottieWebInstance.default.loadAnimation({
					autoplay: false,
					loop: true,
					path: WHY_HEADOUT_LIST_DATA[i].url,
					container: (containerEle as any).children[i].firstChild,
				});
				lottieWebAnimations.current.push(animation);
			}
		});
	}, []);
	const playAnimation = (index: any) => () =>
		(lottieWebAnimations.current[index] as any)?.play();
	const stopAnimation = (index: any) => () =>
		(lottieWebAnimations.current[index] as any)?.stop();

	return (
		<StyledContainer ref={lottieContainerRef}>
			<StyledSectionItem
				onMouseOver={playAnimation(0)}
				onMouseLeave={stopAnimation(0)}
				onTouchStart={playAnimation(0)}
			>
				<StyledLogo $color={WHY_HEADOUT_LIST_DATA[0].color} />
				<StyledTitle className={'block'}>
					{strings.LESS_IS_MORE_TITLE}
				</StyledTitle>
				<StyledText className={'block'}>
					{strings.LESS_IS_MORE_TEXT}
				</StyledText>
				<StyledBgBlob $color={WHY_HEADOUT_LIST_DATA[0].color} />
			</StyledSectionItem>
			<StyledSectionItem
				onMouseOver={playAnimation(1)}
				onMouseLeave={stopAnimation(1)}
				onTouchStart={playAnimation(1)}
			>
				<StyledLogo $color={WHY_HEADOUT_LIST_DATA[1].color} />
				<StyledTitle className={'block'}>
					{strings.GREED_IS_GOOD_TITLE}
				</StyledTitle>
				<StyledText className={'block'}>
					{strings.GREED_IS_GOOD_TEXT}
				</StyledText>
				<StyledBgBlob $color={WHY_HEADOUT_LIST_DATA[1].color} />
			</StyledSectionItem>
			<StyledSectionItem
				onMouseOver={playAnimation(2)}
				onMouseLeave={stopAnimation(2)}
				onTouchStart={playAnimation(2)}
			>
				<StyledLogo $color={WHY_HEADOUT_LIST_DATA[2].color} />
				<StyledTitle className={'block'}>
					{strings.WE_DONT_JUDGE_TITLE}
				</StyledTitle>
				<StyledText className={'block'}>
					{strings.WE_DONT_JUDGE_TEXT}
				</StyledText>
				<StyledBgBlob $color={WHY_HEADOUT_LIST_DATA[2].color} />
			</StyledSectionItem>
			<StyledSectionItem
				onMouseOver={playAnimation(3)}
				onMouseLeave={stopAnimation(3)}
				onTouchStart={playAnimation(3)}
			>
				<StyledLogo $color={WHY_HEADOUT_LIST_DATA[3].color} />
				<StyledTitle className={'block'}>
					{strings.NO_PAIN_ONLY_GAIN_TITLE}
				</StyledTitle>
				<StyledText className={'block'}>
					{strings.NO_PAIN_ONLY_GAIN_TEXT}
				</StyledText>
				<StyledBgBlob $color={WHY_HEADOUT_LIST_DATA[3].color} />
			</StyledSectionItem>
		</StyledContainer>
	);
};

export default React.memo(WhyHeadoutSection);
