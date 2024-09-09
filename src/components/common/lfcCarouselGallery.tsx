// @ts-nocheck
import React, { useCallback, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';
import type { SwiperProps } from 'swiper/react';
import type { Swiper } from 'swiper/types';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import Conditional from 'Components/common/conditional';
import LfcGalleryImage from 'Components/common/lfcGalleryImage';
import RichContent from 'Components/common/lfcRichContent';

import { checkIfSaudiGrandPrixProduct } from 'Utils/bookingFlowUtils';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const SwiperCarousel = dynamic(
	() => import(/* webpackChunkName: "Swiper" */ 'Components/common/swiper'),
);

type CarouselGalleryProps = {
	id: string;
};

const CHEVRON_RIGHT_CIRCLE = (
	<svg
		width='88'
		height='48'
		viewBox='0 0 88 48'
		fill='none'
		xmlns='http://www.w3.org/2000/svg'
	>
		<rect
			y='6'
			width='80'
			height='32'
			fill='url(#paint0_linear_1215_2305)'
		/>
		<g filter='url(#filter0_dd_1215_2305)'>
			<circle cx='64' cy='22' r='16' fill='white' />
		</g>
		<path
			d='M60.6667 15.3334L67.3334 22.0001L60.6667 28.6667'
			stroke='#444444'
			strokeLinecap='round'
			strokeLinejoin='round'
		/>
		<defs>
			<filter
				id='filter0_dd_1215_2305'
				x='40'
				y='0'
				width='48'
				height='48'
				filterUnits='userSpaceOnUse'
				colorInterpolationFilters='sRGB'
			>
				<feFlood floodOpacity='0' result='BackgroundImageFix' />
				<feColorMatrix
					in='SourceAlpha'
					type='matrix'
					values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0'
					result='hardAlpha'
				/>
				<feOffset dy='2' />
				<feGaussianBlur stdDeviation='4' />
				<feColorMatrix
					type='matrix'
					values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.1 0'
				/>
				<feBlend
					mode='normal'
					in2='BackgroundImageFix'
					result='effect1_dropShadow_1215_2305'
				/>
				<feColorMatrix
					in='SourceAlpha'
					type='matrix'
					values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0'
					result='hardAlpha'
				/>
				<feOffset />
				<feGaussianBlur stdDeviation='0.5' />
				<feColorMatrix
					type='matrix'
					values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.1 0'
				/>
				<feBlend
					mode='normal'
					in2='effect1_dropShadow_1215_2305'
					result='effect2_dropShadow_1215_2305'
				/>
				<feBlend
					mode='normal'
					in='SourceGraphic'
					in2='effect2_dropShadow_1215_2305'
					result='shape'
				/>
			</filter>
			<linearGradient
				id='paint0_linear_1215_2305'
				x1='60'
				y1='22'
				x2='-5.43868e-07'
				y2='22'
				gradientUnits='userSpaceOnUse'
			>
				<stop stopColor='white' />
				<stop offset='1' stopColor='white' stopOpacity='0' />
			</linearGradient>
		</defs>
	</svg>
);

const Heading = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)};
	margin-bottom: 1rem;

	@media (max-width: 768px) {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
	}
`;

const CarouselContainer = styled.div`
	width: 100%;
	height: 100%;
	position: relative;
	display: grid;
	grid-template-columns: 1fr;

	.swiper,
	.swiper-initialized {
		height: 100%;
		overflow: hidden;
	}

	.swiper-wrapper {
		display: flex;
	}

	.swiper-slide {
		/* To avoid flickering issue on Safari - https://github.com/nolimits4web/swiper/issues/3527 */
		-webkit-transform: translateZ(0);
		-webkit-backface-visibility: hidden;
		flex-shrink: 0;
	}

	.swiper-pagination {
		bottom: 0.3125rem;
		display: flex;
		justify-content: center;
		grid-gap: 0.1563rem;
		width: 100%;

		.swiper-pagination-bullet {
			margin: 0;
			opacity: 0.6;
			width: 0.2344rem;
			height: 0.2344rem;
			border-radius: 50%;
			cursor: pointer;
			z-index: 2;

			&.swiper-pagination-bullet-active {
				opacity: 1;
			}
		}
	}

	@media (min-width: 768px) {
		grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
	}
