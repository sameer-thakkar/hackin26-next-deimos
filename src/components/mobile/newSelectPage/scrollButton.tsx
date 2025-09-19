import React from 'react';

import { css } from '@headout/pixie/css';

import { ChevronSmall } from 'Assets/svg/cheveron';

import { trackEvent } from 'Utils/analytics';

import { SELECT_PAGE } from 'Constants/analytics';
import { strings } from 'Constants/strings';

const scrollButtonStyles = ({
	pushAboveBottomBar,
	isScrollButtonActive,
}: {
	pushAboveBottomBar?: boolean;
	isScrollButtonActive: boolean;
}) =>
	css({
		position: 'fixed',
		bottom: '-100px',
		left: '50%',
		transform: 'translateX(-50%)',
		zIndex: 100,
		textStyle: 'cta.small',
		padding: '8px 12px',
		borderRadius: '8px',
		backgroundColor: 'core.grey.900',
		color: 'semantic.surface.light.white',
		borderTop: '1px solid core.primary.black',
		width: 'fit-content',
		transition: 'bottom 0.3s ease-in-out',
		cursor: 'pointer',

		display: 'flex',
		alignItems: 'center',
		gap: '0.5rem',
		boxShadow: '0px 6px 16px 5px #11111133, 0px 1px 8px 0px #1111111A',

		'& span': {
			whiteSpace: 'nowrap',
		},

		...(isScrollButtonActive && {
			bottom: pushAboveBottomBar ? '5.5rem' : '2rem',
			'& svg': {
				transform: 'rotate(180deg)',
			},
		}),
	});

export const ScrollButton = ({
	hasUserScrolled,
	pushAboveBottomBar,
}: {
	hasUserScrolled: boolean;
	pushAboveBottomBar?: boolean;
}) => {
	const handleScroll = () => {
		if (hasUserScrolled) {
			trackEvent({
				eventName: SELECT_PAGE.SELECT_PAGE_CTA_CLICKED,
				Label: 'Selected option',
			});

			window.scrollTo({
				top: 0,
				behavior: 'smooth',
			});

			const selectedVariant = document.querySelector(
				'[data-variant-selected="true"]',
			) as HTMLElement;

			if (selectedVariant) {
				const slidesWrapper = selectedVariant.closest(
					'#slides-wrapper',
				) as HTMLElement;
				if (slidesWrapper) {
					// Get the variant's position relative to the viewport
					const variantRect = selectedVariant.getBoundingClientRect();
					const wrapperRect = slidesWrapper.getBoundingClientRect();

					// Check if variant is not fully visible in the viewport
					const isNotVisible =
						variantRect.left < wrapperRect.left ||
						variantRect.right > wrapperRect.right;

					if (isNotVisible) {
						// Get the offset of the variant relative to the container
						const containerOffset = slidesWrapper.offsetLeft;
						const variantOffset = selectedVariant.offsetLeft;

						// Calculate position to center the variant
						const scrollPosition =
							variantOffset -
							containerOffset -
							(slidesWrapper.offsetWidth -
								selectedVariant.offsetWidth) /
								2;

						slidesWrapper.style.scrollBehavior = 'smooth';
						slidesWrapper.scrollLeft = scrollPosition;
					}
				}
			}
		} else {
			trackEvent({
				eventName: SELECT_PAGE.SELECT_PAGE_CTA_CLICKED,
				Label: 'Scroll for more details',
			});
			const galleryElement = document.getElementById('Gallery');
			if (galleryElement) {
				const rect = galleryElement.getBoundingClientRect();
				const absoluteTop = rect.top + window.pageYOffset - 120;

				window.scrollTo({
					top: absoluteTop,
					behavior: 'smooth',
				});
			}
		}
	};

	return (
		<div
			onClick={handleScroll}
			className={scrollButtonStyles({
				pushAboveBottomBar,
				isScrollButtonActive: !hasUserScrolled,
			})}
		>
			<span>{strings.SCROLL_TO_DETAILS}</span>
			<ChevronSmall />
		</div>
	);
};
