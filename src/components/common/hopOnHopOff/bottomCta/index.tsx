import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';

import Button from '@headout/aer/src/atoms/Button';

import Conditional from 'Components/common/conditional';
import {
	BottomCtaWrapper,
	VariantStrip,
} from 'Components/common/hopOnHopOff/bottomCta/style';
import { SlideInAnimate } from 'Components/common/slideInAnimate';

import { EditIcon } from 'Assets/svg/edit';
import { VariantIcon } from 'Assets/svg/variant';

import { useAppSelector } from 'Hooks/useAppSelector';
import { useDvtPicker } from 'Hooks/useDvtPicker';
import { useVariantDescriptors } from 'Hooks/useVariantDescriptors';
import { trackEvent } from 'Utils/analytics';
import { isHeadoutHost } from 'Utils/hostUtils';
import {
	getBookingTgids,
	getHost,
	getProduct,
	getSelectedTourId,
	getSelectedVariantId,
} from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { SELECT_PAGE } from 'Constants/analytics';

const bottomCtaAdditionalStyles: Record<string, string | number> = {
	position: 'fixed',
	bottom: 0,
	left: 0,
	right: 0,
	zIndex: 5,
};

const variantStripAdditionalStyles: Record<string, string | number> = {
	bottom: '100%',
	left: 0,
	right: 0,
	zIndex: 0,
};

const BottomCta = ({
	onProceedClicked,
	isSingleVariant,
}: {
	onProceedClicked: () => void;
	isSingleVariant: boolean;
}) => {
	const intl = useIntlAdapter();
	const { query } = useRouter();
	const { id: routeId } = query;

	const scrollOffset = 100;

	const { product, selectedVariantId, selectedTourId, host } = useAppSelector(
		state => {
			const id = routeId || getBookingTgids(state)?.[0];

			return {
				product: getProduct(state, id),
				selectedVariantId: getSelectedVariantId(state, id),
				selectedTourId: getSelectedTourId(state, id),
				host: getHost(state),
			};
		},
	);
	const [slideInCta, setSlideInCta] = useState(false);
	const [slideInVariantStrip, setSlideInVariantStrip] = useState(false);

	const { variants = [] } = product ?? {};

	const { variantList } = useDvtPicker();
	const selectedVariant = variants?.find(
		(variant: any) => variant.id === selectedVariantId,
	);

	const { listingPrice } =
		selectedVariant ??
		variants?.find(
			(variant: any) => variant.id === variantList?.[0]?.variantId,
		) ??
		{};

	const { bestDiscount } = listingPrice ?? {};

	const { trackingProperties } = useVariantDescriptors({
		tourId: selectedTourId,
	});

	useEffect(() => {
		if (variantList && variantList.length > 1) {
			setSlideInCta(
				Boolean(selectedVariantId) || window.scrollY > scrollOffset,
			);
			setSlideInVariantStrip(Boolean(selectedVariantId));
		} else {
			if (!isSingleVariant) {
				setTimeout(() => {
					setSlideInCta(Boolean(selectedVariantId));
				}, 600);
			} else {
				// For single variant cases, only show CTA when user scrolls down
				setSlideInCta(window.scrollY > scrollOffset);
			}
		}

		const handleScroll = () => {
			const optionsElement = document.querySelector('#Options');
			if (optionsElement) {
				const { bottom } = optionsElement.getBoundingClientRect();
				if (isSingleVariant) {
					// For single variant cases, only show CTA when scrolled past options or scroll offset
					setSlideInCta(
						bottom < scrollOffset || window.scrollY > scrollOffset,
					);
				} else {
					setSlideInCta(
						bottom < scrollOffset || Boolean(selectedVariantId),
					);
				}
			} else {
				if (isSingleVariant) {
					// For single variant cases, only show CTA when scrolled down
					setSlideInCta(window.scrollY > scrollOffset);
				} else {
					setSlideInCta(
						window.scrollY > scrollOffset ||
							Boolean(selectedVariantId),
					);
				}
			}
		};

		window.addEventListener('scroll', handleScroll);

		return () => window.removeEventListener('scroll', handleScroll);
	}, [selectedVariantId, isSingleVariant, variantList]);

	const icon = (!selectedVariantId || isSingleVariant) && <AnimatedArrow />;

	const onSelectTourClicked = () => {
		trackEvent({
			eventName: SELECT_PAGE.SELECT_PAGE_CTA_CLICKED,
			Label: 'Select options',
			...trackingProperties,
		});
		const variantsElement = document.querySelector(
			'#variant_selection_section',
		);
		if (variantsElement) {
			const mobileOffset = isHeadoutHost(host) ? 76 : 109;
			const elementPosition =
				variantsElement.getBoundingClientRect().top +
				window.pageYOffset;
			const scrollToPosition = elementPosition - mobileOffset;
			window.scrollTo({
				top: scrollToPosition,
				behavior: 'smooth',
			});
			return;
		}
		window.scrollTo({
			top: 0,
			behavior: 'smooth',
		});
	};

	const onProceedToCheckoutClicked = () => {
		onProceedClicked?.();
	};

	return (
		<>
			<SlideInAnimate
				in={slideInCta}
				animateDurationInMS={300}
				timingFunction='ease-in-out'
				additionalStyles={bottomCtaAdditionalStyles}
			>
				<Conditional if={selectedVariantId && !isSingleVariant}>
					<SlideInAnimate
						in={slideInVariantStrip}
						animateDurationInMS={200}
						timingFunction='ease-in-out'
						enterTransitionDelayString='400ms'
						additionalStyles={variantStripAdditionalStyles}
					>
						<VariantStrip
							$hasSelectedVariant={Boolean(selectedVariantId)}
						>
							<div className='variant-name'>
								<VariantIcon />
								<span className='text'>
									{selectedVariant?.name}
								</span>
							</div>
							<div
								className='edit-button'
								onClick={onSelectTourClicked}
							>
								<EditIcon />
							</div>
						</VariantStrip>
					</SlideInAnimate>
				</Conditional>
				<BottomCtaWrapper
					$hadDiscount={bestDiscount && bestDiscount > 0}
					$startAnimation={slideInCta}
					$hasSelectedVariant={
						Boolean(selectedVariantId) && !isSingleVariant
					}
					$isSingleVariant={variants.length === 1}
				>
					<Button
						size='medium'
						color='purps'
						variant='primary'
						text={
							selectedVariantId && !isSingleVariant
								? intl.t('NEXT')
								: isSingleVariant
								? intl.t('SELECT_TIME')
								: intl.t('SELECT_OPTION')
						}
						aria-label='Proceed button'
						className={`proceed-button ${
							selectedVariantId && !isSingleVariant
								? 'proceed'
								: 'select'
						}`}
						onTouchEnd={() => {
							selectedVariantId && !isSingleVariant
								? onProceedToCheckoutClicked()
								: onSelectTourClicked();
						}}
						icon={icon}
						onClick={
							selectedVariantId && !isSingleVariant
								? onProceedToCheckoutClicked
								: onSelectTourClicked
						}
					/>
				</BottomCtaWrapper>
			</SlideInAnimate>
		</>
	);
};

