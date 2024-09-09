import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/router';
import classNames from 'classnames';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import Conditional from 'Components/common/conditional';

import HeadoutArc from 'Assets/svg/header/HeadoutArc';
import HeadoutLogo from 'Assets/svg/header/HeadoutLogo';
import { HeartSvg } from 'Assets/svg/heart';

import { QUERY_PARAM } from 'Constants/constants';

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
		//880ms+1000ms=1880ms
		animation-delay: 1900ms;

		[data-animation] {
			opacity: 0;
			animation: fadeIn forwards ease-in-out 200ms;
		}
		[data-animation='1'] {
			//220
			animation-delay: 20ms;
		}
		[data-animation='2'] {
			//20+200+20
			animation-delay: 240ms;
		}
		[data-animation='3'] {
			// 240+200+20
			animation-delay: 460ms;
		}
		[data-animation='4'] {
			//460+200+20
			animation-delay: 680ms;
			//ends at 680+200ms = 880ms
		}
	}

	.center {
		margin: 0 auto;
	}
	@keyframes fadeIn {
		from {
			opacity: 0;
		}
		to {
			opacity: 1;
		}
	}
	@keyframes fadeOut {
		from {
			opacity: 1;
		}
		to {
			opacity: 0;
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

export const MBBrandLoaderWrapper = ({ hasDataLoaded }: any) => {
	const router = useRouter();
	const { byHO } = router.query ?? {};

	const [shouldRenderLoader, isLoaderTransitioning, , hideLoaderComponent] =
		useDelayedUnmount(2150, !!byHO, () =>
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
							<HoBrandAnimation />
						</PageLoaderWrapper>
					</PageLoaderContainer>
				</>
			</Conditional>
		</>
	);
};

const HoBrandAnimation = () => {
	return (
		<div className='container ho-brand-animation'>
			<div data-animation='1' className='ho-logo'>
				<div className='with-love'>
					With <HeartSvg /> from
				</div>
			</div>
			<div data-animation='2' className='ho-logo logo center'>
				<HeadoutLogo />
			</div>
			<div data-animation='3' className='ho-arc'>
				<HeadoutArc />
			</div>
			<div data-animation='4' className='booster-text 1'>
				Unforgettable experiences, <br />
				curated just for you.
			</div>
		</div>
	);
};

export default MBBrandLoaderWrapper;
