import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/router';
import classNames from 'classnames';
import styled from 'styled-components';

import { getFontDetailsByLabel } from '@headout/aer';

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
	transition: opacity 250ms ease-out;
	transition-delay: 1250ms;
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
			margin-bottom: 1.5rem;
		}
		.logo {
			margin-bottom: 2.5rem;
			svg {
				max-width: 18.5rem;
				margin: 0 auto;
			}
		}
	}
	.ho-arc {
		svg {
			max-width: 100%;
		}
	}
	.booster-text {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)}
		color: ${colors.PURPS_DARK};
		margin-bottom: 1rem;
	}
	[data-animation] {
		opacity: 0;
		animation: fadeIn forwards ease-in-out 150ms;
	}
	[data-animation='1'] {
		animation-delay: 50ms;
	}
	[data-animation='2'] {
		//50+150+50
		animation-delay: 250ms;
	}
	[data-animation='3'] {
		// 250+150+50
		animation-delay: 450ms;
	}
	[data-animation='4'] {
		//450+150+50
		animation-delay: 650ms;
	}
	[data-animation='5'] {
		animation-delay: 850ms;
	}

	@keyframes fadeIn {
		from {
			opacity: 0;
		}
		to {
			opacity: 1;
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
		useDelayedUnmount(1600, !!byHO, () =>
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
		<div className='container'>
			<div data-animation='1' className='ho-logo'>
				<div className='with-love'>
					With <HeartSvg /> from
				</div>
				<div className='logo'>
					<HeadoutLogo />
				</div>
			</div>
			<div data-animation='2' className='ho-arc'>
				<HeadoutArc />
			</div>
			<div data-animation='3' className='booster-text 1'>
				20,000+ Experiences
			</div>
			<div data-animation='4' className='booster-text 2'>
				19 Million+ Customers
			</div>
			<div data-animation='5' className='booster-text 3'>
				190+ Countries
			</div>
		</div>
	);
};

export default MBBrandLoaderWrapper;