`;

const ImageGallery = styled.div`
	/* Logic to maintain 16:10 aspect ratio of the layout */
	width: 100%;
	position: relative;
	height: 0;
	padding-top: 62.5%;

	img {
		height: 100%;
		width: 100%;
		object-fit: cover;
	}

	.swiper,
	.swiper-initialized {
		border-radius: 0.3125rem;
		position: absolute;
		top: 0;
		left: 0;
		width: 100%;
		height: 100%;
	}

	.swiper-pagination {
		bottom: 0.625rem;
		display: flex;
		justify-content: center;
		grid-gap: 0.1563rem;
		width: 100%;

		.swiper-pagination-bullet {
			margin: 0;
			opacity: 0.6;
			width: 0.2344rem;
			height: 0.2344rem;
			border-radius: 50%;
			cursor: pointer;
			z-index: 2;

			&.swiper-pagination-bullet-active {
				opacity: 1;
			}
		}
	}

	.controls {
		display: flex;
	}

	.controls .btn {
		z-index: 3;
		position: absolute;
		transform: translateY(-50%);
		display: flex;
		cursor: pointer;
		top: 50%;
	}

	.controls .btn svg {
		stroke-width: 1.5px;

		rect {
			display: none;
		}
	}

	.controls .btn-right {
		left: unset;
		right: 0;
	}

	.controls .btn-left svg {
		transform: rotate(180deg);
	}

	.swiper-wrapper {
		height: 100%;

		.swiper-slide {
			height: 100%;
		}
	}

	@media (min-width: 768px) {
		.controls .btn {
			transform: scale(1.2);
			top: 45%;
			left: 0.625rem;
		}

		.controls .btn-right {
			left: unset;
			right: 0.625rem;
		}
	}
`;

const Content = styled.div`
	position: relative;
	width: 100%;
	padding-top: 0.625rem;

	@media (min-width: 768px) {
		padding-top: 0;
	}
`;

const ContentWrapper = styled.div`
	&& {
		height: 100%;
		width: 100%;
		color: ${colors.GREY_DS.G2};

		.active-slide {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_XS)};
		}
		.heading h3 {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
			margin-bottom: 0;
			margin-top: 0;
		}
		.content p {
			${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)}
			margin-bottom: 0.1563rem;
			margin-top: 0;
		}
		& .cta {
			cursor: pointer;
			color: ${colors.CANDY_1};
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
		}

		@media (min-width: 768px) {
			.container {
				position: absolute;
				top: 30%;
			}
			margin-left: 1.25rem;
		}
	}