export const AnimatedArrow = () => {
	return (
		<span className='arrow-wrapper'>
			<span className='arrow primera next '>
				<svg
					width='11'
					height='8'
					viewBox='0 0 11 8'
					fill='none'
					xmlns='http://www.w3.org/2000/svg'
				>
					<g clipPath='url(#clip0_12942_15055)'>
						<path
							fillRule='evenodd'
							clipRule='evenodd'
							d='M10.7804 6.78032C10.4875 7.07322 10.0126 7.07322 9.71972 6.78032L5.50005 2.56066L1.28039 6.78032C0.987498 7.07322 0.512624 7.07322 0.219731 6.78032C-0.0731623 6.48743 -0.0731623 6.01256 0.219731 5.71966L4.96972 0.96967C5.26262 0.676777 5.73749 0.676777 6.03038 0.96967L10.7804 5.71966C11.0733 6.01256 11.0733 6.48743 10.7804 6.78032Z'
							fill='white'
						/>
					</g>
					<defs>
						<clipPath id='clip0_12942_15055'>
							<rect width='11' height='8' fill='white' />
						</clipPath>
					</defs>
				</svg>
			</span>
			<span className='arrow segunda next '>
				<svg
					width='11'
					height='8'
					viewBox='0 0 11 8'
					fill='none'
					xmlns='http://www.w3.org/2000/svg'
				>
					<g clipPath='url(#clip0_12942_15055)'>
						<path
							fillRule='evenodd'
							clipRule='evenodd'
							d='M10.7804 6.78032C10.4875 7.07322 10.0126 7.07322 9.71972 6.78032L5.50005 2.56066L1.28039 6.78032C0.987498 7.07322 0.512624 7.07322 0.219731 6.78032C-0.0731623 6.48743 -0.0731623 6.01256 0.219731 5.71966L4.96972 0.96967C5.26262 0.676777 5.73749 0.676777 6.03038 0.96967L10.7804 5.71966C11.0733 6.01256 11.0733 6.48743 10.7804 6.78032Z'
							fill='white'
						/>
					</g>
					<defs>
						<clipPath id='clip0_12942_15055'>
							<rect width='11' height='8' fill='white' />
						</clipPath>
					</defs>
				</svg>
			</span>
		</span>
	);
};
