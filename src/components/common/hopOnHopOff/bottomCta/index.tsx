import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';

import Button from '@headout/aer/src/atoms/Button';

import Conditional from 'Components/common/conditional';
import { useDvtPicker } from 'Components/common/DvtPicker';
import {
	BottomCtaWrapper,
	VariantStrip,
} from 'Components/common/hopOnHopOff/bottomCta/style';
import { PriceTagSection } from 'Components/common/priceTagSection';
import { SlideInAnimate } from 'Components/common/slideInAnimate';

import { EditIcon } from 'Assets/svg/edit';
import { VariantIcon } from 'Assets/svg/variant';

import { trackEvent } from 'Utils/analytics';
import { getProduct, getSelectedVariantId } from 'Utils/stateUtils';

import { SELECT_PAGE } from 'Constants/analytics';
import { strings } from 'Constants/strings';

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
	isNewSelectPage = false,
}: {
	onProceedClicked: () => void;
	isNewSelectPage?: boolean;
}) => {
	const { query } = useRouter();
	const { id } = query;

	const scrollOffset = isNewSelectPage ? 100 : 417;

	const { product, selectedVariantId } = useSelector(state => ({
		product: getProduct(state, id),
		selectedVariantId: getSelectedVariantId(state, id),
	}));
	const [slideInCta, setSlideInCta] = useState(false);
	const [slideInVariantStrip, setSlideInVariantStrip] = useState(false);

	const { variants = [] } = product ?? {};

	const { sortedVariantList } = useDvtPicker();
	const selectedVariant = variants?.find(
		(variant: any) => variant.id === selectedVariantId,
	);

	const { listingPrice } =
		selectedVariant ??
		variants?.find(
			(variant: any) => variant.id === sortedVariantList?.[0]?.variantId,
		) ??
		{};

	const { currencyCode, originalPrice, finalPrice, bestDiscount } =
		listingPrice ?? {};

	useEffect(() => {
		if (sortedVariantList && sortedVariantList.length > 1) {
			setSlideInCta(
				Boolean(selectedVariantId) || window.scrollY > scrollOffset,
			);
			setSlideInVariantStrip(Boolean(selectedVariantId));
		} else {
			setTimeout(() => {
				setSlideInCta(Boolean(selectedVariantId));
			}, 600);
		}

		const handleScroll = () => {
			setSlideInCta(
				window.scrollY > scrollOffset || Boolean(selectedVariantId),
			);
		};

		window.addEventListener('scroll', handleScroll);

		return () => window.removeEventListener('scroll', handleScroll);
	}, [selectedVariantId]);

	const icon = !selectedVariantId && <AnimatedArrow />;

	const onSelectTourClicked = () => {
		if (isNewSelectPage) {
			trackEvent({
				eventName: SELECT_PAGE.SELECT_PAGE_CTA_CLICKED,
				Label: 'Select options',
			});
			window.scrollTo({
				top: 0,
				behavior: 'smooth',
			});
			return;
		}

		trackEvent({
			eventName: SELECT_PAGE.SELECT_PAGE_CTA_CLICKED,
			Label: 'Edit',
		});

		const variantSelectorElement = document.getElementById(
			'mweb-variant-selector',
		);

		const banner = document.getElementById('hoho-banner');

		if (!variantSelectorElement || !banner) return;

		window.scrollTo({
			top: banner.getBoundingClientRect().bottom + window.scrollY - 56,
			behavior: 'smooth',
		});

		variantSelectorElement.classList.add('highlighted');

		setTimeout(() => {
			variantSelectorElement.classList.remove('highlighted');
		}, 2000);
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
				<Conditional if={selectedVariantId}>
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
					$hasSelectedVariant={Boolean(selectedVariantId)}
					$isSingleVariant={variants.length === 1}
				>
					<Conditional if={!isNewSelectPage}>
						<PriceTagSection
							currencyCode={currencyCode}
							originalPrice={originalPrice}
							bestDiscount={bestDiscount}
							finalPrice={finalPrice}
							showFrom={!selectedVariantId}
							showVerticalVersion
						/>
					</Conditional>
					<Button
						size='medium'
						color='purps'
						variant='primary'
						text={
							selectedVariantId
								? strings.NEXT
								: strings.SELECT_OPTION
						}
						aria-label='Proceed button'
						className={`proceed-button ${
							selectedVariantId ? 'proceed' : 'select'
						}`}
						onTouchEnd={(
							event: React.TouchEvent<HTMLButtonElement>,
						) => {
							event.preventDefault();
							selectedVariantId
								? onProceedToCheckoutClicked()
								: onSelectTourClicked();
						}}
						icon={icon}
						onClick={
							selectedVariantId
								? onProceedToCheckoutClicked
								: onSelectTourClicked
						}
					/>
				</BottomCtaWrapper>
			</SlideInAnimate>
		</>
	);
};

export default BottomCta;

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
