/* eslint-disable import/extensions */
import { useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';

// @ts-expect-error
import { Image } from '@headout/aer';
import { COLORS } from '@headout/fresh-aer';

import {
	CashbackBlockComponentPropTypes,
	CashbackComponentPropTypes,
	CashbackLineComponentPropTypes,
} from 'Components/common/cashbackComponent/interface';
import {
	CashbackBlockAnimationContainer,
	CashbackBlockContentSection,
	CashbackBlockHeading,
	CashbackBlockLabel,
	CashbackBlockSubContent,
	CashbackBlockWrapper,
	CashbackLabel,
	CashbackLineWrapper,
} from 'Components/common/cashbackComponent/styles';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import LoginWrapper from 'Components/common/loginWrapper';
import PriceBreakupItemTooltip from 'Components/common/priceBreakupItemWithTooltip';

import { Info } from 'Assets/commonSvgs';
import CashbackCoin from 'Assets/svg/cashbackCoin';
import { HelpBlackSvg } from 'Assets/svg/desktop/checkoutPage';

import useOnScreen from 'Hooks/useOnScreen';
import { trackEvent } from 'Utils/analytics';
import { getABTestingVariantBySandboxId } from 'Utils/experiments/experimentUtils';
import { getCashbackAmount, getCashbackString } from 'Utils/productUtils';
import { getSandboxID } from 'Utils/stateUtils';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	CASHBACK_COIN_ANIMATION_URL,
	HSID_DEFAULT_VALUE,
} from 'Constants/constants';
import { EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';
import { strings } from 'Constants/strings';

const CashbackLineComponent = ({
	$margin,
	cashbackAmount,
	$ref,
	cashbackValue,
	isPaxSelectionDrawer,
}: CashbackLineComponentPropTypes) => {
	const tooltip = (
		<div>
			{strings.formatString(
				strings.BBC_CASHBACK_INFO,
				<b>{cashbackValue}</b> || '',
			)}
		</div>
	);
	return (
		<CashbackLineWrapper $margin={$margin} ref={$ref}>
			<CashbackCoin />
			<CashbackLabel>{cashbackAmount}</CashbackLabel>
			{!isPaxSelectionDrawer && (
				<PriceBreakupItemTooltip
					// @ts-expect-error
					position='br'
					tooltipHTML={tooltip}
					tooltipType='cashback'
					className='noMargin'
					trackMultiple
				>
					{/*@ts-expect-error*/}
					<Info
						className='cursor-pointer w-2 h-2'
						color={COLORS.GRAY.G3}
					/>
				</PriceBreakupItemTooltip>
			)}
		</CashbackLineWrapper>
	);
};

const CashbackBlockComponent = ({
	$margin,
	cashbackAmount,
	heading,
	tooltip,
	$ref,
}: CashbackBlockComponentPropTypes) => {
	const lottieContainerRef = useRef(null);
	const [animationFetched, setAnimationFetched] = useState(false);
	useEffect(() => {
		if (!lottieContainerRef.current) return;
		import('lottie-web').then(lottieWebInstance => {
			if (animationFetched) return;
			lottieWebInstance.default.loadAnimation({
				autoplay: true,
				loop: true,
				renderer: 'svg',
				rendererSettings: { preserveAspectRatio: 'xMidYMid' },
				path: CASHBACK_COIN_ANIMATION_URL,
				// @ts-expect-error
				container: lottieContainerRef.current,
			});
			setAnimationFetched(true);
		});
	}, []);
	return (
		<CashbackBlockWrapper $margin={$margin} ref={$ref}>
			<CashbackBlockAnimationContainer ref={lottieContainerRef}>
				{!animationFetched && (
					<Image
						width='4.5rem'
						height='4.5rem'
						alt='Cashback animation fallback lottie'
						src='https://headout-open.s3.amazonaws.com/lottie-fallback.png'
					/>
				)}
			</CashbackBlockAnimationContainer>
			<CashbackBlockSubContent>
				<CashbackBlockContentSection>
					<CashbackBlockHeading>
						{heading ?? cashbackAmount}
					</CashbackBlockHeading>
					<CashbackBlockLabel>
						{
							strings.CP_BREAKUP_SECTION_TYPES
								.CASHBACK_BLOCK_SUBHEADING
						}
					</CashbackBlockLabel>
				</CashbackBlockContentSection>
				<PriceBreakupItemTooltip
					// @ts-expect-error
					position='bl'
					tooltipHTML={tooltip}
					tooltipType='cashback'
					className='noMargin'
					trackMultiple
				>
					{/*@ts-expect-error*/}
					<Info
						className='cursor-pointer w-2 h-2'
						color={COLORS.GRAY.G3}
					/>
				</PriceBreakupItemTooltip>
			</CashbackBlockSubContent>
		</CashbackBlockWrapper>
	);
};

const CashbackComponent = ({
	type,
	product,
	selectedVariantId,
	isPaxSelectionDrawer,
	...props
}: CashbackComponentPropTypes) => {
	const cashbackRef = useRef<HTMLDivElement>(null);
	const isOnScreen = useOnScreen({ ref: cashbackRef });

	const [variant, setVariant] = useState<VARIANTS | undefined>(undefined);
	const [isVisibilityTracked, setIsVisibilityTracked] =
		useState<boolean>(false);

	const hsid = useSelector(state => getSandboxID(state));

	let cashbackString, cashbackValue;
	const selectedVariant = product?.variants?.find(
		(variant: any) => variant.id === selectedVariantId,
	);
	let strTemplate = undefined;
	if (isPaxSelectionDrawer) strTemplate = strings.GET_CASHBACK_LONG;
	if (selectedVariantId) {
		cashbackString = getCashbackString(selectedVariant, strTemplate);
	} else if (product) {
		cashbackString = getCashbackString(product, strTemplate);
		if (cashbackString) cashbackValue = getCashbackAmount(product);
	}
	const cashbackFound = props.heading || cashbackString;

	useEffect(() => {
		if (!cashbackFound || !hsid || hsid === HSID_DEFAULT_VALUE) return;
		setVariant(
			getABTestingVariantBySandboxId(
				EXPERIMENT_NAMES.REVAMPED_CASHBACK_EXPERIMENT,
				hsid,
				true,
			),
		);
	}, [hsid]);

	useEffect(() => {
		if (
			!cashbackFound ||
			variant === VARIANTS.HIDE_CASHBACK_COMPONENT ||
			!isOnScreen ||
			isVisibilityTracked
		)
			return;
		trackEvent({
			eventName: ANALYTICS_EVENTS.EXP_COMPONENT_LOADED,
			[ANALYTICS_PROPERTIES.EXPERIMENT_NAME]:
				EXPERIMENT_NAMES.REVAMPED_CASHBACK_EXPERIMENT,
			[ANALYTICS_PROPERTIES.COMPONENT_NAME]: 'Cashback Element',
		});
		setIsVisibilityTracked(true);
	}, [isOnScreen]);

	if (!cashbackFound || variant === VARIANTS.HIDE_CASHBACK_COMPONENT)
		return null;
	switch (type) {
		case 'block':
			return (
				<CashbackBlockComponent
					{...props}
					cashbackAmount={cashbackString}
					$ref={cashbackRef}
				/>
			);
		case 'line':
			return (
				<CashbackLineComponent
					{...props}
					cashbackAmount={cashbackString}
					cashbackValue={cashbackValue}
					isPaxSelectionDrawer={isPaxSelectionDrawer}
					$ref={cashbackRef}
				/>
			);
		default:
			return null;
	}
};

export default CashbackComponent;