`;

const stringIdfy = (string: string) => {
	return string?.trim().replace(/\s/g, '-').toLowerCase();
};

// Adding all this here since this is a temporary component using hard coded data
const { images: saudiGPImagesEN, heading: saudiGPHeadingEN } = {
	images: [
		{
			linked_image: {
				link_type: 'Web',
				url: 'https://cdn-imgix.headout.com/media/images/d2b9859cbdb9a12c6aed883ec03794e2-Central%20Grandstand%20A.png',
			},
			image_alt: 'Formula 1 Saudi Arabian Grand Prix Seating Plan',
			heading: [
				{
					type: 'heading3',
					text: 'Central Grandstand A',
					spans: [],
				},
			],
			content: [
				{
					type: 'paragraph',
					text: 'Turns 5 and 20 on either side of the tight, fast track provide spectators a good view of the action as drivers compete for positions at crucial parts of the fastest street circuit in the world. Your ticket also grants you entry to each of the nightly headlining concerts following the races',
					spans: [],
				},
			],
			cta_link: {
				link_type: 'Any',
			},
		},
		{
			linked_image: {
				link_type: 'Web',
				url: 'https://cdn-imgix.headout.com/media/images/df29f439d727dd3bcd77eab3ed94c8a4-Central%20Grandstand%20B.png',
			},
			image_alt: 'Formula 1 Saudi Arabian Grand Prix Seating Plan',
			heading: [
				{
					type: 'heading3',
					text: 'Central Grandstand B',
					spans: [],
				},
			],
			content: [
				{
					type: 'paragraph',
					text: 'Central Grandstand B lets the spectators enjoy double the racing as each car races past them twice in one lap, coming out of Turn 5 into Turns 6, 7, and 8, as well as the high-speed section between Turns 19 and 20, on the opposite side of the track, where F1 drivers will be braking at breathtaking speeds in excess of 200 km/h.',
					spans: [],
				},
			],
			cta_link: {
				link_type: 'Any',
			},
		},
		{
			linked_image: {
				link_type: 'Web',
				url: 'https://cdn-imgix.headout.com/media/images/07e6afdf74da2e8dab31f49067abf6d3-Main%20Grandstand%20A.png',
			},
			image_alt: 'Formula 1 Saudi Arabian Grand Prix Seating Plan',
			heading: [
				{
					type: 'heading3',
					text: 'Main Grandstand A',
					spans: [],
				},
			],
			content: [
				{
					type: 'paragraph',
					text: "The best seats to witness the race's buildup, start, and pit stops are in Main Grandstand A. With a clear view of the main straight, starting, and finishing lines, Main Grandstand A could be the place to be for first-time racegoers because of the view it provides.",
					spans: [],
				},
			],
			cta_link: {
				link_type: 'Any',
			},
		},
		{
			linked_image: {
				link_type: 'Web',
				url: 'https://cdn-imgix.headout.com/media/images/7cd14a771277969a3e1594731ae90b9c-Main%20Grandstand%20B.png',
			},
			image_alt: 'Formula 1 Saudi Arabian Grand Prix Seating Plan',
			heading: [
				{
					type: 'heading3',
					text: 'Main Grandstand B',
					spans: [],
				},
			],
			content: [
				{
					type: 'paragraph',
					text: 'The new Main Grandstand B, which provides views of the first two corners with significant overtaking at race start as well as a distant perspective of the starting, finishing line, and pits, may really be the best of the grandstands for seeing a large majority of the race activities.',
					spans: [],
				},
			],
			cta_link: {
				link_type: 'Any',
			},
		},
		{
			linked_image: {
				link_type: 'Web',
				url: 'https://cdn-imgix.headout.com/media/images/f6e5f9a7833b5001a375d74cb9cf7bd5-general%20Admission.png',
			},
			image_alt: 'Formula 1 Saudi Arabian Grand Prix Seating Plan',
			heading: [
				{
					type: 'heading3',
					text: 'Hospitality',
					spans: [],
				},
			],
			content: [
				{
					type: 'paragraph',
					text: 'In Jeddah, there are two options for trackside hospitality: the more costly Formula 1 Paddock Club and 3-day Premium Hospitality located on the bridge across the track. Both of these areas provide unparalleled views and added premium benefits.',
					spans: [],
				},
			],
			cta_link: {
				link_type: 'Any',
			},
		},
		{
			linked_image: {
				link_type: 'Web',
				url: 'https://cdn-imgix.headout.com/media/images/78c206c663d2495a1b898d007a3706a8-Premium%20Hospitality.png',
			},
			image_alt: 'Formula 1 Saudi Arabian Grand Prix Seating Plan',
			heading: [
				{
					type: 'heading3',
					text: 'Premium Hospitality',
					spans: [],
				},
			],
			content: [
				{
					type: 'paragraph',
					text: 'As the name suggests, the premium hospitality seating at the Saudi Arabia F1 GP is an unforgettable experience. Guests can enjoy VIP access to the Grand Prix, with spectacular views of the race from a private suite or box overlooking the track and all its on-track action. ',
					spans: [],
				},
			],
			cta_link: {
				link_type: 'Any',
			},
		},
		{
			linked_image: {
				link_type: 'Web',
				url: 'https://cdn-imgix.headout.com/media/images/c449f01108d7affa35ad48afa9b340c5-Central%20Grandstand%20C.png',
			},
			image_alt: 'Formula 1 Saudi Arabian Grand Prix Seating Plan',
			heading: [
				{
					type: 'heading3',
					text: 'Central Grandstand C',
					spans: [],
				},
			],
			content: [
				{
					type: 'paragraph',
					text: 'The Central Grandstand C at the Saudi Arabia F1 GP is situated in a prime location right next to the Start/Finish Line. Spectators here enjoy spectacular views of the track, with excellent sightlines all along the straightaway, through the chicanes and around every corner. ',
					spans: [],
				},
			],
			cta_link: {
				link_type: 'Any',
			},
		},
		{
			linked_image: {
				link_type: 'Web',
				url: 'https://cdn-imgix.headout.com/media/images/12634089fbe044d8e17d125c86c743b5-Central%20Grandstand%20D.png',
			},
			image_alt: 'Formula 1 Saudi Arabian Grand Prix Seating Plan',
			heading: [
				{
					type: 'heading3',
					text: 'Central Grandstand D',
					spans: [],
				},
			],
			content: [
				{
					type: 'paragraph',
					text: 'Central Grandstand D offers great views of other parts of the circuit like Turns 17-20. These turns come up quickly and require precision driving to get through them most efficiently. ',
					spans: [],
				},
			],
			cta_link: {
				link_type: 'Any',
			},
		},
	],
	heading: 'Saudi Arabian GP 2023 Seating Plan',
};
const { images: bahrainGPImagesEN, heading: bahrainGPHeadingEN } = {
	images: [
		{
			linked_image: {
				link_type: 'Web',
				url: 'https://cdn-imgix.headout.com/media/images/5361304aaf6acc1af1c82409fce4763d-Batelco.png',
			},
			image_alt: 'Bahrain GP Grandstads',
			heading: [
				{
					type: 'heading3',
					text: 'Batelco Grandstand',
					spans: [],
				},
			],
			content: [
				{
					type: 'paragraph',
					text: 'Best for Views of Turn 7 - 10',
					spans: [],
				},
				{
					type: 'paragraph',
					text: 'Perfect For: ',
					spans: [
						{
							start: 0,
							end: 13,
							type: 'strong',
						},
					],
				},
				{
					type: 'paragraph',
					text: 'Unparalleled view of the starting grid and circuit.',
					spans: [],
				},
				{
					type: 'paragraph',
					text: 'Great spot for photography enthusiasts.',
					spans: [],
				},
				{
					type: 'paragraph',
					text: 'What to Expect?',
					spans: [
						{
							start: 0,
							end: 15,
							type: 'strong',
						},
					],
				},
				{
					type: 'paragraph',
					text: 'Excellent view of the Sakhir Pits and Paddock area.',
					spans: [],
				},
				{
					type: 'paragraph',
					text: 'An incredible view of cars accelerating down the main straight.',
					spans: [],
				},
			],
			cta_link: {
				link_type: 'Web',
				url: 'https://book.gpmotorsportstickets.com/book/20014/',
			},
		},
		{
			linked_image: {
				link_type: 'Web',
				url: 'https://cdn-imgix.headout.com/media/images/f681f1bdcc0c1d6a61e9ce4007dd72d8-Main%20Grandstand.png',
			},
			image_alt: 'Bahrain GP Grandstads',
			heading: [
				{
					type: 'heading3',
					text: 'Main Grandstand',
					spans: [],
				},
			],
			content: [
				{
					type: 'paragraph',
					text: 'Best for Views of the Pit Lane Action',
					spans: [],
				},
				{
					type: 'paragraph',
					text: 'Perfect For: ',
					spans: [
						{
							start: 0,
							end: 13,
							type: 'strong',
						},
					],
				},
				{
					type: 'paragraph',
					text: 'Awesome view of the start/finish. ',
					spans: [],
				},
				{
					type: 'paragraph',
					text: 'Best seats for all the pre-game activities. ',
					spans: [],
				},
				{
					type: 'paragraph',
					text: 'What to Expect? ',
					spans: [
						{
							start: 0,
							end: 16,
							type: 'strong',
						},
					],
				},
				{
					type: 'paragraph',
					text: 'Covered seating section and views of a huge TV screen.',
					spans: [],
				},
				{
					type: 'paragraph',
					text: 'Mesmerizing views of the pit crews in action.',
					spans: [],
				},
			],
			cta_link: {
				link_type: 'Web',
				url: 'https://book.gpmotorsportstickets.com/book/20014/',
			},
		},
		{
			linked_image: {
				link_type: 'Web',
				url: 'https://cdn-imgix.headout.com/media/images/ee7dc2caf1027c53cb1fdcb337a02813-Turn%201%20%E2%80%A8Grandstand.png',
			},
			image_alt: 'Bahrain GP Grandstads',
			heading: [
				{
					type: 'heading3',
					text: 'Turn 1 Grandstand',
					spans: [],
				},
			],
			content: [
				{
					type: 'paragraph',
					text: 'Best for Views of Turn 1, 2 & 3',
					spans: [],
				},
				{
					type: 'paragraph',
					text: 'Perfect For:',
					spans: [
						{
							start: 0,
							end: 12,
							type: 'strong',
						},
					],
				},
				{
					type: 'paragraph',
					text: 'Panoramic views of the circuit.',
					spans: [],
				},
				{
					type: 'paragraph',
					text: 'Overtaking action on Turn 1',
					spans: [],
				},
				{
					type: 'paragraph',
					text: 'What to Expect?',
					spans: [
						{
							start: 0,
							end: 15,
							type: 'strong',
						},
					],
				},
				{
					type: 'paragraph',
					text: 'Views of cars racing down the main straight. ',
					spans: [],
				},
				{
					type: 'paragraph',
					text: 'Value-for-money seats. ',
					spans: [],
				},
			],
			cta_link: {
				link_type: 'Web',
				url: 'https://book.gpmotorsportstickets.com/book/20014/',
			},
		},
		{
			linked_image: {
				link_type: 'Web',
				url: 'https://cdn-imgix.headout.com/media/images/bb8e9e25d5f5ff9b82165e027e8c7da2-University%20Grandstand.png',
			},
			image_alt: 'Bahrain GP Grandstads',
			heading: [
				{
					type: 'heading3',
					text: 'University Grandstand',
					spans: [],
				},
			],
			content: [
				{
					type: 'paragraph',
					text: 'Best for all the Overtaking Action',
					spans: [],
				},
				{
					type: 'paragraph',
					text: 'Perfect For:',
					spans: [
						{
							start: 0,
							end: 12,
							type: 'strong',
						},
					],
				},
				{
					type: 'paragraph',
					text: 'Brilliant views of turns 1, 9 and 10.',
					spans: [],
				},
				{
					type: 'paragraph',
					text: 'Fans on a budget. ',
					spans: [],
				},
				{
					type: 'paragraph',
					text: 'What to Expect?',
					spans: [
						{
							start: 0,
							end: 15,
							type: 'strong',
						},
					],
				},
				{
					type: 'paragraph',
					text: 'Abundant on-track action. ',
					spans: [],
				},
				{
					type: 'paragraph',
					text: 'Covered seats in the heart of overtaking action. ',
					spans: [],
				},
			],
			cta_link: {
				link_type: 'Web',
				url: 'https://book.gpmotorsportstickets.com/book/20014/',
			},
		},
		{
			linked_image: {
				link_type: 'Web',
				url: 'https://cdn-imgix.headout.com/media/images/f0c41b792440087547c9edf27afc88f9-Victory%20Grandstand.png',
			},
			image_alt: 'Bahrain GP - Victory Grandstand',
			heading: [
				{
					type: 'heading3',
					text: 'Victory Grandstand',
					spans: [],
				},
			],
			content: [
				{
					type: 'paragraph',
					text: 'Cheapest Seats in the House',
					spans: [],
				},
				{
					type: 'paragraph',
					text: 'Perfect For:',
					spans: [
						{
							start: 0,
							end: 12,
							type: 'strong',
						},
					],
				},
				{
					type: 'paragraph',
					text: 'Nail-biting action on the victory lap.',
					spans: [],
				},
				{
					type: 'paragraph',
					text: 'Cars speeding down the main straight.',
					spans: [],
				},
				{
					type: 'paragraph',
					text: 'What to Expect?',
					spans: [
						{
							start: 0,
							end: 15,
							type: 'strong',
						},
					],
				},
				{
					type: 'paragraph',
					text: 'Covered seats with a TV screen.',
					spans: [],
				},
				{
					type: 'paragraph',
					text: 'Budget seats with a decent view of turns 14 & 11. ',
					spans: [],
				},
			],
			cta_link: {
				link_type: 'Web',
				url: 'https://book.gpmotorsportstickets.com/book/20014/',
			},
		},
	],
	heading: 'Bahrain GP 2023 Seating Plan',
};
const { images: bahrainGPImagesAR, heading: bahrainGPHeadingAR } = {
	images: [
		{
			linked_image: {
				link_type: 'Web',
				url: 'https://cdn-imgix.headout.com/media/images/183062198e60abeb6bba87561d0a8329-Batelco.png',
			},
			image_alt: 'منصة بتيلكو ',
			heading: [
				{
					type: 'heading3',
					text: 'منصة بتيلكو     ',
					spans: [],
				},
			],
			content: [
				{
					type: 'paragraph',
					text: 'مع اطلالة المنعطفات من 7 إلى 10، وقليلًا من المنعطف 11، تضمن لك   المقاعد في منصة بتيلكو أفضل رؤية للسيارات المشحونة على طول الحلبة.    ',
					spans: [],
				},
				{
					type: 'paragraph',
					text: 'بالإضافة إلى ذلك، إذا كنت مصورًا ناشئًا، فهذا هو المكان المناسب   لك تمامًا!    ',
					spans: [],
				},
			],
			cta_link: {
				link_type: 'Web',
				url: 'https://www.gpmotorsportstickets.com/formula-1/bahrain-grand-prix-tickets/seating-plan/',
			},
		},
		{
			linked_image: {
				link_type: 'Web',
				url: 'https://cdn-imgix.headout.com/media/images/bce83e495b2cbee47a9ff02047bee519-Main%20Grandstand.png',
			},
			image_alt: 'المنصة الرئيسية ',
			heading: [
				{
					type: 'heading3',
					text: 'المنصة الرئيسية     ',
					spans: [],
				},
			],
			content: [
				{
					type: 'paragraph',
					text: 'في المقدمة، تماماً مقابل نقطة الإنطلاق في السباق، هي المنصة   الرئيسية. عادةً ما تكون أغلى التذاكر المعروضة - لسبب وجيه بالطبع - هذه   المقاعد مثالية للحصول على معلومات حول أنشطة ما قبل السباق وبداية السباق   ونهايته المثيرة دائمًا.    ',
					spans: [],
				},
				{
					type: 'paragraph',
					text: 'إذا كنت من الأشخاص الذين يرغبون في رؤية الكثير من الكثير من   الحركة على المضمار، فقد لا تكون هذه مناسبة لك.    ',
					spans: [],
				},
			],
			cta_link: {
				link_type: 'Web',
				url: 'https://www.gpmotorsportstickets.com/formula-1/bahrain-grand-prix-tickets/seating-plan/',
			},
		},
		{
			linked_image: {
				link_type: 'Web',
				url: 'https://cdn-imgix.headout.com/media/images/bad2c6017baa01a9989167e053c5edfc-Turn%201%20Grandstand.png',
			},
			image_alt: 'منصة المنعطف الأول',
			heading: [
				{
					type: 'heading3',
					text: 'منصة المنعطف الأول    ',
					spans: [],
				},
			],
			content: [
				{
					type: 'paragraph',
					text: 'رخيصة الثمن، مع مناظر رائعة من مقدمة السيارة. تعد منصة المنعطف   الأول بإحداث حركة سريعة الخطى، وتجاوزات وإطلالات رائعة على المنعطفات 1 و 2 و   3.    ',
					spans: [],
				},
			],
			cta_link: {
				link_type: 'Web',
				url: 'https://www.gpmotorsportstickets.com/formula-1/bahrain-grand-prix-tickets/seating-plan/',
			},
		},
		{
			linked_image: {
				link_type: 'Web',
				url: 'https://cdn-imgix.headout.com/media/images/62eca400e561b32a2115aac8edc4b1a6-University%20Grandstand.png',
			},
			image_alt: 'منصة الجامعة ',
			heading: [
				{
					type: 'heading3',
					text: 'منصة الجامعة     ',
					spans: [],
				},
			],
			content: [
				{
					type: 'paragraph',
					text: 'يقع هذا المدرج تمامًا بمقابل للانعطافين 2 و 3، ولكنه يوفر أيضًا   إطلالات على المنعطفات 1 و 9 و 10! إذا كنت شخصًا يريد أن يكون مدركًا تمامًا   لما يحدث ولا يريد الاعتماد على التلفزيون العملاق أمامك مباشرةً، فهذا من أجلك!    ',
					spans: [],
				},
			],
			cta_link: {
				link_type: 'Web',
				url: 'https://www.gpmotorsportstickets.com/formula-1/bahrain-grand-prix-tickets/seating-plan/',
			},
		},
		{
			linked_image: {
				link_type: 'Web',
				url: 'https://cdn-imgix.headout.com/media/images/212a83e7bbcc94581db4b3f859a9cc8e-Victory%20Grandstand.png',
			},
			image_alt: 'منصة الفوز',
			heading: [
				{
					type: 'heading3',
					text: 'منصة الفوز    ',
					spans: [],
				},
			],
			content: [
				{
					type: 'paragraph',
					text: 'إذا كانت مشاهدة الفائز بالسباق وهو يفوز وينهي السباق بأناقة هو   تعريفك لقضاء وقت ممتع، فإن منصة الفوز تناسبك. كما يوحي الاسم، غالبًا ما تكون   منصة الفوز  2 هو الخيار المفضل لأنه   يوفر إطلالات على المنعطف الأخير نحو النهاية.    ',
					spans: [],
				},
			],
			cta_link: {
				link_type: 'Web',
				url: 'https://www.gpmotorsportstickets.com/formula-1/bahrain-grand-prix-tickets/seating-plan/',
			},
		},
	],
	heading: 'خطة المقاعد في سباق جائزة البحرين الكبرى 2023',
};
const { images: saudiGPImagesAR, heading: saudiGPHeadingAR } = {
	images: [
		{
			linked_image: {
				link_type: 'Web',
				url: 'https://cdn-imgix.headout.com/media/images/d2b9859cbdb9a12c6aed883ec03794e2-Central%20Grandstand%20A.png',
			},
			image_alt: 'Formula 1 Saudi Arabian Grand Prix Seating Plan',
			heading: [
				{
					type: 'heading3',
					text: 'المنصة المركزية أ    ',
					spans: [],
				},
			],
			content: [
				{
					type: 'paragraph',
					text: 'يوفر المنعطفان الخامس والعشرون على جانبي المسار الضيق رؤية جيدة   للحركة حيث يتنافس السائقون على المراكز في الأجزاء الحاسمة من أسرع حلبة شوارع   في العالم. تمنحك تذكرتك أيضًا الدخول إلى كل من الحفلات الموسيقية التي تتصدر   العناوين الليلية بعد السباقات    ',
					spans: [],
				},
			],
			cta_link: {
				link_type: 'Any',
			},
		},
		{
			linked_image: {
				link_type: 'Web',
				url: 'https://cdn-imgix.headout.com/media/images/df29f439d727dd3bcd77eab3ed94c8a4-Central%20Grandstand%20B.png',
			},
			image_alt: 'Formula 1 Saudi Arabian Grand Prix Seating Plan',
			heading: [
				{
					type: 'heading3',
					text: 'المنصة المركزية ب    ',
					spans: [],
				},
			],
			content: [
				{
					type: 'paragraph',
					text: 'تتيح المنصة المركزية ب للمشاهدين الاستمتاع بالسباق مرتين حيث   تتسابق كل سيارة مرتين في لفة واحدة، حيث تخرج من المنعطف 5 إلى المنعطفات 6 و 7   و 8، بالإضافة إلى قسم عالي السرعة بين المنعطفات 19 و 20، على الجانب الآخر من   المضمار، حيث يقوم سائقو الفورمولا وان بالفرملة بسرعات مذهلة تزيد عن 200 كم /   ساعة.    ',
					spans: [],
				},
			],
			cta_link: {
				link_type: 'Any',
			},
		},
		{
			linked_image: {
				link_type: 'Web',
				url: 'https://cdn-imgix.headout.com/media/images/07e6afdf74da2e8dab31f49067abf6d3-Main%20Grandstand%20A.png',
			},
			image_alt: 'Formula 1 Saudi Arabian Grand Prix Seating Plan',
			heading: [
				{
					type: 'heading3',
					text: 'المنصة المركزية أ    ',
					spans: [],
				},
			],
			content: [
				{
					type: 'paragraph',
					text: 'أفضل المقاعد لمشاهدة السباق من بدايته ومحطات التوقف في المدرج   الرئيسي أ. مع رؤية واضحة للخطوط الرئيسية المستقيمة والبداية والنهاية، يمكن أن   يكون المدرج الرئيسي أ هو المكان المناسب لمرتادي السباق لأول مرة بسبب العرض   الذي يقدمه.    ',
					spans: [],
				},
			],
			cta_link: {
				link_type: 'Any',
			},
		},
		{
			linked_image: {
				link_type: 'Web',
				url: 'https://cdn-imgix.headout.com/media/images/7cd14a771277969a3e1594731ae90b9c-Main%20Grandstand%20B.png',
			},
			image_alt: 'Formula 1 Saudi Arabian Grand Prix Seating Plan',
			heading: [
				{
					type: 'heading3',
					text: 'المنصة المركزية ب    ',
					spans: [],
				},
			],
			content: [
				{
					type: 'paragraph',
					text: 'قد يكون المدرج الرئيسي ب الجديد، الذي يوفر إطلالات على أول ركنين   مع تجاوز كبير عند بداية السباق بالإضافة إلى منظور بعيد لخط البداية والنهاية   والحفر، أفضل المدرجات لمشاهدة أغلب أنشطة السباق.    ',
					spans: [],
				},
			],
			cta_link: {
				link_type: 'Any',
			},
		},
		{
			linked_image: {
				link_type: 'Web',
				url: 'https://cdn-imgix.headout.com/media/images/f6e5f9a7833b5001a375d74cb9cf7bd5-general%20Admission.png',
			},
			image_alt: 'Formula 1 Saudi Arabian Grand Prix Seating Plan',
			heading: [
				{
					type: 'heading3',
					text: 'مقاعد الضيافة    ',
					spans: [],
				},
			],
			content: [
				{
					type: 'paragraph',
					text: 'هناك خياران للضيافة على جانب المسار في جدة: نادي الفورمولا وان   الأكثر تكلفة و 3 أيام في مقاعد الضيافة المميزة الواقعة على الجسر عبر المسار.   يوفر كلا الخيارين مناظر لا مثيل لها ومزايا متميزة إضافية.    ',
					spans: [],
				},
			],
			cta_link: {
				link_type: 'Any',
			},
		},
		{
			linked_image: {
				link_type: 'Web',
				url: 'https://cdn-imgix.headout.com/media/images/78c206c663d2495a1b898d007a3706a8-Premium%20Hospitality.png',
			},
			image_alt: 'Formula 1 Saudi Arabian Grand Prix Seating Plan',
			heading: [
				{
					type: 'heading3',
					text: 'مقاعد الضيافة المميزة    ',
					spans: [],
				},
			],
			content: [
				{
					type: 'paragraph',
					text: 'كما يوحي الاسم، فإن مقاعد الضيافة المتميزة في سباق جائزة   السعودية الكبرى للفورمولا وان هي تجربة لا تُنسى. يمكن للضيوف الاستمتاع بوصول   كبار الشخصيات إلى سباق الجائزو الكبرى، مع إطلالات خلابة على السباق من جناح   خاص يطل على المسار وجميع الأحداث عليه.    ',
					spans: [],
				},
			],
			cta_link: {
				link_type: 'Any',
			},
		},
		{
			linked_image: {
				link_type: 'Web',
				url: 'https://cdn-imgix.headout.com/media/images/c449f01108d7affa35ad48afa9b340c5-Central%20Grandstand%20C.png',
			},
			image_alt: 'Formula 1 Saudi Arabian Grand Prix Seating Plan',
			heading: [
				{
					type: 'heading3',
					text: 'المدرج المركزي ج    ',
					spans: [],
				},
			],
			content: [
				{
					type: 'paragraph',
					text: 'يقع المدرج المركزي ج في سباق جائزة السعودية الكبرى للفورمولا وان   في موقع رئيسي بجوار خط البداية / النهاية. يتمتع المتفرجون هنا بمناظر خلابة   ممتازة للمسار مباشرة، عبر  حيل الطريق   وفي كل زاوية.    ',
					spans: [],
				},
			],
			cta_link: {
				link_type: 'Any',
			},
		},
		{
			linked_image: {
				link_type: 'Web',
				url: 'https://cdn-imgix.headout.com/media/images/12634089fbe044d8e17d125c86c743b5-Central%20Grandstand%20D.png',
			},
			image_alt: 'Formula 1 Saudi Arabian Grand Prix Seating Plan',
			heading: [
				{
					type: 'heading3',
					text: 'المدرج المركزي د    ',
					spans: [],
				},
			],
			content: [
				{
					type: 'paragraph',
					text: 'يوفر المدرج المركزي د مناظر رائعة لأجزاء أخرى من الحلبة مثل   المنعطفات 7 الى 20. تظهر هذه المنعطفات بسرعة وتتطلب قيادة دقيقة لتجاوزها   بكفاءة أكبر.    ',
					spans: [],
				},
			],
			cta_link: {
				link_type: 'Any',
			},
		},
	],
	heading: 'خطة المقاعد في سباق جائزة السعودية الكبرى',
};

const LfcCarouselGallery: React.FC<
	React.PropsWithChildren<CarouselGalleryProps>
> = ({ id, lang }) => {
	const bahrainGPImages =
		lang === 'ar' ? bahrainGPImagesAR : bahrainGPImagesEN;
	const bahrainGPHeading =
		lang === 'ar' ? bahrainGPHeadingAR : bahrainGPHeadingEN;
	const saudiGPImages = lang === 'ar' ? saudiGPImagesAR : saudiGPImagesEN;
	const saudiGPHeading = lang === 'ar' ? saudiGPHeadingAR : saudiGPHeadingEN;
	const images = checkIfSaudiGrandPrixProduct(id)
		? saudiGPImages
		: bahrainGPImages;
	const heading = checkIfSaudiGrandPrixProduct(id)
		? saudiGPHeading
		: bahrainGPHeading;
	const [swiper, setSwiperInstance] = useState<Swiper | null>(null);
	const [currentIndex, setCurrentIndex] = useState(0);

	const updateIndex = useCallback(() => {
		if (swiper !== null) {
			const slideIndex = swiper.realIndex;
			setCurrentIndex(slideIndex);
		}
	}, [swiper]);

	useEffect(() => {
		if (!swiper || swiper?.destroyed) return;

		swiper.on('slideChange', updateIndex);

		return () => {
			if (swiper && !swiper.destroyed) {
				swiper.off('slideChange', updateIndex);
			}
		};
	}, [swiper, updateIndex]);

	const onPrev = () => {
		if (swiper !== null) {
			swiper.slidePrev();
		}
	};

	const onNext = () => {
		if (swiper !== null) {
			swiper.slideNext();
		}
	};

	const swiperParams: SwiperProps = {
		pagination: {
			clickable: true,
		},
		spaceBetween: 0,
		speed: 300,
		grabCursor: true,
		preloadImages: false,
		onSlideChangeTransitionStart: updateIndex,
		onSwiper: swiper => setSwiperInstance(swiper),
	};

	const activeSlide = images[currentIndex];
	const { heading: activeSlideHeading, content, cta_link } = activeSlide;

	return (
		<>
			<Heading id={stringIdfy(heading)}>
				<h2>{heading}</h2>
			</Heading>
			<CarouselContainer>
				<ImageGallery>
					<SwiperCarousel {...swiperParams}>
						{images.map((image, index) => (
							<LfcGalleryImage
								url={image.linked_image?.url}
								key={index}
								alt={image?.image_alt}
							/>
						))}
					</SwiperCarousel>
					<div className='controls'>
						<Conditional if={swiper && !swiper.isBeginning}>
							<div
								className='swiper-btn btn btn-left'
								role='button'
								tabIndex={0}
								onClick={onPrev}
							>
								{CHEVRON_RIGHT_CIRCLE}
							</div>
						</Conditional>
						<Conditional if={swiper && !swiper.isEnd}>
							<div
								className='swiper-btn btn btn-right'
								role='button'
								tabIndex={0}
								onClick={onNext}
							>
								{CHEVRON_RIGHT_CIRCLE}
							</div>
						</Conditional>
					</div>
				</ImageGallery>
				<Content>
					<ContentWrapper>
						<div className='container'>
							<div className='active-slide'>
								{currentIndex + 1}/{images.length}
							</div>
							<div className='heading'>
								<RichContent render={activeSlideHeading} />
							</div>
							<div className='content'>
								<RichContent render={content} />
							</div>
						</div>
					</ContentWrapper>
				</Content>
			</CarouselContainer>
		</>
	);
};

export default LfcCarouselGallery;
