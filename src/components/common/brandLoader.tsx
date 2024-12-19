import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/router';
import classNames from 'classnames';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import Conditional from 'Components/common/conditional';

import HeadoutLogoBold from 'Assets/svg/header/HeadoutLogoBold';
import PortalLoaderFilled from 'Assets/svg/header/PortalLoaderFilled';
import PortalLoaderStroked from 'Assets/svg/header/PortalLoaderStroked';

import { QUERY_PARAM } from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const PageLoaderContainer = styled.div`
	width: 100%;
	height: 100%;
	text-align: center;
	position: fixed;
	z-index: 1010; // select screen bottom bar is 1000
	top: 0;
	left: 0;
	background-color: ${colors.WHITE};
	opacity: 1;
	will-change: opacity;
	transition: opacity 200ms ease-out;
	transition-delay: 1900ms;
	&.in {
		opacity: 0;
	}
`;

const PageLoaderWrapper = styled.div`
	width: 100%;
	height: 100%;
	.container {
		position: fixed;
		height: 100%;
		width: 100%;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		align-items: stretch;
		background: radial-gradient(
			50% 50% at 50% 50%,
			rgba(255, 255, 255, 0) 24.1%,
			#fff
		);
	}
	.ho-logo {
		opacity: 0;
		.with-love {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)}
			svg {
				display: inline-block;
				transform: translateY(-2px);
			}
			margin-bottom: 0.9375rem;
		}
		.logo {
			margin-bottom: 1.5625rem;
			svg {
				max-width: 11.5625rem;
				margin: 0 auto;
			}
		}
	}
	.ho-arc {
		margin: 1.25rem auto 1.125rem;
		svg {
			max-width: 100%;
		}
	}
	.booster-text {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)}
		color: ${colors.BLACK};
		margin-bottom: 0.625rem;
	}
	.ho-brand-animation {
		animation: fadeOut forwards ease-in-out 200ms;
		animation-delay: 1800ms;

		.ripple-container {
			position: relative;
			width: 150px;
			height: 125px;
		}

		.center-content {
			position: absolute;
			top: 50%;
			left: 50%;
			transform: translate(-50%, -50%);
			z-index: 3;
			display: flex;
			flex-direction: column;
			align-items: center;
			gap: 12px;
			padding-bottom: 2px;
			animation: centerContent 200ms ease-in 1.6s forwards;
		}

		.powered-by {
			color: ${colors.BLACK};
			text-align: center;
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_PRODUCT_CARD)};
		}

		.center-svg {
			position: absolute;
			top: 50%;
			left: 50%;
			transform: translate(-50%, -50%) scale(1.5);
			z-index: 2;
			width: 100%;
			height: 100%;
			animation: ripple 500ms ease-in 1.6s forwards;
		}

		.ripple-wrapper {
			position: absolute;
			top: 50%;
			left: 50%;
			transform: translate(-50%, -50%) scale(1.5);
			width: 100%;
			height: 100%;
			animation: ripple 1s linear infinite;
		}

		.ripple-svg {
			width: 100%;
			height: 100%;
		}

		[data-animation='2'] {
			animation-delay: 0s;
		}

		[data-animation='3'] {
			animation-delay: 0.2s;
		}

		[data-animation='4'] {
			animation-delay: 0.4s;
		}

		[data-animation='5'] {
			animation-delay: 0.6s;
		}

		[data-animation='6'] {
			animation-delay: 0.8s;
		}
	}

	.center {
		margin: 0 auto;
	}

	@keyframes fadeOut {
		from {
			opacity: 1;
		}
		to {
			opacity: 0;
		}
	}

	@keyframes ripple {
		0% {
			transform: translate(-50%, -50%) scale(1.5);
			opacity: 1;
		}

		100% {
			transform: translate(-50%, -50%) scale(8);
			opacity: 0;
		}
	}

	@keyframes centerContent {
		0% {
			transform: translate(-50%, -50%);
			opacity: 1;
		}

		100% {
			transform: translate(-50%, -50%) scale(0.2);
			opacity: 0;
		}
	}

	@media (max-width: 768px) {
		.ho-brand-animation {
			.ripple-container {
				width: 100px;
				height: 117px;
			}

			.ripple-wrapper {
				transform: translate(-50%, -50%) scale(1);
			}

			.powered-by {
				${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_LARGE)};
			}

			.center-svg {
				transform: translate(-50%, -50%) scale(1);
			}
		}

		@keyframes ripple {
			0% {
				transform: translate(-50%, -50%) scale(1);
				opacity: 1;
			}

			100% {
				transform: translate(-50%, -50%) scale(5);
				opacity: 0;
			}
		}
	}
`;

type TDelayedUnmountReturn = [boolean, boolean, () => void, () => void];
const useDelayedUnmount = (
	delayTime = 500,
	defaultRender = false,
	hideCb: any,
): TDelayedUnmountReturn => {
	const [shouldRender, setShouldRender] = useState(defaultRender);
	const [isTransitioning, setIsTransitioning] = useState(false);

	const timeoutRef = useRef<null | NodeJS.Timeout>();

	useEffect(() => {
		return () => clearTimeout(timeoutRef.current ?? undefined);
	}, []);

	const showComponent = () => {
		setShouldRender(true);
	};

	const hideComponent = () => {
		setIsTransitioning(true);
		timeoutRef.current = setTimeout(() => {
			setShouldRender(false);
			setIsTransitioning(false);
			hideCb?.();
		}, delayTime);
	};

	return [shouldRender, isTransitioning, showComponent, hideComponent];
};

const removeQueryParam = (router: any, queryParamName: string) => {
	delete router.query[queryParamName];
	router.replace(
		{
			pathname: router.pathname,
			query: router.query,
		},
		undefined,
		{ shallow: true },
	);
};

export const MBBrandLoaderWrapper = ({
	hasDataLoaded,
	isDesktop,
}: {
	hasDataLoaded: any;
	isDesktop: boolean;
}) => {
	const router = useRouter();
	const { byHO } = router.query ?? {};

	const [shouldRenderLoader, isLoaderTransitioning, , hideLoaderComponent] =
		useDelayedUnmount(2000, !!byHO, () =>
			removeQueryParam(router, QUERY_PARAM.BY_HO),
		);

	useEffect(() => {
		if (hasDataLoaded) {
			hideLoaderComponent();
		}
	}, [hasDataLoaded]);

	return (
		<>
			<Conditional if={byHO && shouldRenderLoader}>
				<>
					<PageLoaderContainer
						className={classNames({
							open: !hasDataLoaded,
							close: hasDataLoaded,
							in: isLoaderTransitioning,
						})}
					>
						<PageLoaderWrapper>
							<HoBrandAnimation isDesktop={isDesktop} />
						</PageLoaderWrapper>
					</PageLoaderContainer>
				</>
			</Conditional>
		</>
	);
};

const HoBrandAnimation = ({ isDesktop }: { isDesktop: boolean }) => {
	return (
		<div className='container ho-brand-animation center'>
			<div className='ripple-container center'>
				<div className='center-content'>
					<span className='powered-by'>
						{strings.RECOMMENDATIONS_PAGE.POWERED_BY}
					</span>
					<HeadoutLogoBold
						width={isDesktop ? '184' : '171'}
						height={isDesktop ? '28' : '25'}
					/>
				</div>
				<PortalLoaderFilled />

				{[...Array(6)].map((_, key) => (
					<div
						className='ripple-wrapper'
						data-animation={`${key + 1}`}
						key={key}
					>
						<PortalLoaderStroked />
					</div>
				))}
			</div>
		</div>
	);
};

export default MBBrandLoaderWrapper;
